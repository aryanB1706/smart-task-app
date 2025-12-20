// src/services/aiService.js
require('dotenv').config();
const { GoogleGenerativeAI } = require("@google/generative-ai");

// Gemini Setup
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" }); // Flash model fast hai

const classifyTask = async (title) => {
  try {
    // Prompt Engineering: Hum AI ko bol rahe hain ki JSON hi dena
    const prompt = `
      Analyze this task: "${title}".
      Role: You are a smart task manager assistant.
      
      Output Requirement: Return ONLY a JSON object (no markdown, no backticks) with these fields:
      1. "category": One of [Work, Personal, Health, Finance, Study, Urgent].
      2. "priority": One of [High, Medium, Low] (Critical/Urgent tasks must be High).
      3. "suggested_actions": A list of 2 short sub-tasks.
      4. "description": A short polite summary.

      Example Input: "Server is down"
      Example JSON: { "category": "Work", "priority": "High", "suggested_actions": ["Check logs", "Restart service"], "description": "Critical server issue detected." }
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Safayi: Kabhi kabhi AI markdown (```json ... ```) bhej deta hai, usse hatana padega
    const cleanJson = text.replace(/```json|```/g, '').trim();
    
    return JSON.parse(cleanJson);

  } catch (error) {
    console.error("AI Error:", error);
    // Fallback: Agar AI fail ho jaye (Internet issue), toh ye default return karo
    return {
      category: "General",
      priority: "Medium",
      suggested_actions: ["Review manually"],
      description: "AI service unavailable, using default."
    };
  }
};

module.exports = { classifyTask };