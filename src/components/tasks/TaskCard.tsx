
"use client"

import { useState } from 'react';
import { Task } from '@/lib/task-service';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { Pencil, Trash2, Calendar as CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

interface TaskCardProps {
  task: Task;
  onToggle: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
}

export function TaskCard({ task, onToggle, onEdit, onDelete }: TaskCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <Card 
      className={cn(
        "p-4 mb-3 transition-all duration-200 fade-in border-transparent hover:border-primary/20 hover:shadow-md bg-white",
        task.isCompleted && "opacity-75"
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="flex items-start gap-3">
        <Checkbox 
          id={`task-${task.id}`} 
          checked={task.isCompleted} 
          onCheckedChange={() => onToggle(task.id)}
          className="mt-1 border-2 border-primary data-[state=checked]:bg-primary data-[state=checked]:border-primary transition-transform active:scale-90"
        />
        
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-start gap-2">
            <label 
              htmlFor={`task-${task.id}`}
              className={cn(
                "text-base font-medium transition-all cursor-pointer truncate",
                task.isCompleted && "line-through text-muted-foreground"
              )}
            >
              {task.title}
            </label>
            
            <div className={cn(
              "flex items-center gap-1 transition-opacity",
              isHovered ? "opacity-100" : "opacity-0"
            )}>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-8 w-8 text-muted-foreground hover:text-primary"
                onClick={() => onEdit(task)}
              >
                <Pencil className="h-4 w-4" />
              </Button>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-8 w-8 text-muted-foreground hover:text-destructive"
                onClick={() => onDelete(task.id)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
          
          {task.description && (
            <p className={cn(
              "text-sm text-muted-foreground mt-1 line-clamp-2",
              task.isCompleted && "opacity-50"
            )}>
              {task.description}
            </p>
          )}
          
          <div className="flex items-center gap-4 mt-3">
            {task.dueDate && (
              <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <CalendarIcon className="h-3 w-3" />
                <span>{format(new Date(task.dueDate), 'MMM d, yyyy')}</span>
              </div>
            )}
            
            <span className={cn(
              "px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider",
              task.isCompleted ? "bg-accent/20 text-accent-foreground" : "bg-primary/10 text-primary"
            )}>
              {task.isCompleted ? 'Done' : 'Active'}
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
}
