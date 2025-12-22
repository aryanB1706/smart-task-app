const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');

// 👇 Step 1: Dono schemas import kiye
const { createTaskSchema, updateTaskSchema } = require('../utils/validators');

// 👇 Step 2: Ye function ab 'Generic' hai (Schema pass karoge, tab chalega)
const validateRequest = (schema) => {
  return (req, res, next) => {
    // Agar schema undefined hai toh validation skip karo (Safety check)
    if (!schema) return next();
    
    const { error } = schema.validate(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });
    next();
  };
};
router.post('/tasks/preview', taskController.previewTask);
// CREATE (Yahan Create Wala Schema lagega - Title Zaruri hai)
router.post('/tasks', validateRequest(createTaskSchema), taskController.createTask);

// READ (List & Single)
router.get('/tasks', taskController.getAllTasks);
router.get('/tasks/:id', taskController.getTaskById);

// UPDATE (Yahan Update Wala Schema lagega - Title Optional hai)
// 🔴 Yahi tera 400 Bad Request fix karega
router.patch('/tasks/:id', validateRequest(updateTaskSchema), taskController.updateTask);

// DELETE
router.delete('/tasks/:id', taskController.deleteTask);

module.exports = router;