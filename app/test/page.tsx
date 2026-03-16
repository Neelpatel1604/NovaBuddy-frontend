"use client";

import { useState } from "react";
import { getAccessToken } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Loader2, CheckCircle, Send, Trash2, FileUp, List, FileText } from "lucide-react";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL!;
const API_V1 = "/api/v1";

async function apiFetch(
  path: string,
  init: RequestInit = {}
): Promise<{ status: number; data: unknown; error?: string }> {
  try {
    const token = await getAccessToken().catch(() => null);
    const res = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(init.headers || {}),
      },
      body: init.body ?? undefined,
    });
    const text = await res.text();
    let data: unknown;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = text;
    }
    return {
      status: res.status,
      data,
      error: !res.ok ? `HTTP ${res.status}` : undefined,
    };
  } catch (err) {
    return {
      status: 0,
      data: null,
      error: err instanceof Error ? err.message : "Request failed",
    };
  }
}

export default function TestPage() {
  const [result, setResult] = useState<{ status: number; data: unknown; error?: string } | null>(null);
  const [loading, setLoading] = useState(false);

  // Inputs for parametrized calls
  const [lectureId, setLectureId] = useState("");
  const [filename, setFilename] = useState("test.pdf");
  const [chatMessage, setChatMessage] = useState("What are the main points?");
  const [processTitle, setProcessTitle] = useState("");

  async function run(
    label: string,
    fn: () => Promise<{ status: number; data: unknown; error?: string }>
  ) {
    setLoading(true);
    setResult(null);
    try {
      const r = await fn();
      setResult(r);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold font-[family-name:var(--font-space-grotesk)] mb-6">
        API Endpoint Tester
      </h1>

      <Tabs defaultValue="health" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="health">Health</TabsTrigger>
          <TabsTrigger value="upload">Upload</TabsTrigger>
          <TabsTrigger value="lectures">Lectures</TabsTrigger>
          <TabsTrigger value="chat">Chat</TabsTrigger>
        </TabsList>

        <TabsContent value="health" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-success" />
                GET {API_V1}/health
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Button
                onClick={() =>
                  run("Health", () =>
                    apiFetch(`${API_V1}/health`)
                  )
                }
                disabled={loading}
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Test"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="upload" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <FileUp className="h-4 w-4" />
                POST {API_V1}/upload/presigned
              </CardTitle>
              <p className="text-xs text-muted-foreground">Auth required. Body: {"{ filename }"}</p>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <Label htmlFor="filename">Filename</Label>
                <Input
                  id="filename"
                  value={filename}
                  onChange={(e) => setFilename(e.target.value)}
                  placeholder="lecture.pdf"
                />
              </div>
              <Button
                onClick={() =>
                  run("Presigned", () =>
                    apiFetch(`${API_V1}/upload/presigned`, {
                      method: "POST",
                      body: JSON.stringify({ filename }),
                    })
                  )
                }
                disabled={loading}
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Get Presigned URL"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="lectures" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <List className="h-4 w-4" />
                GET {API_V1}/lectures
              </CardTitle>
              <p className="text-xs text-muted-foreground">Auth required. List current user lectures.</p>
            </CardHeader>
            <CardContent>
              <Button
                onClick={() => run("List Lectures", () => apiFetch(`${API_V1}/lectures`))}
                disabled={loading}
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "List Lectures"}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <FileText className="h-4 w-4" />
                GET {API_V1}/lectures/{"{lectureId}"}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <Label htmlFor="get-lecture-id">Lecture ID</Label>
                <Input
                  id="get-lecture-id"
                  value={lectureId}
                  onChange={(e) => setLectureId(e.target.value)}
                  placeholder="uuid"
                />
              </div>
              <Button
                onClick={() =>
                  run("Get Lecture", () => apiFetch(`${API_V1}/lectures/${lectureId}`))
                }
                disabled={loading || !lectureId}
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Get Lecture"}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                POST {API_V1}/lectures/{"{lectureId}"}/process
              </CardTitle>
              <p className="text-xs text-muted-foreground">Optional body: {"{ title }"}</p>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <Label htmlFor="process-id">Lecture ID</Label>
                <Input
                  id="process-id"
                  value={lectureId}
                  onChange={(e) => setLectureId(e.target.value)}
                  placeholder="uuid"
                />
              </div>
              <div>
                <Label htmlFor="process-title">Title (optional)</Label>
                <Input
                  id="process-title"
                  value={processTitle}
                  onChange={(e) => setProcessTitle(e.target.value)}
                  placeholder="My Lecture"
                />
              </div>
              <Button
                onClick={() =>
                  run("Start Process", () =>
                    apiFetch(`${API_V1}/lectures/${lectureId}/process`, {
                      method: "POST",
                      body: JSON.stringify(processTitle ? { title: processTitle } : {}),
                    })
                  )
                }
                disabled={loading || !lectureId}
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Start Process"}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Trash2 className="h-4 w-4" />
                DELETE {API_V1}/lectures/{"{lectureId}"}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <Label htmlFor="delete-id">Lecture ID</Label>
                <Input
                  id="delete-id"
                  value={lectureId}
                  onChange={(e) => setLectureId(e.target.value)}
                  placeholder="uuid"
                />
              </div>
              <Button
                variant="destructive"
                onClick={() =>
                  run("Delete Lecture", () =>
                    apiFetch(`${API_V1}/lectures/${lectureId}`, { method: "DELETE" })
                  )
                }
                disabled={loading || !lectureId}
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Delete Lecture"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="chat" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Send className="h-4 w-4" />
                POST {API_V1}/lectures/{"{lectureId}"}/chat
              </CardTitle>
              <p className="text-xs text-muted-foreground">Body: {"{ message, history? }"}</p>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <Label htmlFor="chat-id">Lecture ID</Label>
                <Input
                  id="chat-id"
                  value={lectureId}
                  onChange={(e) => setLectureId(e.target.value)}
                  placeholder="uuid"
                />
              </div>
              <div>
                <Label htmlFor="chat-msg">Message</Label>
                <Input
                  id="chat-msg"
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  placeholder="What are the main points?"
                />
              </div>
              <Button
                onClick={() =>
                  run("Send Chat", () =>
                    apiFetch(`${API_V1}/lectures/${lectureId}/chat`, {
                      method: "POST",
                      body: JSON.stringify({ message: chatMessage }),
                    })
                  )
                }
                disabled={loading || !lectureId}
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Send Message"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {result && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="text-base">
              Raw Response
              {result.error && (
                <span className="text-destructive ml-2">({result.error})</span>
              )}
              <span className="text-muted-foreground font-normal ml-2">
                Status: {result.status}
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[300px] rounded-lg border border-border p-3 bg-muted/30">
              <pre className="text-xs font-mono whitespace-pre-wrap break-all">
                {JSON.stringify(result.data, null, 2)}
              </pre>
            </ScrollArea>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
