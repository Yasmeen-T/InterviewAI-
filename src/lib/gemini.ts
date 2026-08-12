import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface InterviewQuestion {
  question: string;
  answer: string;
  level: 'Basic' | 'Intermediate' | 'Advanced';
}

export interface InterviewQuestionsResponse {
  role: string;
  questions: InterviewQuestion[];
}

export async function generateInterviewQuestions(role: string): Promise<InterviewQuestionsResponse> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Generate interview questions for the role: ${role}. 
    Provide 5 questions for each level: Basic, Intermediate, and Advanced.
    Each question should also have a concise suggested answer.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          role: { type: Type.STRING },
          questions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                answer: { type: Type.STRING },
                level: { 
                  type: Type.STRING,
                  enum: ["Basic", "Intermediate", "Advanced"]
                }
              },
              required: ["question", "answer", "level"]
            }
          }
        },
        required: ["role", "questions"]
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("No response from AI");
  
  return JSON.parse(text) as InterviewQuestionsResponse;
}
