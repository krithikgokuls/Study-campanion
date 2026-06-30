export interface Task {
  id: string;
  title: string;
  description: string;
  category: string; // e.g. "Math", "Computer Science", "History"
  dueDate: string; // ISO date string
  priority: 'low' | 'medium' | 'high';
  status: 'pending' | 'completed';
  estimatedTime: number; // in minutes
  tags: string[];
}

export interface Flashcard {
  id: string;
  question: string;
  answer: string;
}

export interface FlashcardDeck {
  id: string;
  name: string;
  description: string;
  cards: Flashcard[];
  createdAt: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface PomodoroSession {
  id: string;
  type: 'focus' | 'short_break' | 'long_break';
  duration: number; // minutes completed
  timestamp: string; // ISO string
}

export interface StudyRecommendation {
  id: string;
  title: string;
  reason: string;
  priority: 'urgent' | 'high' | 'normal';
  suggestedAction: string;
  actionType: 'study' | 'review' | 'break' | 'organization';
  targetId?: string; // ID of the related task, note, or flashcard deck
}
