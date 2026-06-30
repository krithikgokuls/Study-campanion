import React, { useState } from 'react';
import { ListTodo, Plus, Calendar, Flame, AlertTriangle, Zap, CheckCircle2, Trash2, Tag, Loader2 } from 'lucide-react';
import { Task } from '../types';

interface TaskPlannerProps {
  tasks: Task[];
  onTasksChange: (tasks: Task[]) => void;
}

export default function TaskPlanner({ tasks, onTasksChange }: TaskPlannerProps) {
  // Local state for the new task form
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Study');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [estimatedTime, setEstimatedTime] = useState(30);
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>([]);

  // Local state for AI prioritization feedback
  const [aiAnalysis, setAiAnalysis] = useState<Record<string, { score: number; reasoning: string }>>({});
  const [loadingAi, setLoadingAi] = useState(false);
  const [errorAi, setErrorAi] = useState<string | null>(null);

  // Quick categories
  const categories = ['Study', 'Homework', 'Project', 'Revision', 'Reading', 'Exam Prep'];

  const handleAddTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (indexToRemove: number) => {
    setTags(tags.filter((_, index) => index !== indexToRemove));
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !dueDate) return;

    const newTask: Task = {
      id: 'task_' + Math.random().toString(36).substr(2, 9),
      title: title.trim(),
      description: description.trim(),
      category,
      dueDate,
      priority,
      status: 'pending',
      estimatedTime,
      tags: [...tags, category]
    };

    onTasksChange([...tasks, newTask]);

    // Reset form fields
    setTitle('');
    setDescription('');
    setCategory('Study');
    setDueDate('');
    setPriority('medium');
    setEstimatedTime(30);
    setTags([]);
  };

  const handleToggleTaskStatus = (id: string) => {
    const updated: Task[] = tasks.map(task => {
      if (task.id === id) {
        return {
          ...task,
          status: task.status === 'pending' ? 'completed' : 'pending'
        };
      }
      return task;
    });
    onTasksChange(updated);
  };

  const handleDeleteTask = (id: string) => {
    onTasksChange(tasks.filter(task => task.id !== id));
    // Also clean up any associated AI analysis
    if (aiAnalysis[id]) {
      const copy = { ...aiAnalysis };
      delete copy[id];
      setAiAnalysis(copy);
    }
  };

  const handleAiPrioritize = async () => {
    const pendingTasks = tasks.filter(t => t.status === 'pending');
    if (pendingTasks.length === 0) {
      setErrorAi('Please create at least one pending task to calculate AI scores.');
      return;
    }

    setLoadingAi(true);
    setErrorAi(null);

    try {
      const response = await fetch('/api/prioritize-tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tasks: pendingTasks }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to analyze tasks');
      }

      const rawPriorities = await response.json();
      
      const newAnalysis: Record<string, { score: number; reasoning: string }> = {};
      rawPriorities.forEach((item: { taskId: string; priorityScore: number; reasoning: string }) => {
        newAnalysis[item.taskId] = {
          score: item.priorityScore,
          reasoning: item.reasoning
        };
      });

      setAiAnalysis(newAnalysis);
    } catch (err: any) {
      console.error(err);
      setErrorAi(err.message || 'Error connecting to AI. Check your GEMINI_API_KEY.');
    } finally {
      setLoadingAi(false);
    }
  };

  // Sort tasks: Urgent (AI score) first, then high priority, then by due date
  const pendingTasksSorted = [...tasks.filter(t => t.status === 'pending')].sort((a, b) => {
    const scoreA = aiAnalysis[a.id]?.score ?? 0;
    const scoreB = aiAnalysis[b.id]?.score ?? 0;
    
    if (scoreA !== scoreB) return scoreB - scoreA; // highest AI score first

    // Fallback to priority level
    const priorityWeight = { high: 3, medium: 2, low: 1 };
    if (priorityWeight[a.priority] !== priorityWeight[b.priority]) {
      return priorityWeight[b.priority] - priorityWeight[a.priority];
    }

    // Fallback to due date
    return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
  });

  const completedTasks = tasks.filter(t => t.status === 'completed');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="tasks-planner-view">
      {/* Task Creation Form Panel */}
      <div className="lg:col-span-1 bg-white p-6 rounded-2xl border border-slate-100/80 shadow-xs h-fit space-y-5">
        <h3 className="text-base font-bold text-slate-900 flex items-center gap-2 font-display">
          <Plus className="w-5 h-5 text-indigo-600" />
          Create Study Task
        </h3>

        <form onSubmit={handleAddTask} className="space-y-4">
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 font-mono">Task Title *</label>
            <input
              type="text"
              required
              placeholder="e.g. Finish Algorithms Assignment 2"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200/80 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600/10 focus:border-indigo-600 transition shadow-2xs"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 font-mono">Description (Optional)</label>
            <textarea
              placeholder="e.g. Write dynamic programming proofs and run big-O benchmarks."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200/80 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600/10 focus:border-indigo-600 transition resize-none shadow-2xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 font-mono">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200/80 text-xs text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600/10 focus:border-indigo-600 transition cursor-pointer"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 font-mono">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as any)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200/80 text-xs text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600/10 focus:border-indigo-600 transition cursor-pointer"
              >
                <option value="low">🟢 Low</option>
                <option value="medium">🟡 Medium</option>
                <option value="high">🔴 High</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 font-mono">Due Date *</label>
              <input
                type="date"
                required
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200/80 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-600/10 focus:border-indigo-600 transition"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 font-mono">Est. Time (Mins)</label>
              <input
                type="number"
                min={5}
                max={480}
                value={estimatedTime}
                onChange={(e) => setEstimatedTime(parseInt(e.target.value) || 30)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200/80 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-600/10 focus:border-indigo-600 transition"
              />
            </div>
          </div>

          {/* Tags */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 font-mono">Tags (Enter to add)</label>
            <div className="flex space-x-2">
              <input
                type="text"
                placeholder="e.g. Exam"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddTag();
                  }
                }}
                className="flex-1 px-4 py-2 rounded-xl border border-slate-200/80 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600/10 focus:border-indigo-600 transition shadow-2xs"
              />
              <button
                type="button"
                onClick={handleAddTag}
                className="bg-slate-100 hover:bg-slate-200 text-slate-800 px-4 py-2 rounded-xl text-xs font-bold transition"
              >
                Add
              </button>
            </div>

            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2.5">
                {tags.map((tag, idx) => (
                  <span key={idx} className="inline-flex items-center space-x-1 px-2.5 py-1 bg-slate-50 border border-slate-200 text-slate-600 rounded-full text-[10px] font-semibold">
                    <span>{tag}</span>
                    <button type="button" onClick={() => handleRemoveTag(idx)} className="hover:text-rose-600 font-bold ml-1">×</button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <button
            type="submit"
            className="w-full py-3.5 bg-slate-900 hover:bg-indigo-600 text-white rounded-xl font-bold text-xs uppercase tracking-wider transition-all shadow-md active:scale-98"
          >
            Create Task
          </button>
        </form>
      </div>

      {/* Task List Panel */}
      <div className="lg:col-span-2 space-y-4">
        {/* Proactive Prioritization Trigger */}
        <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white p-5 rounded-2xl border border-indigo-950/40 flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center space-x-3.5">
            <div className="p-2.5 bg-indigo-500/15 text-indigo-300 rounded-xl border border-indigo-400/15">
              <Zap className="w-5 h-5 text-indigo-400 animate-pulse" />
            </div>
            <div>
              <h4 className="font-bold text-sm font-display">Need a smart study roadmap?</h4>
              <p className="text-xs text-slate-300 leading-relaxed">Let Gemini analyze pending tasks and rank them by deadline urgency risk.</p>
            </div>
          </div>

          <button
            onClick={handleAiPrioritize}
            disabled={loadingAi || tasks.filter(t => t.status === 'pending').length === 0}
            className="w-full md:w-auto flex items-center justify-center space-x-2 bg-white hover:bg-slate-100 disabled:bg-slate-800 text-slate-950 disabled:text-slate-500 px-5 py-3 rounded-xl font-bold text-xs tracking-wider uppercase transition-all shadow-xs active:scale-98 shrink-0"
          >
            {loadingAi ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Analyzing...</span>
              </>
            ) : (
              <>
                <Zap className="w-4 h-4 text-indigo-600" />
                <span>Smart AI Sort</span>
              </>
            )}
          </button>
        </div>

        {errorAi && (
          <div className="p-3.5 bg-rose-50 border border-rose-100 rounded-xl text-xs text-rose-600">
            {errorAi}
          </div>
        )}

        {/* Task lists */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 font-mono">
              <ListTodo className="w-4 h-4 text-indigo-600" />
              Pending Tasks ({pendingTasksSorted.length})
            </h3>
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider font-mono bg-white border border-slate-200/60 px-3 py-1 rounded-full">
              {aiAnalysis && Object.keys(aiAnalysis).length > 0 ? '🤖 Sorted by AI Urgency' : '📅 Default Sort'}
            </span>
          </div>

          {pendingTasksSorted.length === 0 ? (
            <div className="bg-white/50 border border-dashed border-slate-200 text-center py-12 rounded-2xl text-xs text-slate-400">
              No pending tasks! Click "Create Study Task" to construct your study board.
            </div>
          ) : (
            <div className="space-y-3">
              {pendingTasksSorted.map((task) => {
                const isUrgent = priority === 'high';
                const aiInfo = aiAnalysis[task.id];

                return (
                  <div
                    key={task.id}
                    className={`bg-white p-5 rounded-2xl border transition shadow-xs hover:shadow-md hover:border-indigo-100/80 flex flex-col md:flex-row gap-4 items-start ${
                      aiInfo && aiInfo.score > 75 ? 'border-l-4 border-l-rose-500' : 'border-slate-100/80'
                    }`}
                  >
                    {/* Status Checkbox */}
                    <button
                      onClick={() => handleToggleTaskStatus(task.id)}
                      className="mt-1 text-slate-300 hover:text-indigo-600 transition shrink-0"
                    >
                      <div className="w-5.5 h-5.5 rounded-lg border-2 border-slate-200 hover:border-indigo-500 flex items-center justify-center transition cursor-pointer">
                        <CheckCircle2 className="w-4 h-4 opacity-0 hover:opacity-100 transition text-indigo-600" />
                      </div>
                    </button>

                    {/* Task Details */}
                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-0.5 bg-indigo-50 text-indigo-700 font-bold rounded-full text-[9px] uppercase tracking-wider border border-indigo-100/50">
                          {task.category}
                        </span>
                        <span className={`px-2.5 py-0.5 font-bold rounded-full text-[9px] uppercase tracking-wider border ${
                          task.priority === 'high' ? 'bg-rose-50 text-rose-700 border-rose-100' :
                          task.priority === 'medium' ? 'bg-amber-50 text-amber-700 border-amber-100' :
                          'bg-emerald-50 text-emerald-700 border-emerald-100'
                        }`}>
                          {task.priority} Priority
                        </span>

                        {aiInfo && (
                          <span className={`px-2.5 py-0.5 font-bold rounded-full text-[9px] uppercase tracking-wider border flex items-center space-x-1 ${
                            aiInfo.score > 75 ? 'bg-rose-950 text-rose-200 border-rose-800' :
                            aiInfo.score > 40 ? 'bg-amber-950 text-amber-200 border-amber-800' :
                            'bg-slate-950 text-slate-300 border-slate-800'
                          }`}>
                            <Zap className="w-3 h-3 text-amber-400" />
                            <span>Urgency: {aiInfo.score}%</span>
                          </span>
                        )}
                      </div>

                      <div>
                        <h4 className="font-bold text-slate-900 text-sm leading-snug font-display">{task.title}</h4>
                        {task.description && (
                          <p className="text-slate-500 text-xs mt-1 leading-relaxed">{task.description}</p>
                        )}
                      </div>

                      {/* AI Coaching Tips */}
                      {aiInfo && (
                        <div className="bg-gradient-to-r from-indigo-50/50 to-violet-50/30 border border-indigo-100/50 p-3 rounded-xl text-xs text-indigo-900 mt-2">
                          <p className="font-semibold flex items-center gap-1 text-indigo-950">
                            <Zap className="w-3.5 h-3.5 text-amber-500" />
                            AI Coaching Recommendation:
                          </p>
                          <p className="mt-0.5 text-slate-700 leading-relaxed italic">{aiInfo.reasoning}</p>
                        </div>
                      )}

                      {/* Footer Details */}
                      <div className="flex flex-wrap items-center gap-3.5 pt-1 text-[10px] text-slate-400 font-bold uppercase tracking-wider font-mono">
                        <span className="flex items-center space-x-1">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          <span>Due: {new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                        </span>
                        <span>•</span>
                        <span>Est: {task.estimatedTime}m</span>

                        {task.tags.length > 1 && (
                          <>
                            <span>•</span>
                            <span className="flex items-center space-x-1">
                               <Tag className="w-3.5 h-3.5 text-slate-300" />
                               <span>{task.tags.filter(t => t !== task.category).join(', ')}</span>
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Delete Trigger */}
                    <button
                      onClick={() => handleDeleteTask(task.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 transition shrink-0 hover:bg-rose-50 rounded-xl"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Completed tasks list */}
        {completedTasks.length > 0 && (
          <div className="space-y-3 pt-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">
              Completed ({completedTasks.length})
            </h3>

            <div className="space-y-2 opacity-75">
              {completedTasks.map((task) => (
                <div
                  key={task.id}
                  className="bg-white/60 p-4 rounded-xl border border-slate-200/50 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center space-x-3.5 min-w-0">
                    <button
                      onClick={() => handleToggleTaskStatus(task.id)}
                      className="text-indigo-600 shrink-0"
                    >
                      <div className="w-5.5 h-5.5 rounded-lg bg-indigo-50 border-2 border-indigo-500 flex items-center justify-center cursor-pointer">
                        <CheckCircle2 className="w-4 h-4 text-indigo-600" />
                      </div>
                    </button>

                    <div className="min-w-0">
                      <h4 className="font-semibold text-slate-500 text-xs line-through leading-snug">{task.title}</h4>
                      <p className="text-[10px] text-slate-400">Category: {task.category} • {task.estimatedTime}m</p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleDeleteTask(task.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-100/50 rounded-lg shrink-0 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
