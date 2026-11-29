import { NextRequest, NextResponse } from "next/server";

const WISPR_FLOW_URL = "https://platform-api.wisprflow.ai/api/v1/dash/api";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { audio, apiKey: clientApiKey } = body;

    const apiKey = clientApiKey || process.env.WISPR_FLOW_API_KEY;

    if (!audio) {
      return NextResponse.json({ error: "Missing audio data" }, { status: 400 });
    }

    if (!apiKey) {
      return NextResponse.json(
        {
          error: "NO_API_KEY",
          message: "No WISPR_FLOW_API_KEY configured. Please provide your Wispr Flow API key or use the Wispr Flow desktop app / browser mic.",
        },
        { status: 401 }
      );
    }

    // Call official Wispr Flow API endpoint
    const response = await fetch(WISPR_FLOW_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        audio, // Base64 encoded WAV audio
        language: ["en"],
        context: {
          app: {
            name: "OrderBolo",
            type: "other",
          },
          dictionary_context: [
            "Masala Dosa",
            "Filter Coffee",
            "Cold Coffee",
            "Paneer Tikka Sandwich",
            "Butter Naan",
            "Chicken Biryani",
            "Table",
            "KOT",
            "extra crispy",
            "grilled",
            "less spicy",
            "no onion",
            "ek",
            "do",
            "teen",
          ],
        },
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("Wispr Flow API error response:", errText);
      return NextResponse.json(
        { error: "Wispr Flow API call failed", details: errText },
        { status: response.status }
      );
    }

    const data = await response.json();
    // Wispr Flow returns { text: string } or similar
    const transcript = data.text || data.transcript || data.result || "";

    return NextResponse.json({ transcript, raw: data });
  } catch (error) {
    console.error("Error calling Wispr Flow API:", error);
    return NextResponse.json(
      { error: "Internal error processing Wispr Flow audio" },
      { status: 500 }
    );
  }
}
