import { useContext } from 'react';
import { TaskContext } from '../context/taskContext.js';

export default function useTaskActions() {
  const context = useContext(TaskContext);
  if (!context) throw new Error('useTaskActions must be used inside TaskProvider');
  return context;
}
