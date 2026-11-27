import mongoose from 'mongoose';
import Task from '../models/Task.js';
import ApiError from '../utils/ApiError.js';
import escapeRegex from '../utils/escapeRegex.js';

// Only these fields may be set by the client. "user" is deliberately absent.
const EDITABLE_FIELDS = ['title', 'description', 'deadline', 'status', 'priority'];

const pickEditable = (body) => {
  const data = {};
  for (const field of EDITABLE_FIELDS) {
    if (body[field] !== undefined) data[field] = body[field];
  }
  if (data.deadline === '') data.deadline = null;
  return data;
};

// Ownership check: the task must match BOTH the id and the logged-in user.
// Someone else's task returns 404, so its existence is not revealed.
const findOwnedTask = async (taskId, userId) => {
  const task = await Task.findOne({ _id: taskId, user: userId });
  if (!task) throw new ApiError(404, 'Task not found');
  return task;
};

// mongoose.trusted() marks operators written by us as safe (see sanitizeFilter).
const overdueCondition = (now) => ({
  status: 'Pending',
  deadline: mongoose.trusted({ $ne: null, $lt: now }),
});

// POST /api/tasks
export async function createTask(req, res) {
  const task = await Task.create({ ...pickEditable(req.body), user: req.user._id });
  res.status(201).json({ success: true, task });
}

// GET /api/tasks?status=&priority=&search=&sortBy=&order=
export async function getTasks(req, res) {
  const { status = 'all', priority, search, sortBy = 'createdAt' } = req.query;
  // Newest first for creation date, soonest first for deadlines
  const order = req.query.order || (sortBy === 'deadline' ? 'asc' : 'desc');
  const direction = order === 'asc' ? 1 : -1;

  const filter = { user: req.user._id };
  if (status === 'pending') filter.status = 'Pending';
  if (status === 'completed') filter.status = 'Completed';
  if (status === 'overdue') Object.assign(filter, overdueCondition(new Date()));
  if (priority) filter.priority = priority;
  if (search?.trim()) {
    filter.title = mongoose.trusted({ $regex: escapeRegex(search.trim()), $options: 'i' });
  }

  let tasks;
  if (sortBy === 'deadline') {
    // Tasks without a deadline always go to the end, in either direction.
    const docs = await Task.aggregate([
      // aggregate() does not cast types or sanitise, so cast the query first
      { $match: Task.find(filter).cast() },
      { $addFields: { hasDeadline: { $cond: [{ $ifNull: ['$deadline', false] }, 1, 0] } } },
      { $sort: { hasDeadline: -1, deadline: direction, createdAt: -1 } },
      { $project: { hasDeadline: 0 } },
    ]);
    tasks = docs.map((doc) => Task.hydrate(doc));
  } else {
    tasks = await Task.find(filter).sort({ createdAt: direction, _id: direction });
  }

  res.json({ success: true, count: tasks.length, tasks });
}

// GET /api/tasks/stats  -  everything the dashboard needs, calculated from MongoDB
export async function getStats(req, res) {
  const userId = req.user._id;
  const now = new Date();

  const [grouped, overdue, recentTasks, upcomingTasks] = await Promise.all([
    Task.aggregate([
      { $match: { user: userId } },
      { $group: { _id: { status: '$status', priority: '$priority' }, count: { $sum: 1 } } },
    ]),
    Task.countDocuments({ user: userId, ...overdueCondition(now) }),
    Task.find({ user: userId }).sort({ createdAt: -1, _id: -1 }).limit(5),
    Task.find({
      user: userId,
      status: 'Pending',
      deadline: mongoose.trusted({ $gte: now }),
    })
      .sort({ deadline: 1 })
      .limit(5),
  ]);

  const stats = { total: 0, pending: 0, completed: 0, overdue, completionRate: 0 };
  // Priority breakdown of unfinished tasks
  const pendingByPriority = { High: 0, Medium: 0, Low: 0 };

  for (const { _id, count } of grouped) {
    stats.total += count;
    if (_id.status === 'Completed') {
      stats.completed += count;
    } else {
      stats.pending += count;
      pendingByPriority[_id.priority] += count;
    }
  }
  if (stats.total > 0) {
    stats.completionRate = Math.round((stats.completed / stats.total) * 100);
  }

  res.json({ success: true, stats, pendingByPriority, recentTasks, upcomingTasks });
}

// GET /api/tasks/:id
export async function getTask(req, res) {
  const task = await findOwnedTask(req.params.id, req.user._id);
  res.json({ success: true, task });
}

// PUT /api/tasks/:id
export async function updateTask(req, res) {
  const task = await findOwnedTask(req.params.id, req.user._id);
  task.set(pickEditable(req.body));
  await task.save();
  res.json({ success: true, task });
}

// PATCH /api/tasks/:id/status
export async function updateTaskStatus(req, res) {
  const task = await findOwnedTask(req.params.id, req.user._id);
  task.status = req.body.status;
  await task.save();
  res.json({ success: true, task });
}

// DELETE /api/tasks/:id
export async function deleteTask(req, res) {
  const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!task) throw new ApiError(404, 'Task not found');
  res.json({ success: true, message: 'Task deleted' });
}
