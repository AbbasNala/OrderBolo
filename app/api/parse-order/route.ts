import { NextRequest, NextResponse } from "next/server";
import { parseOrderHeuristic } from "@/lib/parser";
import { INITIAL_MENU } from "@/lib/menu";
import { MenuItem, ParsedOrderResponse } from "@/lib/types";

const SYSTEM_PROMPT = `You are an Indian restaurant POS order parser. Convert raw spoken waiter transcripts (English or Hinglish) into strict JSON matching the provided menu.
Rules:
1. Map Hinglish numbers (ek=1, do=2, teen=3, char=4) to integers.
2. Match spoken dishes to the closest SKU from the provided menu. If an item is not on the menu, set "matched_sku": "UNKNOWN".
3. Extract cooking instructions/customizations (e.g., "extra crispy", "less spicy", "grilled", "no onion") into the modifiers array.
4. Extract table number as a string (e.g., "3"). If none is mentioned, return null.
5. Output ONLY valid JSON. No markdown, no explanations.

Output Schema:
{
  "table": "3",
  "items": [
    {
      "spoken_name": "masala dosa",
      "matched_sku": "MD-001",
      "name": "Masala Dosa",
      "quantity": 2,
      "unit_price": 120,
      "modifiers": ["EXTRA CRISPY"]
    }
  ],
  "unrecognized_phrases": []
}`;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const transcript = body.transcript || "";
    const menu: MenuItem[] = body.menu || INITIAL_MENU;

    if (!transcript.trim()) {
      return NextResponse.json(
        { error: "Transcript is empty" },
        { status: 400 }
      );
    }

    // Check if external LLM credentials exist
    const openAiKey = process.env.OPENAI_API_KEY;
    const anthropicKey = process.env.ANTHROPIC_AUTH_TOKEN || process.env.ANTHROPIC_API_KEY;
    const anthropicBaseUrl = process.env.ANTHROPIC_BASE_URL || "https://api.anthropic.com";

    // 1. Try OpenAI if configured
    if (openAiKey) {
      try {
        const response = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${openAiKey}`,
          },
          body: JSON.stringify({
            model: "gpt-4o-mini",
            temperature: 0.1,
            response_format: { type: "json_object" },
            messages: [
              { role: "system", content: `${SYSTEM_PROMPT}\n\nAvailable Menu:\n${JSON.stringify(menu, null, 2)}` },
              { role: "user", content: transcript },
            ],
          }),
        });

        if (response.ok) {
          const data = await response.json();
          const content = data.choices?.[0]?.message?.content;
          if (content) {
            const parsed = JSON.parse(content) as ParsedOrderResponse;
            parsed.source = "ai";
            parsed.raw_transcript = transcript;
            return NextResponse.json(parsed);
          }
        }
      } catch (llmErr) {
        console.warn("OpenAI parsing error, falling back to heuristic parser:", llmErr);
      }
    }

    // 2. Try Anthropic if configured
    if (anthropicKey) {
      try {
        const response = await fetch(`${anthropicBaseUrl}/v1/messages`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-api-key": anthropicKey,
            "anthropic-version": "2023-06-01",
          },
          body: JSON.stringify({
            model: process.env.ANTHROPIC_MODEL || "claude-3-5-sonnet-20241022",
            max_tokens: 1024,
            temperature: 0.1,
            system: `${SYSTEM_PROMPT}\n\nAvailable Menu:\n${JSON.stringify(menu, null, 2)}`,
            messages: [{ role: "user", content: transcript }],
          }),
        });

        if (response.ok) {
          const data = await response.json();
          const textBlock = data.content?.[0]?.text;
          if (textBlock) {
            const cleanJson = textBlock.replace(/```json/g, "").replace(/```/g, "").trim();
            const parsed = JSON.parse(cleanJson) as ParsedOrderResponse;
            parsed.source = "ai";
            parsed.raw_transcript = transcript;
            return NextResponse.json(parsed);
          }
        }
      } catch (anthropicErr) {
        console.warn("Anthropic parsing error, falling back to heuristic parser:", anthropicErr);
      }
    }

    // 3. Fallback: Ultra-reliable zero-latency deterministic parser
    // Designed specifically for the Indian Cafe Seed Menu and Hinglish dialect
    const result = parseOrderHeuristic(transcript, menu);
    return NextResponse.json(result);
  } catch (error) {
    console.error("API error in /api/parse-order:", error);
    return NextResponse.json(
      { error: "Internal server error parsing order" },
      { status: 500 }
    );
  }
}
