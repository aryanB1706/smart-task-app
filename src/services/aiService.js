// src/services/aiService.js

const classifyTask = (description, title) => {
  // Combine title and description for better context
  const text = `${title} ${description}`.toLowerCase();

  // 1. Determine Category [cite: 71-78]
  let category = "general";
  const categoryKeywords = {
    scheduling: ["meeting", "schedule", "call", "appointment", "deadline"],
    finance: ["payment", "invoice", "bill", "budget", "cost", "expense"],
    technical: ["bug", "fix", "error", "install", "repair", "maintain"],
    safety: ["safety", "hazard", "inspection", "compliance", "ppe"],
  };

  for (const [cat, keywords] of Object.entries(categoryKeywords)) {
    if (keywords.some((word) => text.includes(word))) {
      category = cat;
      break; // Stop at first match (or you can create a scoring system)
    }
  }

  // 2. Determine Priority [cite: 79-82]
  let priority = "low";
  const priorityKeywords = {
    high: ["urgent", "asap", "immediately", "today", "critical", "emergency"],
    medium: ["soon", "this week", "important"],
  };

  if (priorityKeywords.high.some((word) => text.includes(word))) {
    priority = "high";
  } else if (priorityKeywords.medium.some((word) => text.includes(word))) {
    priority = "medium";
  }

  // 3. Suggested Actions based on Category [cite: 88-93]
  const actionMap = {
    scheduling: ["Block calendar", "Send invite", "Prepare agenda", "Set reminder"],
    finance: ["Check budget", "Get approval", "Generate invoice", "Update records"],
    technical: ["Diagnose issue", "Check resources", "Assign technician", "Document fix"],
    safety: ["Conduct inspection", "File report", "Notify supervisor", "Update checklist"],
    general: ["Review task", "Set deadline"],
  };

  const suggested_actions = actionMap[category] || actionMap["general"];

  // 4. Basic Entity Extraction [cite: 83-87]
  const extracted_entities = {
    dates: extractDates(text),
    people: extractPeople(text), // simple heuristic: looks for "with X" or "assign to X"
  };

  return {
    category,
    priority,
    suggested_actions,
    extracted_entities,
  };
};

// Helper function for dates (Basic Regex)
function extractDates(text) {
  const dateRegex = /\b(\d{1,2}\/\d{1,2}|\d{4}-\d{2}-\d{2}|today|tomorrow|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/g;
  return text.match(dateRegex) || [];
}

// Helper function for people (Heuristic based on keywords "with", "by", "assign to")
function extractPeople(text) {
  const people = [];
  // Matches "with John" or "assign to Sarah"
  const regex = /(?:with|by|assign to)\s+([A-Za-z]+)/g; 
  let match;
  while ((match = regex.exec(text)) !== null) {
    people.push(match[1]); // The name captured
  }
  return people;
}

module.exports = { classifyTask };