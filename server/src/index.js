import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import { runUxDiagnosis } from "./services/ai.js";
import { appendDiagnosisToSheet } from "./services/googleSheets.js";

dotenv.config();

const app = express();
const port = Number(process.env.PORT ?? 4000);

const allowedOrigins = process.env.CLIENT_ORIGIN
  ? process.env.CLIENT_ORIGIN.split(",").map((item) => item.trim())
  : ["http://localhost:5173"];

app.use(
  cors({
    origin: allowedOrigins
  })
);
app.use(express.json());

function isBlank(value) {
  return typeof value !== "string" || !value.trim();
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.post("/api/diagnose", async (req, res) => {
  const answers = {
    mainIssue: req.body?.mainIssue ?? "",
    businessType: req.body?.businessType ?? "",
    websiteGoal: req.body?.websiteGoal ?? "",
    websiteUrl: req.body?.websiteUrl ?? ""
  };

  if (isBlank(answers.mainIssue) || isBlank(answers.businessType) || isBlank(answers.websiteGoal)) {
    return res.status(400).json({
      error: "mainIssue, businessType, and websiteGoal are required."
    });
  }

  try {
    const diagnosis = await runUxDiagnosis(answers);

    let sheetSaved = true;
    try {
      await appendDiagnosisToSheet(answers, diagnosis);
    } catch (sheetError) {
      sheetSaved = false;
      console.error("Google Sheets append failed:", sheetError);
    }

    return res.json({
      ...diagnosis,
      sheetSaved
    });
  } catch (error) {
    console.error("Diagnosis request failed:", error);
    return res.status(500).json({
      error:
        error instanceof Error
          ? error.message
          : "Unexpected error while generating diagnosis."
    });
  }
});

app.listen(port, () => {
  console.log(`UX Diagnostic Bot API running on http://localhost:${port}`);
});
