import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Initialize Gemini SDK with telemetry header
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("GEMINI_API_KEY is not defined in the environment. Falling back to offline bank.");
    return null;
  }
  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
};

// API Endpoint to generate a quiz
app.post("/api/generate-quiz", async (req, res) => {
  try {
    const { topic, category, difficulty, count } = req.body;

    const limit = Math.min(Math.max(Number(count) || 5, 2), 20); // range 2 to 20
    const ai = getGeminiClient();

    if (!ai) {
      return res.status(200).json({
        success: false,
        message: "No GEMINI_API_KEY configured. Please add one in Settings > Secrets to unlock AI quiz generation.",
        fallback: true
      });
    }

    const systemPrompt = `You are an expert educator and trivia master creating premium, engaging, and accurate quizzes.
Generate exactly ${limit} questions for a quiz on the topic "${topic || 'General Knowledge'}" in the category "${category || 'General'}".
The target difficulty is "${difficulty || 'Medium'}".

Rules:
1. Include a mix of multiple choice questions (mcq), true or false questions (boolean), and fill in the blank questions (blank) to keep the experience diverse.
2. Ensure MCQs have exactly 4 plausible options, with only 1 being completely correct.
3. True/False questions (boolean) must have options exactly ["True", "False"].
4. Fill in the blank (blank) questions must require a short 1-3 word answer that is case-insensitive. Define an empty options list [] for blank questions.
5. Provide a constructive, interesting explanation (1-2 sentences) for every question explaining the fact behind the correct answer.
6. Ensure questions are factual, unambiguous, and appropriate for the chosen difficulty level.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: "Generate the quiz now.",
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.8,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING, description: "A simple unique string identifier like 'q-1', 'q-2', etc." },
              type: { type: Type.STRING, description: "Must be strictly 'mcq', 'boolean', or 'blank'" },
              text: { type: Type.STRING, description: "The clear educational question text" },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Array of choices. Fill-in-the-blank MUST have an empty array []; boolean must have ['True', 'False']"
              },
              answer: { type: Type.STRING, description: "Clear correct answer string. For mcq, matches one option exactly. For boolean, strictly 'True' or 'False'. For blank, the exact word or phrase." },
              explanation: { type: Type.STRING, description: "A concise learning note explaining the exact correct answer." }
            },
            required: ["id", "type", "text", "options", "answer", "explanation"]
          }
        }
      }
    });

    const textOutput = response.text;
    if (!textOutput) {
      throw new Error("No response text received from the AI model.");
    }

    const parsedQuestions = JSON.parse(textOutput.trim());
    return res.status(200).json({
      success: true,
      questions: parsedQuestions
    });

  } catch (error: any) {
    console.error("AI quiz generation error:", error);
    return res.status(500).json({
      success: false,
      message: error?.message || "An unexpected error occurred during quiz generation."
    });
  }
});

// Setup Vite Dev Middleware / Static file serving
async function setupServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Smart Quiz Generator Web App running on http://localhost:${PORT}`);
  });
}

setupServer().catch((err) => {
  console.error("Failed to start server:", err);
});
