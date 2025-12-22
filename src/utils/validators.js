const Joi = require('joi');

// 1. Create Schema (Updated)
const createTaskSchema = Joi.object({
  title: Joi.string().required().min(3),
  description: Joi.string().allow('').optional(),
  assigned_to: Joi.string().allow('').optional(), // allow('') zaruri hai agar khali ho
  due_date: Joi.date().optional(),
  status: Joi.string().valid('pending', 'in_progress', 'completed').optional(),
  
  // 🆕 YE DONO ADD KARO 👇
  category: Joi.string().optional(),
  priority: Joi.string().valid('High', 'Medium', 'Low').optional() 
});

// 2. Update Schema (Same as before)
const updateTaskSchema = Joi.object({
  title: Joi.string().min(3).optional(),
  description: Joi.string().allow('').optional(),
  assigned_to: Joi.string().allow('').optional(),
  due_date: Joi.date().optional(),
  status: Joi.string().valid('pending', 'in_progress', 'completed').optional(),
  
  // 🆕 Update me bhi add kar do
  category: Joi.string().optional(),
  priority: Joi.string().valid('High', 'Medium', 'Low').optional()
});

module.exports = { createTaskSchema, updateTaskSchema };