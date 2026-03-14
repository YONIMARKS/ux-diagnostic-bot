import OpenAI from "openai";

const REQUIRED_KEYS = [
  "ux_score",
  "main_problem",
  "recommended_service",
  "short_explanation"
];

const MODEL = process.env.OPENAI_MODEL ?? "gpt-4.1-mini";

const client = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

function normalizeDiagnosis(candidate) {
  if (!candidate || typeof candidate !== "object") {
    throw new Error("AI response was not an object.");
  }

  for (const key of REQUIRED_KEYS) {
    if (!(key in candidate)) {
      throw new Error(`AI response is missing "${key}".`);
    }
  }

  const parsedScore = Number(candidate.ux_score);
  if (!Number.isFinite(parsedScore)) {
    throw new Error("AI response has invalid ux_score.");
  }

  return {
    ux_score: Math.min(10, Math.max(1, Math.round(parsedScore))),
    main_problem: String(candidate.main_problem).trim(),
    recommended_service: String(candidate.recommended_service).trim(),
    short_explanation: String(candidate.short_explanation).trim()
  };
}

function buildPrompt(answers) {
  return `
You are a senior UX consultant.
Given questionnaire answers, produce a short UX diagnosis.

Return strict JSON with this shape only:
{
  "ux_score": number (1-10),
  "main_problem": string,
  "recommended_service": string,
  "short_explanation": string
}

Questionnaire:
- Main website issue: ${answers.mainIssue}
- Business type: ${answers.businessType}
- Website goal: ${answers.websiteGoal}
- Website URL: ${answers.websiteUrl || "Not provided"}
`;
}

export async function runUxDiagnosis(answers) {
  if (!client) {
    throw new Error("OPENAI_API_KEY is not configured.");
  }

  const response = await client.responses.create({
    model: MODEL,
    input: [
      {
        role: "user",
        content: buildPrompt(answers)
      }
    ],
    text: {
      format: {
        type: "json_schema",
        name: "ux_diagnostic_result",
        strict: true,
        schema: {
          type: "object",
          properties: {
            ux_score: {
              type: "number",
              minimum: 1,
              maximum: 10
            },
            main_problem: {
              type: "string"
            },
            recommended_service: {
              type: "string"
            },
            short_explanation: {
              type: "string"
            }
          },
          required: REQUIRED_KEYS,
          additionalProperties: false
        }
      }
    }
  });

  const rawJson =
    response.output_text ??
    response.output?.[0]?.content?.find((item) => item.type === "output_text")
      ?.text;

  if (!rawJson) {
    throw new Error("Model did not return JSON text.");
  }

  let parsed;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    throw new Error("Model returned invalid JSON.");
  }

  return normalizeDiagnosis(parsed);
}
