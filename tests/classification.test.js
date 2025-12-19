const { classifyTask } = require('../src/services/aiService');

describe('AI Classification Logic', () => {

  // Test 1: Category Check
  test('Should classify "meeting" as scheduling', () => {
    const result = classifyTask("I have a meeting with client", "Work");
    expect(result.category).toBe("scheduling");
  });

  // Test 2: Priority Check
  test('Should mark "urgent" tasks as high priority', () => {
    const result = classifyTask("Fix this urgent bug", "Critical");
    expect(result.priority).toBe("high");
  });

  // Test 3: Entity Extraction (Dates)
  test('Should extract date from description', () => {
    const result = classifyTask("Submit report by 2025-12-25", "Report");
    expect(result.extracted_entities.dates).toContain("2025-12-25");
  });

});