export interface QuestionOption {
  id: string;
  label: string;
  content: string;
}

export interface QuizQuestion {
  id: string;
  lesson: string;
  topic: string;
  content: string;
  correctAnswer: string;
  options: QuestionOption[];
}

export interface QuizData {
  questions: QuizQuestion[];
}

export type QuizState = {
  [questionIdx: number]: {
    selected: number | null;
    revealed: boolean;
  };
};

export interface QuizSubmissionResult {
  questionId: string;
  isCorrect: boolean;
}
