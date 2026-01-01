
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { Guide } from "../types";

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  }

  async generateGuide(videoFileBase64?: string): Promise<Guide> {
    const prompt = `
      Act as an expert Python instructor and technical writer. 
      Analyze the provided video.
      
      Instructions:
      1. Identify "Execution Moments": Pinpoint every moment where the code is executed.
      2. Extract Code Snapshots: Provide the full Python code visible at each execution point.
      3. Verbal-to-Comment Integration: Create a comment block at the top of each snippet summarizing the logic and observed output based on the verbal explanation.
      4. Use # for single-line and """ for multiline comments.
      5. Ensure snippets are copy-paste ready with correct indentation.
      
      Output the result in JSON format.
    `;

    const model = 'gemini-3-flash-preview';
    
    let contents: any;
    if (videoFileBase64) {
      contents = {
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType: 'video/mp4',
              data: videoFileBase64
            }
          }
        ]
      };
    } else {
      contents = prompt;
    }

    try {
      const response = await this.ai.models.generateContent({
        model: model,
        contents: contents,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              snippets: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    timestamp: { type: Type.STRING },
                    code: { type: Type.STRING },
                    explanation: { type: Type.STRING }
                  },
                  required: ["timestamp", "code", "explanation"]
                }
              }
            },
            required: ["title", "snippets"]
          }
        }
      });

      const jsonStr = response.text.trim();
      return JSON.parse(jsonStr) as Guide;
    } catch (error) {
      console.error("Gemini API Error:", error);
      throw new Error("Failed to generate guide. Please ensure the API key is valid and the video is accessible.");
    }
  }
}
