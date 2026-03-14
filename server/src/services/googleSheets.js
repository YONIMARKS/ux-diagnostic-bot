import { google } from "googleapis";

const SCOPES = ["https://www.googleapis.com/auth/spreadsheets"];

function getSheetsConfig() {
  return {
    spreadsheetId: process.env.GOOGLE_SHEETS_SPREADSHEET_ID,
    tabName: process.env.GOOGLE_SHEETS_TAB_NAME ?? "Sheet1",
    serviceAccountEmail: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    privateKey: process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY?.replace(
      /\\n/g,
      "\n"
    )
  };
}

function ensureConfig(config) {
  if (
    !config.spreadsheetId ||
    !config.serviceAccountEmail ||
    !config.privateKey
  ) {
    throw new Error(
      "Google Sheets credentials are missing. Set GOOGLE_SHEETS_SPREADSHEET_ID, GOOGLE_SERVICE_ACCOUNT_EMAIL, and GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY."
    );
  }
}

export async function appendDiagnosisToSheet(answers, diagnosis) {
  const config = getSheetsConfig();
  ensureConfig(config);

  const auth = new google.auth.JWT({
    email: config.serviceAccountEmail,
    key: config.privateKey,
    scopes: SCOPES
  });

  const sheets = google.sheets({ version: "v4", auth });

  const values = [
    [
      new Date().toISOString(),
      answers.mainIssue,
      answers.businessType,
      answers.websiteGoal,
      answers.websiteUrl || "",
      diagnosis.ux_score,
      diagnosis.main_problem,
      diagnosis.recommended_service,
      diagnosis.short_explanation
    ]
  ];

  await sheets.spreadsheets.values.append({
    spreadsheetId: config.spreadsheetId,
    range: `${config.tabName}!A:I`,
    valueInputOption: "RAW",
    requestBody: { values }
  });
}
