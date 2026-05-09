
export type Task = {
  id: string;
  userId: string;
  title: string;
  description?: string;
  dueDate?: string;
  isCompleted: boolean;
  createdAt: string;
};

const STORAGE_KEY = 'taskdaily_tasks';

export const TaskService = {
  getTasks: (userId: string): Task[] => {
    if (typeof window === 'undefined') return [];
    const tasks = localStorage.getItem(STORAGE_KEY);
    const allTasks: Task[] = tasks ? JSON.parse(tasks) : [];
    return allTasks.filter(t => t.userId === userId);
  },

  saveTask: (task: Task) => {
    const tasks = localStorage.getItem(STORAGE_KEY);
    const allTasks: Task[] = tasks ? JSON.parse(tasks) : [];
    const existingIndex = allTasks.findIndex(t => t.id === task.id);

    if (existingIndex > -1) {
      allTasks[existingIndex] = task;
    } else {
      allTasks.push(task);
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(allTasks));
  },

  deleteTask: (taskId: string) => {
    const tasks = localStorage.getItem(STORAGE_KEY);
    const allTasks: Task[] = tasks ? JSON.parse(tasks) : [];
    const filteredTasks = allTasks.filter(t => t.id !== taskId);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filteredTasks));
  }
};
