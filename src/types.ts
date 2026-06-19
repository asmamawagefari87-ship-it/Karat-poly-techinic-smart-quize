export type QuestionType = 'mcq' | 'boolean' | 'blank';

export interface Question {
  id: string;
  type: QuestionType;
  text: string;
  options: string[]; // ['True', 'False'] for boolean, empty for blank, 4 elements for mcq
  answer: string;    // Case-insensitive exact match string for blank
  explanation: string;
}

export interface QuizConfig {
  title: string;
  topic: string;
  category: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  questionCount: number;
}

export interface QuizSession {
  id: string; // Timestamp or unique token
  config: QuizConfig;
  questions: Question[];
  userAnswers: { [questionId: string]: string };
  timeSpentSeconds: number;
  timeRemainingPerQuestion: { [questionId: string]: number }; // Timer tracker
  currentQuestionIndex: number;
  isCompleted: boolean;
  dateCreated: string;
}

export interface QuizResult {
  totalQuestions: number;
  correctAnswers: number;
  wrongAnswers: number;
  scorePercentage: number;
  isPassed: boolean;
  timeTakenMessage: string;
  categoryAnalysis: { [category: string]: { total: number; correct: number } };
  difficultyAnalysis: { [diff: string]: { total: number; correct: number } };
}
