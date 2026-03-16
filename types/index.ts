export interface Lecture {
  id: string;
  title: string;
  fileName: string;
  fileType: "pdf" | "jpg" | "png" | "mp4" | "mp3";
  status: "uploading" | "processing" | "ready" | "error";
  summary?: string;
  keyConcepts?: string[];
  quiz?: QuizQuestion[];
  createdAt: string;
  updatedAt: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  type?: "mcq" | "short_answer";
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}

export interface UploadPresignedResponse {
  url: string;
  lectureId: string;
}

export interface UserProfile {
  username: string;
  email: string;
}
