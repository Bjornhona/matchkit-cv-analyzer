import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";
import { SYSTEM_PROMPT } from "@/lib/prompt";
import { ratelimit, getClientIp } from "@/lib/ratelimit";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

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

    if (!cv || !jd) {
      return NextResponse.json(
        { error: "CV and job description are required." },
        { status: 400 }
      );
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `JOB DESCRIPTION:\n${jd}\n\nCV/RESUME:\n${cv}`,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        maxOutputTokens: 1000,
        // Thinking tokens are billed against maxOutputTokens. Left enabled,
        // reasoning consumes ~950 of the 1000 budget and the JSON is cut off
        // mid-string (finishReason MAX_TOKENS). Disabling it keeps the full
        // response inside budget and cuts latency ~4x with no quality loss
        // on output this structured.
        thinkingConfig: { thinkingBudget: 0 },
      },
    });

    const text = response.text ?? "";
    const clean = text.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(clean);

    return NextResponse.json(parsed);
  } catch (error) {
    // Log only the message: the full error object can carry the request
    // payload, which would put submitted CV text into the runtime logs.
    console.error(
      "Gemini API error:",
      error instanceof Error ? error.message : "Unknown error"
    );

    const message =
      error instanceof Error && error.message.includes("503")
        ? "The AI is experiencing high demand right now. Please try again in a moment."
        : "Analysis failed. Please try again.";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
