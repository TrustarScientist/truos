import { GoogleGenAI } from "@google/genai";

// Initialize Gemini SDK with the API key injected by AI Studio
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY as string });

export async function generateWhatsAppPitch(leadName: string, track: string, experience: string): Promise<string> {
  const prompt = `
    You are an admissions director for Trustar Tech Institute, a premium tech training program. 
    You need to write a short, high-converting WhatsApp outreach message for a new lead.
    
    Lead Name: ${leadName}
    Interest Track: ${track}
    Experience Level: ${experience}
    
    Guidelines:
    1. Keep it under 3 sentences. It's a WhatsApp message, not an email.
    2. Be friendly, energetic, and professional.
    3. End with a simple, engaging question to prompt a reply (e.g., "Are you free for a quick chat today?" or "When are you looking to start?").
    4. Do not include placeholders like [Your Name] – just speak as Trustar Tech Institute.
    5. No subject lines or formal footers.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "Hi there, this is Trustar Tech Institute. We saw you were interested in our upcoming cohort. Are you free to chat soon?";
  } catch (error) {
    console.error("Gemini AI generation failed:", error);
    return `Hi ${leadName}, this is Trustar Tech Institute! We noticed you're interested in the ${track} track. Could we share more details about our upcoming cohort?`;
  }
}
