const Joi = require('joi');

// 1. Create ke liye (Title ZARURI hai)
const createTaskSchema = Joi.object({
  title: Joi.string().required().min(3),
  description: Joi.string().allow('').optional(),
  assigned_to: Joi.string().optional(),
  due_date: Joi.date().optional(),
  status: Joi.string().valid('pending', 'in_progress', 'completed').optional()
});

// 2. Update ke liye (Sab kuch OPTIONAL hai)
const updateTaskSchema = Joi.object({
  title: Joi.string().min(3).optional(), // Ab ye optional hai
  description: Joi.string().allow('').optional(),
  assigned_to: Joi.string().optional(),
  due_date: Joi.date().optional(),
  status: Joi.string().valid('pending', 'in_progress', 'completed').optional()
});

module.exports = { createTaskSchema, updateTaskSchema };