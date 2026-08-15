import { Type } from "@google/genai";
import { z } from "zod";

/**
 * What the model is asked to produce.
 *
 * `keywords` here is a *suggestion*, not the answer. The local vocabulary in
 * ./keywords produces the verified core; these fill remaining slots only after
 * being checked against the CV and the job description by the same matcher.
 * The model is used for the reach the vocabulary lacks, never for the claim
 * that a term is missing.
 */
export const ModelAnalysisSchema = z.object({
  matchScore: z.number().int().min(0).max(100),
  summary: z.string().min(1),
  strengths: z.array(z.string().min(1)).min(1),
  gaps: z.array(z.string().min(1)).min(1),
  rewrites: z
    .array(
      z.object({
        original: z.string().min(1),
        improved: z.string().min(1),
      })
    )
    .min(1),
  // Suggestions only — validated in ./keywords before any reach the client.
  keywords: z.array(z.string()).default([]),
});

export type ModelAnalysis = z.infer<typeof ModelAnalysisSchema>;

/**
 * The payload returned to the client. Identical in shape to ModelAnalysis, but
 * `keywords` has been replaced by the merged, verified list.
 */
export type AnalysisResult = ModelAnalysis;

/**
 * The same shape expressed for the Gemini API. Passing this as `responseSchema`
 * with `responseMimeType: "application/json"` constrains decoding, so the
 * fenced-markdown case the old regex strip existed to handle cannot occur.
 * Zod still validates the result — a constrained decode guarantees shape, not
 * that the values are sane.
 */
export const GEMINI_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    matchScore: { type: Type.INTEGER },
    summary: { type: Type.STRING },
    strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
    gaps: { type: Type.ARRAY, items: { type: Type.STRING } },
    keywords: { type: Type.ARRAY, items: { type: Type.STRING } },
    rewrites: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          original: { type: Type.STRING },
          improved: { type: Type.STRING },
        },
        required: ["original", "improved"],
      },
    },
  },
  required: [
    "matchScore",
    "summary",
    "strengths",
    "gaps",
    "rewrites",
    "keywords",
  ],
};
