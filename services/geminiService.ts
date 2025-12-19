
import { GoogleGenAI } from "@google/genai";

// Initialize the Google GenAI SDK with the API key from environment variables.
// The SDK requires an API key provided through the named parameter `apiKey`.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getAiResponse = async (prompt: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: "You are 'Clyde', a helpful and friendly bot inside a Discord-like app called Disclon. Keep your responses concise and informal.",
      },
    });
    // The `.text` property returns the generated string directly.
    return response.text || "I'm having trouble thinking right now.";
  } catch (error) {
    console.error("AI Error:", error);
    return "The AI bot is currently unavailable.";
  }
};
