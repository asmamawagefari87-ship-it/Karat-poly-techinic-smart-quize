import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "netlify-function-quiz-generator",
      },
    },
  });
};

const buildPrompt = (topic, category, difficulty, count) => {
  return `You are an expert educator and trivia master creating premium, engaging, and accurate quizzes.
Generate exactly ${count} questions for a quiz on the topic "${topic}" in the category "${category}".
The target difficulty is "${difficulty}".

Rules:
1. Include a mix of multiple choice questions (mcq), true or false questions (boolean), and fill in the blank questions (blank) to keep the experience diverse.
2. Ensure MCQs have exactly 4 plausible options, with only 1 being completely correct.
3. True/False questions (boolean) must have options exactly ["True", "False"].
4. Fill in the blank (blank) questions must require a short 1-3 word answer that is case-insensitive. Define an empty options list [] for blank questions.
5. Provide a constructive, interesting explanation (1-2 sentences) for every question explaining the fact behind the correct answer.
6. Ensure questions are factual, unambiguous, and appropriate for the chosen difficulty level.`;
};

export const handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ success: false, message: "Method not allowed." }),
    };
  }

  let body;
  try {
    body = JSON.parse(event.body || "{}");
  } catch (error) {
    return {
      statusCode: 400,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ success: false, message: "Invalid JSON payload." }),
    };
  }

  const { topic = "General Knowledge", category = "General", difficulty = "Medium", count = 5 } = body;
  const limit = Math.min(Math.max(Number(count) || 5, 2), 20);
  const ai = getGeminiClient();

  if (!ai) {
    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        success: false,
        message: "No GEMINI_API_KEY configured. Please add one in Netlify environment variables.",
        fallback: true,
      }),
    };
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: "Generate the quiz now.",
      config: {
        systemInstruction: buildPrompt(topic, category, difficulty, limit),
        temperature: 0.8,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              type: { type: Type.STRING },
              text: { type: Type.STRING },
              options: { type: Type.ARRAY, items: { type: Type.STRING } },
              answer: { type: Type.STRING },
              explanation: { type: Type.STRING },
            },
            required: ["id", "type", "text", "options", "answer", "explanation"],
          },
        },
      },
    });

    const textOutput = response.text;
    if (!textOutput) {
      throw new Error("No response text received from the AI model.");
    }

    const parsedQuestions = JSON.parse(textOutput.trim());
    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ success: true, questions: parsedQuestions }),
    };
  } catch (error) {
    console.error("Netlify function quiz generation error:", error);
    return {
      statusCode: 500,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        success: false,
        message: error?.message || "An unexpected error occurred during quiz generation.",
      }),
    };
  }
};
