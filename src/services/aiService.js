// src/services/aiService.js
require('dotenv').config();
const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });

const classifyTask = async (text) => {
  try {
    // PDF Requirement : Extract Dates & People specifically
    const prompt = `
      Analyze this task: "${text}".
      
      Output JSON only with these fields:
      1. "category": [Work, Personal, Health, Finance, Study, Urgent].
      2. "priority": [High, Medium, Low] (Urgent/Critical = High).
      3. "suggested_actions": List of 2 short actions.
      4. "extracted_entities": {
          "dates": ["Extract any dates/times like 'tomorrow', 'next friday', '2023-10-12'. If none, return empty array."],
          "people": ["Extract names after words like 'with', 'assign to', 'call'. If none, return empty array."]
      }
      5. "description": A short professional summary.

      Example JSON: 
      { 
        "category": "Work", 
        "priority": "High", 
        "suggested_actions": ["Check schedule", "Email team"], 
        "extracted_entities": { "dates": ["tomorrow"], "people": ["Rohit"] },
        "description": "Meeting scheduled with Rohit."
      }
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const cleanJson = response.text().replace(/```json|```/g, '').trim();
    
    return JSON.parse(cleanJson);

  } catch (error) {
    console.error("AI Error:", error);
    // Fallback if AI fails
    return {
      category: "General",
      priority: "Medium",
      suggested_actions: ["Review manually"],
      extracted_entities: { dates: [], people: [] }, // Empty default
      description: "AI service unavailable."
    };
  }
};

module.exports = { classifyTask };