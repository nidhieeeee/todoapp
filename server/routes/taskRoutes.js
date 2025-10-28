const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const { authenticate } = require('../middleware/authMiddleware');

// Create a task (protected)
router.post('/tasks', authenticate, taskController.createTask);

// List tasks with optional date filters (protected)
// Query params: startDate, endDate
router.get('/tasks', authenticate, taskController.getTasks);

// Get a single task by id (protected)
router.get('/tasks/:id', authenticate, taskController.getTaskById);

// Update a task by id (protected)
// router.put('/tasks/:id', authenticate, taskController.updateTask);
router.patch('/tasks/:id', authenticate, taskController.updateTask);

// Delete a task by id (protected)
router.delete('/tasks/:id', authenticate, taskController.deleteTask);

module.exports = router;
