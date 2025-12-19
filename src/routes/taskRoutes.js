const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const { taskSchema } = require('../utils/validators');

const validateTask = (req, res, next) => {
  const { error } = taskSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });
  next();
};

// CREATE
router.post('/tasks', validateTask,taskController.createTask);

// READ (List & Single)
router.get('/tasks', taskController.getAllTasks);
router.get('/tasks/:id', taskController.getTaskById);

// UPDATE
router.patch('/tasks/:id', validateTask,taskController.updateTask);

// DELETE
router.delete('/tasks/:id', taskController.deleteTask);

module.exports = router;