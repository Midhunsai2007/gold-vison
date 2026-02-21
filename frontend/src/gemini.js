import { GoogleGenerativeAI } from "@google/generative-ai";

// Initialize the Gemini API client using the environment variable
const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

export const generateAIContent = async (prompt = "Explain AI") => {
    try {
        const model = genAI.getGenerativeModel({
            model: "gemini-1.5-flash"
        });

        const result = await model.generateContent(prompt);
        const text = result.response.text();

        console.log("Gemini Output:", text);
        return text;
    } catch (error) {
        console.error("Error generating content with Gemini:", error);
        return null;
    }
};

export const getAIChatSession = () => {
    try {
        const model = genAI.getGenerativeModel({
            model: "gemini-1.5-flash"
        });

        return model.startChat({
            history: [
                {
                    role: "user",
                    parts: [{ text: "You are a professional gold market analyst for 'GoldVision'. I need a natural language prediction or analysis for queries regarding gold prices. Keep it directly relevant and precise, no filler words." }]
                },
                {
                    role: "model",
                    parts: [{ text: "Understood. I will provide precise, directly relevant gold market analysis and predictions without filler." }]
                }
            ]
        });
    } catch (error) {
        console.error("Error initializing Gemini chat session:", error);
        return null;
    }
};
