import OpenAI from "openai";
import { PatientProfile } from "@shared/schema";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export interface PregnancyAdviceResponse {
  response: string;
  category: "general" | "medical" | "nutrition" | "exercise" | "emotional";
  urgency: "low" | "medium" | "high";
  shouldConsultDoctor: boolean;
}

export async function getPregnancyAdvice(
  question: string,
  patientProfile: PatientProfile
): Promise<PregnancyAdviceResponse> {
  const systemPrompt = `You are SuperMom, a supportive and knowledgeable AI assistant specializing in pregnancy care. You provide helpful, accurate, and empathetic advice to pregnant women.

Current patient context:
- Pregnancy weeks: ${patientProfile.pregnancyWeeks || 'Unknown'}
- Due date: ${patientProfile.dueDate || 'Not provided'}
- Previous pregnancies: ${patientProfile.previousPregnancies || 0}
- Medical history: ${JSON.stringify(patientProfile.medicalHistory) || 'None provided'}
- Current medications: ${JSON.stringify(patientProfile.currentMedications) || 'None provided'}

Guidelines:
- Always provide supportive, non-judgmental responses
- Include practical, actionable advice when appropriate
- Recommend consulting a healthcare provider for medical concerns
- Be encouraging and positive while being realistic
- Use warm, friendly language suitable for an expectant mother
- Always consider the specific pregnancy stage when giving advice

Response format: Provide your response as JSON with these fields:
- response: Your detailed, helpful answer
- category: One of "general", "medical", "nutrition", "exercise", "emotional"
- urgency: "low", "medium", or "high" based on concern level
- shouldConsultDoctor: boolean indicating if medical consultation is recommended`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: question }
      ],
      response_format: { type: "json_object" },
      temperature: 0.7,
      max_tokens: 500
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    
    return {
      response: result.response || "I'm here to help with your pregnancy questions. Could you please ask me something specific?",
      category: result.category || "general",
      urgency: result.urgency || "low",
      shouldConsultDoctor: result.shouldConsultDoctor || false
    };
  } catch (error) {
    console.error("Error getting pregnancy advice:", error);
    return {
      response: "I'm sorry, I'm having trouble responding right now. Please try again in a moment, or consult with your healthcare provider if you have urgent concerns.",
      category: "general",
      urgency: "low",
      shouldConsultDoctor: false
    };
  }
}

export async function generateDailyAdvice(
  patientProfile: PatientProfile
): Promise<Array<{ type: string; title: string; content: string; icon: string }>> {
  const systemPrompt = `Generate 3 personalized daily tips for a pregnant woman based on her profile.

Patient context:
- Pregnancy weeks: ${patientProfile.pregnancyWeeks || 'Unknown'}
- Due date: ${patientProfile.dueDate || 'Not provided'}
- Medical history: ${JSON.stringify(patientProfile.medicalHistory) || 'None provided'}
- Lifestyle preferences: ${JSON.stringify(patientProfile.lifestyle) || 'None provided'}

Create 3 practical, encouraging tips covering different areas like nutrition, exercise, wellness, or preparation. Make them specific to her pregnancy stage.

Return as JSON with an array of tips, each having:
- type: "nutrition", "exercise", "wellness", or "preparation"
- title: Short, engaging title (max 20 characters)
- content: Helpful tip content (max 80 characters)
- icon: Suggested icon name from FontAwesome (just the name, e.g., "apple-alt")`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [{ role: "user", content: systemPrompt }],
      response_format: { type: "json_object" },
      temperature: 0.8,
      max_tokens: 400
    });

    const result = JSON.parse(response.choices[0].message.content || '{"tips": []}');
    return result.tips || [];
  } catch (error) {
    console.error("Error generating daily advice:", error);
    // Return fallback advice
    return [
      {
        type: "nutrition",
        title: "Nutrition Focus",
        content: "Add iron-rich foods to support baby's development",
        icon: "apple-alt"
      },
      {
        type: "exercise",
        title: "Gentle Movement",
        content: "15 minutes of prenatal yoga for better sleep",
        icon: "dumbbell"
      },
      {
        type: "wellness",
        title: "Stay Hydrated",
        content: "Drink plenty of water throughout the day",
        icon: "tint"
      }
    ];
  }
}
