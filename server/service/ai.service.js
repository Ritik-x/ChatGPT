import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateResponse(prompt) {
  const response = await ai.models.generateContent({
    model: "gemini-2.0-flash",
    contents: prompt,
  });
  return response.candidates[0].content.parts[0].text;
}

export async function generateVectors(prompt) {
  const response = await ai.models.embedContent({
    model: "gemini-embedding-001",
    contents: prompt,
    config: { outputDimensionality: 768 },
  });

  // return response.embeddings;
  return response.embeddings[0].values;
}
