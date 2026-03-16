"use client";

import Link from "next/link";
import type { Lecture } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  FileText,
  Image,
  Film,
  Music,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { motion } from "framer-motion";

const FILE_ICONS: Record<string, React.ElementType> = {
  pdf: FileText,
  jpg: Image,
  png: Image,
  mp4: Film,
  mp3: Music,
};

const STATUS_BADGE: Record<
  Lecture["status"],
  { label: string; variant: "default" | "secondary" | "success" | "destructive" }
> = {
  uploading: { label: "Uploading", variant: "secondary" },
  processing: { label: "Processing…", variant: "default" },
  ready: { label: "Ready", variant: "success" },
  error: { label: "Error", variant: "destructive" },
};

const DEFAULT_BADGE = { label: "Ready", variant: "success" as const };

function formatDate(value: string | number | undefined): string {
  if (value == null || value === "") return "—";
  const d = new Date(typeof value === "number" ? value : value);
  return Number.isNaN(d.getTime()) ? "—" : d.toLocaleDateString();
}

export default function LectureCard({ lecture }: { lecture: Lecture }) {
  const Icon = FILE_ICONS[lecture.fileType ?? "pdf"] ?? FileText;
  const badge = STATUS_BADGE[lecture.status] ?? DEFAULT_BADGE;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      <Link href={`/lectures/${lecture.id}`}>
        <Card className="group cursor-pointer transition-colors hover:border-primary/40 hover:bg-card/90">
          <CardContent className="flex items-start gap-4 p-5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              {lecture.status === "processing" ? (
                <Loader2 className="h-6 w-6 animate-spin" />
              ) : lecture.status === "error" ? (
                <AlertCircle className="h-6 w-6 text-destructive" />
              ) : (
                <Icon className="h-6 w-6" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold truncate group-hover:text-primary transition-colors">
                {lecture.title}
              </h3>
              <p className="text-xs text-muted-foreground mt-1">
                {formatDate(
                lecture.createdAt ??
                (lecture as { uploadTimestamp?: string }).uploadTimestamp
              )}
              </p>
            </div>
            <Badge variant={badge?.variant ?? "secondary"}>{badge?.label ?? "—"}</Badge>
          </CardContent>
        </Card>
      </Link>
    </motion.div>
  );
}
