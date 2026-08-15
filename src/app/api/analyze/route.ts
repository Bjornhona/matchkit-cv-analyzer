import { ApiError, GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";
import { SYSTEM_PROMPT } from "@/lib/prompt";
import { ratelimit, getClientIp } from "@/lib/ratelimit";
import { mergeKeywords } from "@/lib/keywords";
import {
  GEMINI_RESPONSE_SCHEMA,
  ModelAnalysisSchema,
  type AnalysisResult,
  type ModelAnalysis,
} from "@/lib/schema";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

const REQUEST_TIMEOUT_MS = 30_000;

/** The model replied, but not in a shape we can use. Retryable. */
class MalformedOutputError extends Error {
  constructor(readonly detail: string) {
    super(`Malformed model output: ${detail}`);
    this.name = "MalformedOutputError";
  }
}

const isTimeout = (error: unknown) =>
  error instanceof Error &&
  (error.name === "TimeoutError" || error.name === "AbortError");

async function requestAnalysis(cv: string, jd: string): Promise<ModelAnalysis> {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: `JOB DESCRIPTION:\n${jd}\n\nCV/RESUME:\n${cv}`,
    config: {
      systemInstruction: SYSTEM_PROMPT,
      // Constrained decoding: the response is JSON by construction, so the
      // markdown-fence strip the old parser needed is no longer possible.
      responseMimeType: "application/json",
      responseSchema: GEMINI_RESPONSE_SCHEMA,
      maxOutputTokens: 1000,
      // Thinking tokens bill against maxOutputTokens. Left enabled, reasoning
      // consumes most of the budget and the JSON is truncated mid-string.
      thinkingConfig: { thinkingBudget: 0 },
      abortSignal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    },
  });

  let json: unknown;
  try {
    json = JSON.parse(response.text ?? "");
  } catch {
    throw new MalformedOutputError("response was not valid JSON");
  }

  // A constrained decode guarantees the shape, not that the values are usable
  // — an empty summary or a matchScore of 140 would still pass the API schema.
  const parsed = ModelAnalysisSchema.safeParse(json);
  if (!parsed.success) {
    const detail = parsed.error.issues
      .map((issue) => `${issue.path.join(".") || "root"}: ${issue.message}`)
      .join("; ");
    throw new MalformedOutputError(detail);
  }

  return parsed.data;
}

export async function POST(req: NextRequest) {
  try {
    if (ratelimit) {
      const { success, reset } = await ratelimit.limit(getClientIp(req.headers));

      if (!success) {
        const secondsUntilReset = Math.max(
          1,
          Math.ceil((reset - Date.now()) / 1000)
        );
        const minutesUntilReset = Math.ceil(secondsUntilReset / 60);

        return NextResponse.json(
          {
            error: `Rate limit reached — 10 analyses per hour. Try again in ${minutesUntilReset} minute${
              minutesUntilReset === 1 ? "" : "s"
            }.`,
          },
          {
            status: 429,
            headers: { "Retry-After": String(secondsUntilReset) },
          }
        );
      }
    }

    const { cv, jd } = await req.json();

    if (typeof cv !== "string" || typeof jd !== "string" || !cv || !jd) {
      return NextResponse.json(
        { error: "CV and job description are required." },
        { status: 400 }
      );
    }

    let analysis: ModelAnalysis;
    try {
      analysis = await requestAnalysis(cv, jd);
    } catch (error) {
      if (!(error instanceof MalformedOutputError)) throw error;
      // One retry: malformed output is usually a sampling artefact, so the
      // same request often succeeds unchanged.
      console.warn("Retrying after malformed output:", error.detail);
      analysis = await requestAnalysis(cv, jd);
    }

    // Verified local vocabulary first, model suggestions only after they pass
    // the same presence checks — see lib/keywords.
    const result: AnalysisResult = {
      ...analysis,
      keywords: mergeKeywords(cv, jd, analysis.keywords),
    };

    return NextResponse.json(result);
  } catch (error) {
    // Log only the message: the full error object can carry the request
    // payload, which would put submitted CV text into the runtime logs.
    console.error(
      "Analysis failed:",
      error instanceof Error ? error.message : "Unknown error"
    );

    if (error instanceof MalformedOutputError) {
      return NextResponse.json(
        {
          error:
            "The AI returned a response we couldn't read, twice. Please try again.",
        },
        { status: 502 }
      );
    }

    if (isTimeout(error)) {
      return NextResponse.json(
        {
          error: `The analysis took longer than ${
            REQUEST_TIMEOUT_MS / 1000
          } seconds. Please try again.`,
        },
        { status: 504 }
      );
    }

    if (error instanceof ApiError) {
      if (error.status === 429) {
        return NextResponse.json(
          {
            error:
              "The service has hit its API quota. Please try again later.",
          },
          { status: 429 }
        );
      }

      if (error.status === 503) {
        return NextResponse.json(
          {
            error:
              "The AI is experiencing high demand right now. Please try again in a moment.",
          },
          { status: 503 }
        );
      }
    }

    return NextResponse.json(
      { error: "Analysis failed. Please try again." },
      { status: 500 }
    );
  }
}
