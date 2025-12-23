import { useState } from "react";
import { useTasks, useCreateTask, useUpdateTask, useDeleteTask } from "@/hooks/use-tasks";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2, Plus, Trash2, CheckCircle2, Circle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { format } from "date-fns";

export default function Home() {
  const { data: tasks, isLoading, error } = useTasks();
  const createTask = useCreateTask();
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();

  const [newTaskTitle, setNewTaskTitle] = useState("");

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    
    createTask.mutate(
      { title: newTaskTitle, isCompleted: false },
      {
        onSuccess: () => setNewTaskTitle(""),
      }
    );
  };

  const pendingTasks = tasks?.filter((t) => !t.isCompleted) || [];
  const completedTasks = tasks?.filter((t) => t.isCompleted) || [];

  return (
    <div className="min-h-screen w-full bg-background flex flex-col items-center py-12 px-4 sm:px-6">
      <div className="w-full max-w-2xl">
        <header className="mb-10 text-center sm:text-left">
          <h1 className="text-4xl font-bold tracking-tight text-foreground font-display">
            My Tasks
          </h1>
          <p className="mt-2 text-muted-foreground text-lg">
            Stay organized and get things done.
          </p>
        </header>

        <form onSubmit={handleCreate} className="relative mb-8 group">
          <div className="relative flex items-center">
            <Input
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="Add a new task..."
              className="pr-12 h-14 text-lg bg-card border-none shadow-sm hover:shadow-md transition-shadow focus-visible:ring-2 focus-visible:ring-primary/10"
              disabled={createTask.isPending}
            />
            <Button
              type="submit"
              size="icon"
              disabled={!newTaskTitle.trim() || createTask.isPending}
              className="absolute right-2 h-10 w-10 rounded-md transition-transform active:scale-95"
            >
              {createTask.isPending ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Plus className="h-5 w-5" />
              )}
            </Button>
          </div>
        </form>

        <main className="space-y-8">
          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : error ? (
            <div className="p-4 rounded-lg bg-destructive/10 text-destructive text-center">
              Failed to load tasks. Please try again.
            </div>
          ) : (
            <>
              {/* Pending Tasks */}
              <div className="space-y-3">
                <AnimatePresence mode="popLayout">
                  {pendingTasks.map((task) => (
                    <motion.div
                      key={task.id}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                      className="group flex items-center gap-4 p-4 rounded-xl bg-card border border-border/40 shadow-sm hover:shadow-md hover:border-border transition-all duration-200"
                    >
                      <Checkbox
                        checked={task.isCompleted}
                        onCheckedChange={(checked) =>
                          updateTask.mutate({ id: task.id, isCompleted: !!checked })
                        }
                        className="h-6 w-6 rounded-full border-2 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-base font-medium text-foreground truncate">
                          {task.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {format(new Date(task.createdAt), "MMM d, h:mm a")}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteTask.mutate(task.id)}
                        className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                        disabled={deleteTask.isPending}
                      >
                        {deleteTask.isPending ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                      </Button>
                    </motion.div>
                  ))}
                </AnimatePresence>
                
                {pendingTasks.length === 0 && completedTasks.length === 0 && (
                  <motion.div 
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }}
                    className="text-center py-16 px-4"
                  >
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
                      <CheckCircle2 className="h-8 w-8 text-muted-foreground/50" />
                    </div>
                    <h3 className="text-lg font-medium text-foreground">All caught up!</h3>
                    <p className="text-muted-foreground mt-1">You have no pending tasks. Enjoy your day.</p>
                  </motion.div>
                )}
              </div>

              {/* Completed Tasks */}
              {completedTasks.length > 0 && (
                <div className="pt-6">
                  <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4 px-1">
                    Completed ({completedTasks.length})
                  </h2>
                  <div className="space-y-2">
                    <AnimatePresence mode="popLayout">
                      {completedTasks.map((task) => (
                        <motion.div
                          key={task.id}
                          layout
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 0.6 }}
                          exit={{ opacity: 0 }}
                          whileHover={{ opacity: 1 }}
                          className="group flex items-center gap-3 p-3 rounded-lg bg-transparent hover:bg-muted/50 transition-colors"
                        >
                          <Checkbox
                            checked={task.isCompleted}
                            onCheckedChange={(checked) =>
                              updateTask.mutate({ id: task.id, isCompleted: !!checked })
                            }
                            className="h-5 w-5 rounded-full border-muted-foreground/40 data-[state=checked]:bg-muted-foreground data-[state=checked]:border-muted-foreground"
                          />
                          <span className="flex-1 text-sm line-through text-muted-foreground decoration-muted-foreground/50">
                            {task.title}
                          </span>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => deleteTask.mutate(task.id)}
                            className="h-8 w-8 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive"
                            disabled={deleteTask.isPending}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
