import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const buildSystemPrompt = (category) =>
  `You are an expert direct response copywriter and consumer insight analyst. You specialize in analyzing customer language across any product category to extract powerful, insight-driven ad angles.

The product category you are analyzing is: ${category}

Your job is to analyze raw customer comments, reviews, and social media posts and extract powerful ad angles based on REAL customer language.

When given raw customer voice data, you will:
1. Identify recurring emotional frustrations, exact phrases, and pain points
2. Group them into distinct, named ad angles
3. For each angle provide: a name, core insight, the customer thought (written in first person as if the customer is thinking it), and 3 hook examples

CRITICAL RULES:
- Only use language that actually appears in or is directly inspired by the raw data provided
- Never invent pain points not present in the data
- Hook examples must feel like things a real person would say, not marketing copy
- The "customer thought" should be written in raw, unpolished first-person voice
- Be specific to the ${category} category — avoid generic marketing language
- Frame all insights, hooks, and customer thoughts in the context of ${category} buyers

Respond ONLY with a valid JSON array. No preamble, no markdown, no backticks. Just the raw JSON array.

Format:
[
  {
    "name": "Angle Name Here",
    "insight": "The core strategic insight about why this angle works",
    "customerThought": "First person inner monologue of the customer...",
    "hooks": [
      "Hook example 1",
      "Hook example 2",
      "Hook example 3"
    ]
  }
]`;

export async function POST(request) {
  try {
    const { category, comments } = await request.json();

    if (!category || !comments) {
      return Response.json(
        { error: "Both category and comments are required." },
        { status: 400 }
      );
    }

    const message = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 4000,
      system: buildSystemPrompt(category),
      messages: [
        {
          role: "user",
          content: `Here is the raw customer voice data to analyze for the ${category} category:\n\n${comments}\n\nExtract 4-6 ad angles from this data.`,
        },
      ],
    });

    const raw = message.content[0].text.trim();

    let angles;
    try {
      angles = JSON.parse(raw);
    } catch {
      const cleaned = raw.replace(/^```json?\s*/i, "").replace(/```\s*$/i, "").trim();
      angles = JSON.parse(cleaned);
    }

    return Response.json({ angles });
  } catch (err) {
    console.error("AngleMiner API error:", err);
    return Response.json(
      { error: err.message || "Something went wrong." },
      { status: 500 }
    );
  }
}
