"use client";

import { use, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/AuthContext";
import { getLecture, deleteLecture } from "@/lib/api";
import type { Lecture } from "@/types";
import { toast } from "sonner";

import TopNav from "@/components/layout/TopNav";
import SummaryCard from "@/components/lecture/SummaryCard";
import QuizCard from "@/components/lecture/QuizCard";
import ChatInterface from "@/components/lecture/ChatInterface";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Loader2,
  ArrowLeft,
  Trash2,
  BookOpen,
  HelpCircle,
  MessageSquare,
} from "lucide-react";

export default function LectureDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { user } = useAuth();
  const [lecture, setLecture] = useState<Lecture | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async (silent = false) => {
    try {
      const data = await getLecture(id);
      setLecture(data);
    } catch {
      if (!silent) toast.error("Failed to load lecture");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (lecture?.status !== "processing") return;
    const interval = setInterval(() => load(true), 5000);
    return () => clearInterval(interval);
  }, [lecture?.status, load]);

  async function handleDelete() {
    if (!confirm("Delete this lecture? This cannot be undone.")) return;
    try {
      await deleteLecture(id);
      toast.success("Lecture deleted");
      router.push("/dashboard");
    } catch {
      toast.error("Failed to delete lecture");
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <TopNav />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  if (!lecture) {
    return (
      <div className="min-h-screen flex flex-col">
        <TopNav />
        <div className="flex-1 flex items-center justify-center">
          <p className="text-muted-foreground">Lecture not found.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <TopNav />

      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 py-6 flex-1 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => router.push("/dashboard")}
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <h1 className="text-xl font-bold font-[family-name:var(--font-space-grotesk)] truncate">
              {lecture.title}
            </h1>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="text-destructive hover:text-destructive"
            onClick={handleDelete}
          >
            <Trash2 className="h-4 w-4 mr-1" />
            Delete
          </Button>
        </div>

        {lecture.status === "processing" ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center gap-4">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <div>
              <h2 className="text-lg font-semibold">Processing with Nova AI…</h2>
              <p className="text-sm text-muted-foreground mt-1">
                This usually takes 30–60 seconds.
              </p>
            </div>
            <Button variant="outline" onClick={() => load()}>
              Refresh
            </Button>
          </div>
        ) : (
          <Tabs defaultValue="chat" className="flex-1 flex flex-col">
            <TabsList className="w-fit">
              <TabsTrigger value="summary" className="gap-1.5">
                <BookOpen className="h-3.5 w-3.5" />
                Summary
              </TabsTrigger>
              <TabsTrigger value="quiz" className="gap-1.5">
                <HelpCircle className="h-3.5 w-3.5" />
                Quiz
              </TabsTrigger>
              <TabsTrigger value="chat" className="gap-1.5">
                <MessageSquare className="h-3.5 w-3.5" />
                Chat
              </TabsTrigger>
            </TabsList>

            <TabsContent value="summary" className="mt-4 space-y-4">
              {lecture.summary ? (
                <SummaryCard
                  summary={lecture.summary}
                  keyConcepts={lecture.keyConcepts}
                />
              ) : (
                <p className="text-sm text-muted-foreground py-8 text-center">
                  No summary available yet.
                </p>
              )}
            </TabsContent>

            <TabsContent value="quiz" className="mt-4">
              {lecture.quiz && lecture.quiz.length > 0 ? (
                <QuizCard questions={lecture.quiz} />
              ) : (
                <p className="text-sm text-muted-foreground py-8 text-center">
                  No quiz available yet.
                </p>
              )}
            </TabsContent>

            <TabsContent value="chat" className="mt-4 flex-1 min-h-0">
              <div className="h-[calc(100vh-280px)]">
                <ChatInterface lectureId={id} />
              </div>
            </TabsContent>
          </Tabs>
        )}
      </div>
    </div>
  );
}
