import axios from "axios";
import { getAccessToken } from "./auth";
import type {
  Lecture,
  QuizQuestion,
  UploadPresignedResponse,
  ChatMessage,
} from "@/types";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL!;

const client = axios.create({ baseURL: API_BASE });

client.interceptors.request.use(async (config) => {
  const token = await getAccessToken().catch(() => null);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const API_V1 = "/api/v1";

// Backend list item: { lectureId, title, contentType, uploadTimestamp, hasSummary }
function normalizeLectureListItem(raw: Record<string, unknown>): Lecture {
  const lectureId = String(raw.lectureId ?? raw.id ?? "");
  const title = String(raw.title ?? "Untitled");
  const ct = String(raw.contentType ?? raw.fileType ?? "pdf").toLowerCase();
  const fileType = ct.includes("pdf") ? "pdf" : ct.includes("png") || ct.includes("image") ? "png" : ct.includes("jpg") || ct.includes("jpeg") ? "jpg" : ct.includes("mp4") ? "mp4" : ct.includes("mp3") ? "mp3" : "pdf";
  const ts = raw.uploadTimestamp ?? raw.createdAt ?? raw.created_at;
  const status = raw.hasSummary ? "ready" : "processing";
  return {
    id: lectureId,
    lectureId,
    title,
    fileName: title,
    fileType: ["pdf","jpg","png","mp4","mp3"].includes(fileType) ? fileType as Lecture["fileType"] : "pdf",
    status,
    createdAt: ts ? String(ts) : new Date().toISOString(),
    updatedAt: ts ? String(ts) : new Date().toISOString(),
  };
}

// Backend quiz: { type: "mcq"|"short_answer", question, options?, answer, explanation }
// MCQ answer is "A","B","C","D" or full option text; options are "A) ...", "B) ..."
function normalizeQuizItem(raw: unknown, i: number): QuizQuestion {
  const r = raw as Record<string, unknown>;
  const question = String(r.question ?? "");
  const explanation = String(r.explanation ?? "");
  const type = String(r.type ?? "mcq");
  let options: string[] = Array.isArray(r.options) ? r.options.map(String) : [];
  let correctIndex = 0;
  const answer = r.answer != null ? String(r.answer).trim() : "";

  if (type === "short_answer") {
    options = answer ? [answer] : [""];
  } else {
    if (options.length === 0 && answer) options = [answer];
    const idx = options.findIndex((o) => o === answer || o.trim() === answer);
    if (idx >= 0) {
      correctIndex = idx;
    } else {
      const letter = answer.toUpperCase().slice(0, 1);
      const letterIdx = options.findIndex((o) =>
        o.trim().toUpperCase().startsWith(letter + ")")
      );
      correctIndex = letterIdx >= 0 ? letterIdx : 0;
    }
  }

  return {
    id: String(r.id ?? `q-${i}`),
    question,
    options,
    correctIndex,
    explanation,
    type: type as "mcq" | "short_answer",
  };
}

// Backend detail: { lectureId, title, contentType, uploadTimestamp, s3Key, summary, quizJson, keyConcepts, processedText }
// Note: detail may omit hasSummary — derive status from summary
function normalizeLectureDetail(raw: Record<string, unknown>, id: string): Lecture {
  const item = normalizeLectureListItem(raw);
  const summary = raw.summary != null ? String(raw.summary) : undefined;
  const keyConceptsRaw = raw.keyConcepts;
  const keyConcepts = Array.isArray(keyConceptsRaw)
    ? keyConceptsRaw.map(String)
    : typeof keyConceptsRaw === "string"
    ? keyConceptsRaw.split("\n").filter(Boolean)
    : undefined;
  let quiz: Lecture["quiz"];
  try {
    const qj = raw.quizJson;
    let parsed: unknown[];
    if (typeof qj === "string") {
      parsed = JSON.parse(qj);
    } else if (Array.isArray(raw.quiz)) {
      parsed = raw.quiz;
    } else {
      parsed = [];
    }
    quiz = Array.isArray(parsed)
      ? parsed.map((rawItem, i) => normalizeQuizItem(rawItem, i))
      : undefined;
  } catch {}
  return {
    ...item,
    id: id || item.id,
    status: summary ? "ready" : item.status,
    summary,
    keyConcepts,
    quiz,
  };
}

// ── Lectures ────────────────────────────────────────────────
// Backend: [{ lectureId, title, contentType, uploadTimestamp, hasSummary }]
export async function getLectures(): Promise<Lecture[]> {
  const { data } = await client.get(`${API_V1}/lectures`);
  return (Array.isArray(data) ? data : []).map(normalizeLectureListItem);
}

// Backend: { lectureId, title, contentType, uploadTimestamp, s3Key, summary, quizJson, keyConcepts, processedText }
export async function getLecture(id: string): Promise<Lecture> {
  const { data } = await client.get(`${API_V1}/lectures/${id}`);
  return normalizeLectureDetail(data, id);
}

export async function deleteLecture(id: string): Promise<void> {
  await client.delete(`${API_V1}/lectures/${id}`);
}

export async function startLectureProcess(
  lectureId: string,
  title?: string
): Promise<void> {
  await client.post(`${API_V1}/lectures/${lectureId}/process`, title ? { title } : {});
}

// ── Upload ──────────────────────────────────────────────────
export async function getPresignedUploadUrl(
  filename: string
): Promise<UploadPresignedResponse> {
  const { data } = await client.post(`${API_V1}/upload/presigned`, {
    filename,
  });
  return data;
}

const EXT_TO_MIME: Record<string, string> = {
  ".pdf": "application/pdf",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".mov": "video/quicktime",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".m4a": "audio/mp4",
  ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  ".ppt": "application/vnd.ms-powerpoint",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".doc": "application/msword",
  ".txt": "text/plain",
  ".md": "text/markdown",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
};

export function getContentType(filename: string): string {
  const ext = filename.toLowerCase().slice(filename.lastIndexOf(".")) || "";
  return EXT_TO_MIME[ext] ?? "application/octet-stream";
}

export async function uploadFileToS3(
  presignedUrl: string,
  file: File,
  filename: string,
  onProgress?: (pct: number) => void
): Promise<void> {
  const contentType = getContentType(filename);
  await axios.put(presignedUrl, file, {
    headers: { "Content-Type": contentType },
    onUploadProgress: (e) => {
      if (onProgress && e.total) {
        onProgress(Math.round((e.loaded / e.total) * 100));
      }
    },
  });
}

// ── Audio (text-to-speech) ───────────────────────────────────
// POST /lectures/{id}/video → { url, expiresIn, cached }
export async function getLectureAudioUrl(
  lectureId: string
): Promise<{ url: string; expiresIn: number; cached: boolean }> {
  const { data } = await client.post(`${API_V1}/lectures/${lectureId}/video`);
  return data;
}

// ── Chat ────────────────────────────────────────────────────
// Backend: POST { message, history? } → { reply }
export async function sendChatMessage(
  lectureId: string,
  message: string,
  history: { role: string; content: string }[] = []
): Promise<string> {
  const { data } = await client.post(`${API_V1}/lectures/${lectureId}/chat`, {
    message,
    history: history.slice(-10),
  });
  return typeof data?.reply === "string" ? data.reply : "";
}

// ── Generic (keep for custom calls) ─────────────────────────
export const api = client;
