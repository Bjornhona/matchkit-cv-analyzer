import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";
import { SYSTEM_PROMPT } from "@/lib/prompt";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

export async function POST(req: NextRequest) {
  try {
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
      },
    });

    const text = response.text ?? "";
    const clean = text.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(clean);

    return NextResponse.json(parsed);
  } catch (error) {
    console.error("Gemini API error:", error);

    const message =
      error instanceof Error && error.message.includes("503")
        ? "The AI is experiencing high demand right now. Please try again in a moment."
        : "Analysis failed. Please try again.";
  
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
