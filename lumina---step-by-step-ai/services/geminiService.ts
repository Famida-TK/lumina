import { GoogleGenAI, Type, Schema } from "@google/genai";
import { StructuredResponse } from "../types";

const genAI = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Schema for the step-by-step breakdown
const responseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    mainTopic: { type: Type.STRING, description: "A concise title for the answer topic." },
    summary: { type: Type.STRING, description: "A brief summary of the answer (2-3 sentences)." },
    suggestedImagePrompt: { type: Type.STRING, description: "A creative prompt to generate a helpful visual illustration for the overall topic." },
    steps: {
      type: Type.ARRAY,
      description: "A list of logical steps explaining the answer.",
      items: {
        type: Type.OBJECT,
        properties: {
          stepNumber: { type: Type.INTEGER },
          title: { type: Type.STRING },
          description: { type: Type.STRING, description: "Detailed explanation for this step. Use markdown for formatting." },
          chartData: {
            type: Type.ARRAY,
            description: "Optional. Only provide if there is numerical data to compare in this step.",
            items: {
              type: Type.OBJECT,
              properties: {
                label: { type: Type.STRING },
                value: { type: Type.NUMBER }
              }
            }
          }
        },
        required: ["stepNumber", "title", "description"]
      }
    }
  },
  required: ["mainTopic", "summary", "steps"]
};

export const geminiService = {
  async generateStructuredResponse(promptText: string, imageBase64?: string, mimeType?: string): Promise<StructuredResponse> {
    const parts: any[] = [];
    
    if (imageBase64 && mimeType) {
      parts.push({
        inlineData: {
          data: imageBase64,
          mimeType: mimeType
        }
      });
    }

    // Add the text prompt
    parts.push({
      text: `Answer the following request by breaking it down into clear, logical steps. 
      If the user provides an image, analyze it step-by-step. 
      If the answer involves data or comparison, strictly include 'chartData' in the relevant step.
      Request: ${promptText}`
    });

    const response = await genAI.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: parts
      },
      config: {
        responseMimeType: 'application/json',
        responseSchema: responseSchema,
        systemInstruction: "You are an expert technical tutor. You explain things clearly, step-by-step, using a dark-themed, professional tone. Always look for opportunities to visualize data."
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as StructuredResponse;
    }
    throw new Error("No response generated");
  },

  async generateImage(prompt: string): Promise<string> {
    const response = await genAI.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: prompt }]
      }
    });

    // Extract image
    // Note: The API returns the image in the parts.
    const parts = response.candidates?.[0]?.content?.parts;
    if (parts) {
        for (const part of parts) {
            if (part.inlineData && part.inlineData.data) {
                return `data:image/png;base64,${part.inlineData.data}`;
            }
        }
    }
    throw new Error("Failed to generate image");
  }
};
