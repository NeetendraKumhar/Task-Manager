import mongoose from 'mongoose';

export const TASK_STATUSES = ['Pending', 'Completed'];
export const TASK_PRIORITIES = ['Low', 'Medium', 'High'];

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
      default: '',
    },
    deadline: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: { values: TASK_STATUSES, message: 'Status must be Pending or Completed' },
      default: 'Pending',
    },
    priority: {
      type: String,
      enum: { values: TASK_PRIORITIES, message: 'Priority must be Low, Medium or High' },
      default: 'Medium',
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      immutable: true,
    },
  },
  { timestamps: true, versionKey: false }
);

// Indexes matching the most common queries (always scoped to one user)
taskSchema.index({ user: 1, createdAt: -1 });
taskSchema.index({ user: 1, status: 1, deadline: 1 });

// "Overdue" is derived, never stored, so it is always accurate.
taskSchema.virtual('isOverdue').get(function isOverdue() {
  return Boolean(
    this.status === 'Pending' && this.deadline && this.deadline.getTime() < Date.now()
  );
});

taskSchema.set('toJSON', {
  virtuals: true,
  transform(_doc, ret) {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.user;
    return ret;
  },
});

export default mongoose.model('Task', taskSchema);
