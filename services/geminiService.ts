import { GoogleGenAI } from "@google/genai";
import { SYSTEM_PROMPT } from "../constants";
import { VisionRefinementResponse } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Analyzes an image using the Gemini API and returns structured refinement instructions.
 * @param base64Image The base64 encoded string of the image (without the data URL prefix).
 * @param mimeType The mime type of the image.
 */
export const analyzeScene = async (base64Image: string, mimeType: string): Promise<VisionRefinementResponse> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
            text: "Analyze this image according to the system instructions and provide refinement guidance.",
          },
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Image,
            },
          },
        ],
      },
      config: {
        systemInstruction: SYSTEM_PROMPT,
        responseMimeType: "application/json",
        // We set a moderate temperature to ensure creativity in identifying issues but strictness in format
        temperature: 0.4, 
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response text received from Gemini.");
    }

    try {
      const parsedData: VisionRefinementResponse = JSON.parse(text);
      return parsedData;
    } catch (parseError) {
      console.error("JSON Parse Error:", parseError);
      throw new Error("Failed to parse AI response as JSON.");
    }
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};
