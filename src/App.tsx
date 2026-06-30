/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Sparkles, ListTodo, BookOpen, Clock, FileText, GraduationCap, ChevronRight, CheckCircle2, Heart } from 'lucide-react';
import { Task, FlashcardDeck, Note, PomodoroSession } from './types';
import AiAdvisor from './components/AiAdvisor';
import TaskPlanner from './components/TaskPlanner';
import FlashcardStudy from './components/FlashcardStudy';
import PomodoroTimer from './components/PomodoroTimer';
import Notepad from './components/Notepad';

// ------------------ Initial Mock Seed Data ------------------
const initialTasks: Task[] = [
  {
    id: 'task_seed_1',
    title: 'Review Midterm Calculus Proofs',
    description: 'Go through integration by parts, trigonometric substitutions, and infinite sequence bounds.',
    category: 'Exam Prep',
    dueDate: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0], // 2 days from now
    priority: 'high',
    status: 'pending',
    estimatedTime: 90,
    tags: ['Math', 'Calculus', 'Exam Prep']
  },
  {
    id: 'task_seed_2',
    title: 'Code Binary Search Tree & Benchmarks',
    description: 'Implement AVL insertion and check height balancing conditions in TypeScript.',
    category: 'Homework',
    dueDate: new Date(Date.now() + 86400000 * 4).toISOString().split('T')[0], // 4 days from now
    priority: 'medium',
    status: 'pending',
    estimatedTime: 120,
    tags: ['Computer Science', 'Algorithms', 'Homework']
  },
  {
    id: 'task_seed_3',
    title: 'Outline Chemistry Lab Report',
    description: 'Draft the intro and experimental methodology for acid-base titration titration curves.',
    category: 'Project',
    dueDate: new Date(Date.now() + 86400000 * 5).toISOString().split('T')[0], // 5 days from now
    priority: 'low',
    status: 'pending',
    estimatedTime: 60,
    tags: ['Chemistry', 'Project']
  }
];

const initialNotes: Note[] = [
  {
    id: 'note_seed_1',
    title: 'CS 101 Lecture: Big-O Complexity',
    content: `Big-O notation describes the worst-case performance or complexity of an algorithm.

1. O(1) - Constant Time:
Execution time remains constant regardless of input size. Example: accessing an array element by index.

2. O(log n) - Logarithmic Time:
The search space is divided in half at each step. Example: Binary Search on sorted items.

3. O(n) - Linear Time:
Performance grows proportionally with input size. Example: single loop checking every item.

4. O(n log n) - Quasilinear Time:
Efficient sorting algorithms. Example: Merge Sort and Quick Sort.

5. O(n^2) - Quadratic Time:
Time grows quadratically. Example: Nested loops, like Bubble Sort or Selection Sort.`,
    tags: ['Computer Science', 'Algorithms', 'InterviewPrep'],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'note_seed_2',
    title: 'Bio: Cellular Respiration Steps',
    content: `Cellular respiration converts glucose into energy (ATP). It consists of three primary steps:

1. Glycolysis:
Occurs in the cytoplasm. Splits glucose into pyruvate, yielding a net of 2 ATP and 2 NADH. Anaerobic (no oxygen required).

2. Krebs Cycle (Citric Acid Cycle):
Occurs in the mitochondrial matrix. Generates electron carriers (NADH, FADH2) and 2 ATP.

3. Electron Transport Chain (ETC):
Occurs in the inner mitochondrial membrane. The majority of ATP (approx. 32-34 ATP) is produced via oxidative phosphorylation using oxygen as the final electron acceptor.`,
    tags: ['Biology', 'LectureNotes'],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

const initialDecks: FlashcardDeck[] = [
  {
    id: 'deck_seed_1',
    name: 'Big-O Complexity analysis',
    description: 'Fundamental questions on time and space complexity bounds.',
    cards: [
      {
        id: 'card_s1',
        question: 'What is the time complexity of a simple lookup in a Hash Map?',
        answer: 'Average case is O(1) because hash values allow direct index access.'
      },
      {
        id: 'card_s2',
        question: 'Why is Binary Search O(log n)?',
        answer: 'Because the candidate search space is divided precisely in half during every loop iteration.'
      },
      {
        id: 'card_s3',
        question: 'What sorting algorithm has a worst-case of O(n log n)?',
        answer: 'Merge Sort guarantees O(n log n) because it always divides arrays equally and merges them in linear time.'
      }
    ],
    createdAt: new Date().toISOString()
  }
];

const initialSessions: PomodoroSession[] = [
  {
    id: 'sess_seed_1',
    type: 'focus',
    duration: 25,
    timestamp: new Date(Date.now() - 3600000 * 2).toISOString()
  },
  {
    id: 'sess_seed_2',
    type: 'short_break',
    duration: 5,
    timestamp: new Date(Date.now() - 3600000).toISOString()
  }
];

export default function App() {
  // Tabs: 'dashboard' | 'tasks' | 'flashcards' | 'pomodoro' | 'notepad'
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  // Unified State
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('study_tasks');
    return saved ? JSON.parse(saved) : initialTasks;
  });

  const [decks, setDecks] = useState<FlashcardDeck[]>(() => {
    const saved = localStorage.getItem('study_decks');
    return saved ? JSON.parse(saved) : initialDecks;
  });

  const [notes, setNotes] = useState<Note[]>(() => {
    const saved = localStorage.getItem('study_notes');
    return saved ? JSON.parse(saved) : initialNotes;
  });

  const [sessions, setSessions] = useState<PomodoroSession[]>(() => {
    const saved = localStorage.getItem('study_sessions');
    return saved ? JSON.parse(saved) : initialSessions;
  });

  // Targeted ID for switching tabs and focusing specific items (e.g., loading a deck)
  const [targetDeckId, setTargetDeckId] = useState<string | undefined>(undefined);

  // Sync state to LocalStorage
  useEffect(() => {
    localStorage.setItem('study_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('study_decks', JSON.stringify(decks));
  }, [decks]);

  useEffect(() => {
    localStorage.setItem('study_notes', JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    localStorage.setItem('study_sessions', JSON.stringify(sessions));
  }, [sessions]);

  // Deep Link Navigation helper from AI Recommendations
  const handleNavigate = (tab: string, targetId?: string) => {
    setActiveTab(tab);
    if (tab === 'flashcards' && targetId) {
      setTargetDeckId(targetId);
    } else {
      setTargetDeckId(undefined);
    }
  };

  // Convert Note to AI Flashcards action
  const handleConvertToFlashcards = (noteId: string) => {
    // Navigate to flashcard tab and set it up to auto-select this note if available
    setActiveTab('flashcards');
    setTargetDeckId(undefined); // Flashcard generator will let them select the note from options
  };

  const handleAddSession = (session: PomodoroSession) => {
    setSessions(prev => [...prev, session]);
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:16px_16px] bg-slate-50/70 flex flex-col font-sans text-slate-800" id="main-root-container">
      {/* Premium Glassmorphic Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100 shadow-xs px-6 py-3.5">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-gradient-to-tr from-indigo-600 to-violet-600 text-white rounded-2xl shadow-md shadow-indigo-500/20 flex items-center justify-center">
              <GraduationCap className="w-5.5 h-5.5" />
            </div>
            <div>
              <h1 className="text-lg font-black tracking-tight text-slate-900 font-display flex items-center gap-1.5">
                Companion<span className="text-indigo-600">.ai</span>
              </h1>
              <p className="text-[11px] text-slate-500 font-medium">Proactive study planning, Pomodoro flow, and AI-generated recalls</p>
            </div>
          </div>

          {/* Quick Status Badge */}
          <div className="flex items-center space-x-2">
            <span className="flex items-center space-x-1.5 px-3 py-1 bg-indigo-50/80 border border-indigo-100 rounded-full text-xs font-semibold text-indigo-700">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600 animate-pulse" />
              <span>AI Engine Active</span>
            </span>
          </div>
        </div>
      </header>

      {/* Main Content Arena with Grid Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 space-y-6">
        
        {/* Navigation Tabs Bar */}
        <div className="flex overflow-x-auto pb-2 gap-2 scrollbar-hide">
          <button
            onClick={() => handleNavigate('dashboard')}
            className={`flex items-center space-x-2 px-4.5 py-3 rounded-2xl text-xs font-bold transition shrink-0 uppercase tracking-wider ${
              activeTab === 'dashboard'
                ? 'bg-slate-900 text-white shadow-md shadow-slate-950/20 font-display'
                : 'bg-white hover:bg-slate-100 text-slate-600 border border-slate-200/50'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>AI Coach</span>
          </button>

          <button
            onClick={() => handleNavigate('tasks')}
            className={`flex items-center space-x-2 px-4.5 py-3 rounded-2xl text-xs font-bold transition shrink-0 uppercase tracking-wider ${
              activeTab === 'tasks'
                ? 'bg-slate-900 text-white shadow-md shadow-slate-950/20 font-display'
                : 'bg-white hover:bg-slate-100 text-slate-600 border border-slate-200/50'
            }`}
          >
            <ListTodo className="w-4 h-4" />
            <span>Planner</span>
          </button>

          <button
            onClick={() => handleNavigate('flashcards')}
            className={`flex items-center space-x-2 px-4.5 py-3 rounded-2xl text-xs font-bold transition shrink-0 uppercase tracking-wider ${
              activeTab === 'flashcards'
                ? 'bg-slate-900 text-white shadow-md shadow-slate-950/20 font-display'
                : 'bg-white hover:bg-slate-100 text-slate-600 border border-slate-200/50'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Flashcards</span>
          </button>

          <button
            onClick={() => handleNavigate('pomodoro')}
            className={`flex items-center space-x-2 px-4.5 py-3 rounded-2xl text-xs font-bold transition shrink-0 uppercase tracking-wider ${
              activeTab === 'pomodoro'
                ? 'bg-slate-900 text-white shadow-md shadow-slate-950/20 font-display'
                : 'bg-white hover:bg-slate-100 text-slate-600 border border-slate-200/50'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>Pomodoro</span>
          </button>

          <button
            onClick={() => handleNavigate('notepad')}
            className={`flex items-center space-x-2 px-4.5 py-3 rounded-2xl text-xs font-bold transition shrink-0 uppercase tracking-wider ${
              activeTab === 'notepad'
                ? 'bg-slate-900 text-white shadow-md shadow-slate-950/20 font-display'
                : 'bg-white hover:bg-slate-100 text-slate-600 border border-slate-200/50'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Notes</span>
          </button>
        </div>

        {/* Dynamic Route views */}
        <div className="min-h-[500px]">
          {activeTab === 'dashboard' && (
            <AiAdvisor
              tasks={tasks}
              decks={decks}
              notes={notes}
              sessions={sessions}
              onNavigate={handleNavigate}
            />
          )}

          {activeTab === 'tasks' && (
            <TaskPlanner
              tasks={tasks}
              onTasksChange={setTasks}
            />
          )}

          {activeTab === 'flashcards' && (
            <FlashcardStudy
              decks={decks}
              notes={notes}
              onDecksChange={setDecks}
              activeDeckId={targetDeckId}
            />
          )}

          {activeTab === 'pomodoro' && (
            <PomodoroTimer
              sessions={sessions}
              onAddSession={handleAddSession}
            />
          )}

          {activeTab === 'notepad' && (
            <Notepad
              notes={notes}
              onNotesChange={setNotes}
              onConvertToFlashcards={handleConvertToFlashcards}
            />
          )}
        </div>
      </main>

      {/* Modern Compact Footer */}
      <footer className="mt-auto py-6 border-t border-slate-200/60 bg-white text-center text-xs text-slate-400">
        <p className="flex items-center justify-center space-x-1">
          <span>AI Study Productivity Companion</span>
          <span>•</span>
          <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 inline-block" />
          <span>Empowering proactive habits</span>
        </p>
      </footer>
    </div>
  );
}
