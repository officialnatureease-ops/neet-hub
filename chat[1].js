// api/chat.js
//
// Vercel serverless function — this is the ONLY place in the whole
// project that talks to the Gemini API. The key is read from the
// server-side environment variable GOOGLE_API_KEY and is never sent
// to the browser or included in any file shipped to the client.
//
// Set GOOGLE_API_KEY:
//   - Locally: create a file named `.env` in the project root (copy
//     .env.example and fill in your real key), then run `vercel dev`.
//   - In production: Vercel dashboard → your project → Settings →
//     Environment Variables → add GOOGLE_API_KEY → redeploy.

const SYSTEM_INSTRUCTION =
  "You are a helpful assistant for NEET aspirants. Answer questions about " +
  "exam pattern, syllabus, study strategy, and general guidance. For fees, " +
  "exact dates, or admission details, always tell the student to verify on " +
  "the official platform or NTA website, since these change frequently.";

// Current Gemini model as of writing. If this model is retired later,
// check https://ai.google.dev/gemini-api/docs/latest-model for the
// current recommended model name and update the string below.
const GEMINI_MODEL = "gemini-3.5-flash";

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed." });
    return;
  }

  const apiKey = process.env.GOOGLE_API_KEY;
  if (!apiKey) {
    res.status(500).json({
      error: "Server is missing GOOGLE_API_KEY. Set it in your hosting platform's environment variables, then redeploy."
    });
    return;
  }

  const { message } = req.body || {};
  if (!message || typeof message !== "string" || !message.trim()) {
    res.status(400).json({ error: "Missing 'message' in request body." });
    return;
  }

  try {
    const geminiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
          contents: [{ role: "user", parts: [{ text: message }] }]
        })
      }
    );

    if (!geminiResponse.ok) {
      const errText = await geminiResponse.text();
      console.error("Gemini API error:", geminiResponse.status, errText);
      res.status(502).json({ error: "The AI provider returned an error. Please try again shortly." });
      return;
    }

    const data = await geminiResponse.json();
    const reply =
      data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join("") ||
      "Sorry, I couldn't generate a response just now.";

    res.status(200).json({ reply });
  } catch (err) {
    console.error("Chat proxy error:", err);
    res.status(500).json({ error: "Something went wrong reaching the AI guide. Please try again." });
  }
};
