
"use client"

import { useState, useEffect, useMemo } from 'react';
import { useAuth } from '@/lib/auth-context';
import { Task, TaskService } from '@/lib/task-service';
import { TaskCard } from '@/components/tasks/TaskCard';
import { TaskFormDialog } from '@/components/tasks/TaskFormDialog';
import { Button } from '@/components/ui/button';
import { Plus, LayoutGrid, ListTodo, CheckCircle2, Circle, LogOut, Search, Filter } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from '@/components/ui/sheet';

export function Dashboard() {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  useEffect(() => {
    if (user) {
      setTasks(TaskService.getTasks(user.id));
    }
  }, [user]);

  const filteredTasks = useMemo(() => {
    return tasks
      .filter(task => {
        if (filter === 'active') return !task.isCompleted;
        if (filter === 'completed') return task.isCompleted;
        return true;
      })
      .filter(task => 
        task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.description?.toLowerCase().includes(searchQuery.toLowerCase())
      )
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [tasks, filter, searchQuery]);

  const handleToggleTask = (id: string) => {
    const updatedTasks = tasks.map(t => {
      if (t.id === id) {
        const updated = { ...t, isCompleted: !t.isCompleted };
        TaskService.saveTask(updated);
        return updated;
      }
      return t;
    });
    setTasks(updatedTasks);
  };

  const handleUpsertTask = (taskData: Partial<Task>) => {
    if (!user) return;

    const taskToSave: Task = editingTask 
      ? { ...editingTask, ...taskData }
      : {
          id: Math.random().toString(36).substr(2, 9),
          userId: user.id,
          title: taskData.title || '',
          description: taskData.description,
          dueDate: taskData.dueDate,
          isCompleted: false,
          createdAt: new Date().toISOString(),
          ...taskData
        };

    TaskService.saveTask(taskToSave);
    
    if (editingTask) {
      setTasks(tasks.map(t => t.id === taskToSave.id ? taskToSave : t));
      toast({ title: "Task updated", description: "Your changes have been saved." });
    } else {
      setTasks([taskToSave, ...tasks]);
      toast({ title: "Task created", description: "Focus on getting it done!" });
    }
    
    setEditingTask(null);
  };

  const handleDeleteTask = (id: string) => {
    TaskService.deleteTask(id);
    setTasks(tasks.filter(t => t.id !== id));
    toast({ title: "Task deleted", variant: "destructive" });
  };

  const openEdit = (task: Task) => {
    setEditingTask(task);
    setIsDialogOpen(true);
  };

  const openCreate = () => {
    setEditingTask(null);
    setIsDialogOpen(true);
  };

  const FiltersList = () => (
    <nav className="space-y-1">
      {[
        { id: 'all', label: 'All Tasks', icon: LayoutGrid },
        { id: 'active', label: 'Active', icon: Circle },
        { id: 'completed', label: 'Completed', icon: CheckCircle2 },
      ].map((item) => (
        <button
          key={item.id}
          onClick={() => setFilter(item.id as any)}
          className={cn(
            "w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-colors",
            filter === item.id 
              ? "bg-primary text-primary-foreground shadow-sm" 
              : "text-muted-foreground hover:bg-primary/10 hover:text-primary"
          )}
        >
          <item.icon className="h-4 w-4" />
          {item.label}
        </button>
      ))}
    </nav>
  );

  const ProgressStats = () => (
    <div className="p-4 bg-accent/10 rounded-xl border border-accent/20">
      <h3 className="text-xs font-bold text-accent-foreground uppercase mb-2">Daily Progress</h3>
      <div className="flex items-end justify-between mb-1">
        <span className="text-2xl font-bold">
          {tasks.filter(t => t.isCompleted).length}/{tasks.length}
        </span>
        <span className="text-xs font-medium text-muted-foreground">
          {tasks.length > 0 ? Math.round((tasks.filter(t => t.isCompleted).length / tasks.length) * 100) : 0}%
        </span>
      </div>
      <div className="w-full bg-white/50 h-2 rounded-full overflow-hidden">
        <div 
          className="bg-accent h-full transition-all duration-500 ease-out" 
          style={{ width: `${tasks.length > 0 ? (tasks.filter(t => t.isCompleted).length / tasks.length) * 100 : 0}%` }}
        />
      </div>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 md:py-8">
      <header className="flex items-center justify-between gap-4 mb-6 md:mb-8">
        <div className="space-y-1">
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-primary flex items-center gap-2">
            <ListTodo className="h-6 w-6 md:h-8 md:w-8 text-accent" />
            <span className="hidden xs:inline">TaskDaily</span>
          </h1>
          <p className="text-xs md:text-sm text-muted-foreground">Hello, {user?.name.split(' ')[0]}</p>
        </div>
        
        <div className="flex items-center gap-2">
          <Button onClick={openCreate} size="sm" className="bg-primary hover:bg-primary/90 shadow-md md:h-10 md:px-4">
            <Plus className="h-4 w-4 md:mr-2" />
            <span className="hidden md:inline">New Task</span>
          </Button>
          <Button variant="ghost" size="icon" onClick={logout} className="text-muted-foreground hover:text-destructive h-8 w-8 md:h-10 md:w-10">
            <LogOut className="h-4 w-4 md:h-5 md:w-5" />
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Desktop Sidebar */}
        <aside className="hidden md:block md:col-span-1 space-y-6">
          <div className="space-y-4">
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider px-2">Filters</h2>
            <FiltersList />
          </div>
          <ProgressStats />
        </aside>

        {/* Mobile Toolbar */}
        <div className="md:hidden flex items-center gap-2 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search tasks..." 
              className="pl-9 h-10 bg-white border-primary/10 focus:ring-primary/20"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="h-10 w-10 shrink-0">
                <Filter className="h-4 w-4" />
              </Button>
            </SheetTrigger>
            <SheetContent side="bottom" className="rounded-t-2xl px-6 pb-10">
              <SheetHeader className="mb-6">
                <SheetTitle>Filter Tasks</SheetTitle>
              </SheetHeader>
              <div className="space-y-6">
                <FiltersList />
                <ProgressStats />
              </div>
            </SheetContent>
          </Sheet>
        </div>

        <main className="md:col-span-3 space-y-4">
          <div className="hidden md:block relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search tasks..." 
              className="pl-10 bg-white border-primary/10 focus:ring-primary/20"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="space-y-1">
            {filteredTasks.length > 0 ? (
              filteredTasks.map(task => (
                <TaskCard 
                  key={task.id} 
                  task={task} 
                  onToggle={handleToggleTask}
                  onEdit={openEdit}
                  onDelete={handleDeleteTask}
                />
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-16 md:py-20 text-center space-y-4 bg-white/50 rounded-2xl border-2 border-dashed border-primary/10">
                <div className="p-4 bg-primary/5 rounded-full">
                  <ListTodo className="h-8 w-8 md:h-10 md:w-10 text-primary/30" />
                </div>
                <div className="space-y-1 px-4">
                  <h3 className="text-lg font-semibold">No tasks found</h3>
                  <p className="text-sm text-muted-foreground">
                    {searchQuery ? "Try a different search term" : "Start by creating your first task for today"}
                  </p>
                </div>
                {!searchQuery && (
                  <Button onClick={openCreate} variant="outline" className="border-primary text-primary hover:bg-primary/5">
                    Add First Task
                  </Button>
                )}
              </div>
            )}
          </div>
        </main>
      </div>

      <TaskFormDialog 
        isOpen={isDialogOpen} 
        onClose={() => {
          setIsDialogOpen(false);
          setEditingTask(null);
        }} 
        onSubmit={handleUpsertTask}
        initialData={editingTask}
      />
    </div>
  );
}
