import { NextRequest, NextResponse } from "next/server";
import { AIAction, getPrompt } from "@/lib/ai-utils";
import OpenAI from "openai";

// Initialize OpenAI client configured for OpenRouter (server-side only)
const openai = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY,
  defaultHeaders: {
    "HTTP-Referer": process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
    "X-Title": "NovaNote",
  },
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, text } = body;

    // Validate input
    if (!action || !text) {
      return NextResponse.json(
        { error: "Missing required fields: action and text" },
        { status: 400 }
      );
    }

    // Validate action type
    const validActions: AIAction[] = ["summarize", "rewrite", "generate", "expand", "extract"];
    if (!validActions.includes(action)) {
      return NextResponse.json(
        { error: "Invalid action. Must be one of: summarize, rewrite, generate, expand, extract" },
        { status: 400 }
      );
    }

    // Validate text length
    if (text.length > 10000) {
      return NextResponse.json(
        { error: "Text is too long. Maximum 10,000 characters." },
        { status: 400 }
      );
    }

    // Get prompt for the action
    const prompt = getPrompt(action, text);

    // Call OpenAI via OpenRouter
    const completion = await openai.chat.completions.create({
      model: "openai/gpt-4",
      messages: [
        {
          role: "system",
          content: "You are a helpful AI assistant integrated into NovaNote, a note-taking application. Provide clear, concise, and useful responses.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: 0.7,
      max_tokens: 1000,
    });

    const result = completion.choices[0]?.message?.content;

    if (!result) {
      throw new Error("No response from AI");
    }

    return NextResponse.json({ result });
  } catch (error: any) {
    console.error("AI API Route Error:", error);

    // Handle specific error cases
    if (error.status === 429) {
      return NextResponse.json(
        { error: "Rate limit exceeded. Please try again later." },
        { status: 429 }
      );
    }

    if (error.status === 401) {
      return NextResponse.json(
        { error: "Invalid API key. Please check your configuration." },
        { status: 401 }
      );
    }
    
    return NextResponse.json(
      { error: error.message || "Failed to process AI request" },
      { status: 500 }
    );
  }
}
