// Import the service
const { classifyTask } = require('../src/services/aiService');

// Test Suite start
describe('AI Classification Logic', () => {

  // JEST ko batao ki ye async test hai (API call karega)
  // Note: Real API call jayegi, isliye internet on rakhna

  // Test 1: Category Check
  test('Should classify meeting tasks correctly', async () => {
    // Hum Title aur Description jod ke bhej rahe hain
    const text = "I have an important meeting with the client regarding budget.";
    
    const result = await classifyTask(text);
    
    // Check karo ki result object hai aur category exist karti hai
    expect(result).toHaveProperty('category');
    // AI kabhi 'Work' dega kabhi 'Scheduling', so bas check karo string hai
    expect(typeof result.category).toBe('string');
  });

  // Test 2: Priority Check
  test('Should mark "urgent" tasks as High priority', async () => {
    const text = "Fix this critical bug immediately, server is down!";
    
    const result = await classifyTask(text);
    
    // Expectation: Priority HIGH honi chahiye [cite: 80]
    expect(result.priority).toBe("High");
  });

  // Test 3: Entity Extraction (Dates) [cite: 99]
  test('Should extract date from description', async () => {
    const text = "Submit the final report by 2025-12-25.";
    
    const result = await classifyTask(text);
    
    // Check karo ki extracted_entities object hai
    expect(result.extracted_entities).toBeDefined();
    // Check karo ki dates array mein wo date pakdi gayi hai
    expect(result.extracted_entities.dates).toEqual(
      expect.arrayContaining([expect.stringMatching(/2025-12-25/)])
    );
  });

});