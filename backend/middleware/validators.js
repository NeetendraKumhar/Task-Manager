import bcrypt from 'bcryptjs';
import { body, param, query } from 'express-validator';
import { TASK_PRIORITIES, TASK_STATUSES } from '../models/Task.js';

// isString() comes first so objects and arrays are rejected before anything else runs.
const emailRule = () =>
  body('email')
    .isString()
    .withMessage('Email is required')
    .bail()
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .bail()
    .isEmail()
    .withMessage('Please enter a valid email address')
    .bail()
    .isLength({ max: 254 })
    .withMessage('Email is too long')
    .toLowerCase();

export const registerRules = [
  body('name')
    .isString()
    .withMessage('Name is required')
    .bail()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters'),
  emailRule(),
  body('password')
    .isString()
    .withMessage('Password is required')
    .bail()
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters')
    .bail()
    .matches(/[A-Za-z]/)
    .withMessage('Password must contain a letter')
    .bail()
    .matches(/\d/)
    .withMessage('Password must contain a number')
    .bail()
    // bcrypt only reads the first 72 bytes of a password
    .custom((value) => !bcrypt.truncates(value))
    .withMessage('Password is too long (maximum 72 bytes)'),
];

export const loginRules = [
  emailRule(),
  body('password')
    .isString()
    .withMessage('Password is required')
    .bail()
    .notEmpty()
    .withMessage('Password is required'),
];

export const taskIdRule = [param('id').isMongoId().withMessage('Invalid task id')];

// Used for both create (title required) and update (every field optional).
const taskBodyRules = ({ titleRequired }) => {
  const title = body('title');
  if (!titleRequired) title.optional();

  return [
    title
      .isString()
      .withMessage('Task title is required')
      .bail()
      .trim()
      .notEmpty()
      .withMessage('Task title is required')
      .bail()
      .isLength({ max: 120 })
      .withMessage('Title cannot exceed 120 characters'),
    body('description')
      .optional()
      .isString()
      .withMessage('Description must be text')
      .bail()
      .trim()
      .isLength({ max: 2000 })
      .withMessage('Description cannot exceed 2000 characters'),
    body('deadline')
      // null or "" removes the deadline
      .optional({ values: 'falsy' })
      .isString()
      .withMessage('Deadline must be a valid date')
      .bail()
      .isISO8601({ strict: true })
      .withMessage('Deadline must be a valid date'),
    body('status')
      .optional()
      .isString()
      .withMessage('Status must be Pending or Completed')
      .bail()
      .isIn(TASK_STATUSES)
      .withMessage('Status must be Pending or Completed'),
    body('priority')
      .optional()
      .isString()
      .withMessage('Priority must be Low, Medium or High')
      .bail()
      .isIn(TASK_PRIORITIES)
      .withMessage('Priority must be Low, Medium or High'),
  ];
};

export const createTaskRules = taskBodyRules({ titleRequired: true });
export const updateTaskRules = [...taskIdRule, ...taskBodyRules({ titleRequired: false })];

export const statusRules = [
  ...taskIdRule,
  body('status')
    .isString()
    .withMessage('Status is required')
    .bail()
    .isIn(TASK_STATUSES)
    .withMessage('Status must be Pending or Completed'),
];

const optionalQuery = (name, allowed) =>
  query(name)
    .optional()
    .isString()
    .withMessage(`${name} can only be given once`)
    .bail()
    .isIn(allowed)
    .withMessage(`${name} must be one of: ${allowed.join(', ')}`);

export const listTaskRules = [
  optionalQuery('status', ['all', 'pending', 'completed', 'overdue']),
  optionalQuery('priority', TASK_PRIORITIES),
  optionalQuery('sortBy', ['createdAt', 'deadline']),
  optionalQuery('order', ['asc', 'desc']),
  query('search')
    .optional()
    .isString()
    .withMessage('search must be text')
    .bail()
    .isLength({ max: 120 })
    .withMessage('Search text cannot exceed 120 characters'),
];
