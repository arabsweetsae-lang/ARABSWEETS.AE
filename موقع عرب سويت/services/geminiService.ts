
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateProductDescription = async (productName: string, category: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `اكتب وصفاً جذاباً وقصيراً لمنتج " ${productName} " في قسم ${category} لمتجر مواد غذائية. اجعل الوصف مشجعاً للشراء باللغة العربية.`,
    });
    return response.text || "وصف رائع لمنتج عالي الجودة.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "منتج طازج ومميز من متجرنا.";
  }
};
