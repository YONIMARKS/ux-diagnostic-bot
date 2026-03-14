import { useMemo, useState } from "react";

const INITIAL_FORM = {
  mainIssue: "",
  businessType: "",
  websiteGoal: "",
  websiteUrl: ""
};

function App() {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const apiBaseUrl = useMemo(() => import.meta.env.VITE_API_URL ?? "", []);

  function onChange(event) {
    const { name, value } = event.target;
    setFormData((current) => ({
      ...current,
      [name]: value
    }));
  }

  async function onSubmit(event) {
    event.preventDefault();
    setError("");
    setResult(null);
    setIsSubmitting(true);

    try {
      const response = await fetch(`${apiBaseUrl}/api/diagnose`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload?.error ?? "Something went wrong.");
      }

      setResult(payload);
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="page">
      <section className="card">
        <h1>UX Diagnostic Bot</h1>
        <p className="subtitle">
          Answer 4 quick questions and get an AI-powered UX diagnosis.
        </p>

        <form onSubmit={onSubmit} className="form">
          <label>
            What is the main issue with your website?
            <textarea
              name="mainIssue"
              value={formData.mainIssue}
              onChange={onChange}
              required
              placeholder="Example: Visitors leave the checkout page."
            />
          </label>

          <label>
            What type of business is it?
            <input
              name="businessType"
              value={formData.businessType}
              onChange={onChange}
              required
              placeholder="Example: Local dental clinic"
            />
          </label>

          <label>
            What is the goal of the website?
            <input
              name="websiteGoal"
              value={formData.websiteGoal}
              onChange={onChange}
              required
              placeholder="Example: Increase appointment bookings"
            />
          </label>

          <label>
            Paste your website URL (optional)
            <input
              name="websiteUrl"
              value={formData.websiteUrl}
              onChange={onChange}
              placeholder="https://example.com"
            />
          </label>

          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Diagnosing..." : "Run UX Diagnosis"}
          </button>
        </form>

        {error && <p className="error">{error}</p>}
      </section>

      {result && (
        <section className="card result-card">
          <h2>Diagnosis Result</h2>
          <div className="score-wrapper">
            <span className="score-label">UX Score</span>
            <span className="score-value">{result.ux_score}/10</span>
          </div>
          <progress max="10" value={result.ux_score} />

          <dl className="result-grid">
            <div>
              <dt>Main Problem</dt>
              <dd>{result.main_problem}</dd>
            </div>
            <div>
              <dt>Recommended Service</dt>
              <dd>{result.recommended_service}</dd>
            </div>
            <div>
              <dt>Why This Recommendation</dt>
              <dd>{result.short_explanation}</dd>
            </div>
          </dl>

          <p className={result.sheetSaved ? "sheet-ok" : "sheet-warn"}>
            {result.sheetSaved
              ? "Saved to Google Sheets."
              : "Diagnosis generated, but failed to save to Google Sheets."}
          </p>
        </section>
      )}
    </main>
  );
}

export default App;
