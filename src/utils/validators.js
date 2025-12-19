const Joi = require('joi');

const taskSchema = Joi.object({
  title: Joi.string().required().min(3),
  description: Joi.string().allow('').optional(),
  assigned_to: Joi.string().optional(),
  due_date: Joi.date().optional(),
  status: Joi.string().valid('pending', 'in_progress', 'completed').optional()
});

module.exports = { taskSchema };