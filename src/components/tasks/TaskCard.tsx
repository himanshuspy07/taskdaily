
"use client"

import { useState, useEffect } from 'react';
import { Task } from '@/lib/task-service';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { Pencil, Trash2, Calendar as CalendarIcon, AlertCircle } from 'lucide-react';
import { format, isPast, isToday } from 'date-fns';
import { cn } from '@/lib/utils';

interface TaskCardProps {
  task: Task;
  onToggle: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
}

export function TaskCard({ task, onToggle, onEdit, onDelete }: TaskCardProps) {
  const [isOverdue, setIsOverdue] = useState(false);

  useEffect(() => {
    if (!task.isCompleted && task.dueDate) {
      const date = new Date(task.dueDate);
      // It's overdue if the date is in the past and it's not today (or if it's today but specifically past time)
      // For simplicity, we'll treat anything before "now" as overdue if it has a timestamp
      setIsOverdue(isPast(date) && !isToday(date));
    } else {
      setIsOverdue(false);
    }
  }, [task.isCompleted, task.dueDate]);

  return (
    <Card 
      className={cn(
        "p-3 md:p-4 mb-3 group transition-all duration-200 fade-in border-transparent hover:border-primary/20 hover:shadow-md bg-white",
        task.isCompleted && "opacity-75",
        isOverdue && "border-destructive/30 bg-destructive/5 hover:border-destructive/50"
      )}
    >
      <div className="flex items-start gap-3">
        <Checkbox 
          id={`task-${task.id}`} 
          checked={task.isCompleted} 
          onCheckedChange={() => onToggle(task.id)}
          className={cn(
            "mt-1 border-2 transition-transform active:scale-90",
            isOverdue ? "border-destructive data-[state=checked]:bg-destructive data-[state=checked]:border-destructive" : "border-primary data-[state=checked]:bg-primary data-[state=checked]:border-primary"
          )}
        />
        
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-start gap-2">
            <div className="flex flex-col min-w-0">
              <label 
                htmlFor={`task-${task.id}`}
                className={cn(
                  "text-sm md:text-base font-medium transition-all cursor-pointer truncate",
                  task.isCompleted && "line-through text-muted-foreground",
                  isOverdue && "text-destructive"
                )}
              >
                {task.title}
              </label>
              {isOverdue && (
                <span className="flex items-center gap-1 text-[10px] font-bold text-destructive uppercase tracking-wider animate-pulse">
                  <AlertCircle className="h-3 w-3" />
                  Overdue
                </span>
              )}
            </div>
            
            <div className="flex items-center gap-1 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-8 w-8 text-muted-foreground hover:text-primary shrink-0"
                onClick={() => onEdit(task)}
              >
                <Pencil className="h-4 w-4" />
              </Button>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-8 w-8 text-muted-foreground hover:text-destructive shrink-0"
                onClick={() => onDelete(task.id)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
          
          {task.description && (
            <p className={cn(
              "text-xs md:text-sm text-muted-foreground mt-1 line-clamp-1 md:line-clamp-2",
              task.isCompleted && "opacity-50"
            )}>
              {task.description}
            </p>
          )}
          
          <div className="flex items-center gap-4 mt-2 md:mt-3">
            {task.dueDate && (
              <div className={cn(
                "flex items-center gap-1.5 text-[10px] md:text-xs font-medium",
                isOverdue ? "text-destructive" : "text-muted-foreground"
              )}>
                <CalendarIcon className="h-3 w-3" />
                <span>{format(new Date(task.dueDate), 'MMM d')}</span>
              </div>
            )}
            
            <span className={cn(
              "px-2 py-0.5 rounded-full text-[9px] md:text-[10px] font-bold uppercase tracking-wider",
              task.isCompleted ? "bg-accent/20 text-accent-foreground" : 
              isOverdue ? "bg-destructive/20 text-destructive" : "bg-primary/10 text-primary"
            )}>
              {task.isCompleted ? 'Done' : isOverdue ? 'Danger' : 'Active'}
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
}
