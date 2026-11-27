import { Router } from 'express';
import {
  createTask,
  deleteTask,
  getStats,
  getTask,
  getTasks,
  updateTask,
  updateTaskStatus,
} from '../controllers/taskController.js';
import protect from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import {
  createTaskRules,
  listTaskRules,
  statusRules,
  taskIdRule,
  updateTaskRules,
} from '../middleware/validators.js';

const router = Router();

// Every task route requires a logged-in user
router.use(protect);

router
  .route('/')
  .get(listTaskRules, validate, getTasks)
  .post(createTaskRules, validate, createTask);

// Must be declared before "/:id", otherwise "stats" would be read as a task id
router.get('/stats', getStats);

router
  .route('/:id')
  .get(taskIdRule, validate, getTask)
  .put(updateTaskRules, validate, updateTask)
  .delete(taskIdRule, validate, deleteTask);

router.patch('/:id/status', statusRules, validate, updateTaskStatus);

export default router;
