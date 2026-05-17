export interface NoteFolder {
  id: string;
  name: string;
  children: NoteFolder[];
  notes: UserNote[];
  createdAt: string;
}

export interface UserNote {
  id: string;
  title: string;
  content: string;
  noteType: 'text' | 'voice';
  audioUrl?: string;
  shareCode?: string;
  isShared: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SmartPracticeQuestion {
  question: string;
  options: string[];
  answer: string;
  solution: string;
}

export interface SmartPracticeResult {
  originalQuestion: string;
  originalAnswer?: string;
  originalSolution?: string;
  topic: string;
  similarQuestions: SmartPracticeQuestion[];
}
