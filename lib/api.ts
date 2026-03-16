import axios from "axios";
import { getAccessToken } from "./auth";
import type {
  Lecture,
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

// ── Lectures ────────────────────────────────────────────────
export async function getLectures(): Promise<Lecture[]> {
  const { data } = await client.get("/lectures");
  return data;
}

export async function getLecture(id: string): Promise<Lecture> {
  const { data } = await client.get(`/lectures/${id}`);
  return data;
}

export async function deleteLecture(id: string): Promise<void> {
  await client.delete(`/lectures/${id}`);
}

// ── Upload ──────────────────────────────────────────────────
export async function getPresignedUploadUrl(
  fileName: string,
  fileType: string
): Promise<UploadPresignedResponse> {
  const { data } = await client.post("/upload/presigned", {
    fileName,
    fileType,
  });
  return data;
}

export async function uploadFileToS3(
  presignedUrl: string,
  file: File,
  onProgress?: (pct: number) => void
): Promise<void> {
  await axios.put(presignedUrl, file, {
    headers: { "Content-Type": file.type },
    onUploadProgress: (e) => {
      if (onProgress && e.total) {
        onProgress(Math.round((e.loaded / e.total) * 100));
      }
    },
  });
}

// ── Chat ────────────────────────────────────────────────────
export async function getChatHistory(
  lectureId: string
): Promise<ChatMessage[]> {
  const { data } = await client.get(`/lectures/${lectureId}/chat`);
  return data;
}

export async function sendChatMessage(
  lectureId: string,
  message: string
): Promise<ChatMessage> {
  const { data } = await client.post(`/lectures/${lectureId}/chat`, {
    message,
  });
  return data;
}

// ── Generic (keep for custom calls) ─────────────────────────
export const api = client;
