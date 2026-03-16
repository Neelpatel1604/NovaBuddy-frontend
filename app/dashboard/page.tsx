"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth/AuthContext";
import { getLectures } from "@/lib/api";
import type { Lecture } from "@/types";
import LectureCard from "@/components/lecture/LectureCard";
import UploadButton from "@/components/lecture/UploadButton";
import { Loader2, BookOpen } from "lucide-react";

export default function DashboardPage() {
  const { user } = useAuth();
  const [lectures, setLectures] = useState<Lecture[]>([]);
  const [loading, setLoading] = useState(true);
  const userId = user?.userId;

  useEffect(() => {
    getLectures()
      .then((data) => setLectures(Array.isArray(data) ? data : []))
      .catch(async () => {
        if (!userId) return;
        try {
          const res = await fetch(`/api/documents?userId=${encodeURIComponent(userId)}`);
          const data = await res.json();
          setLectures(Array.isArray(data) ? data : data?.lectures ?? []);
        } catch {
          setLectures([]);
        }
      })
      .finally(() => setLoading(false));
  }, [userId]);

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold font-[family-name:var(--font-space-grotesk)]">
            My Lectures
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Upload a lecture and let Nova do the heavy lifting.
          </p>
        </div>
        <UploadButton />
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : lectures.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <BookOpen className="h-16 w-16 text-muted-foreground/30 mb-4" />
          <h2 className="text-lg font-semibold mb-1">No lectures yet</h2>
          <p className="text-sm text-muted-foreground max-w-sm">
            Upload your first PDF, image, video, or audio file and NovaBuddy
            will generate a summary, quiz, and be ready to chat.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {lectures.filter(Boolean).map((lecture, i) => (
            <LectureCard
              key={lecture!.id ?? (lecture as { lectureId?: string }).lectureId ?? i}
              lecture={lecture!}
            />
          ))}
        </div>
      )}
    </div>
  );
}
