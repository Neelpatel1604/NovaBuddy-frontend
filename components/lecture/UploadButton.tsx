"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { getPresignedUploadUrl, uploadFileToS3, startLectureProcess } from "@/lib/api";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { Plus, Upload, Loader2 } from "lucide-react";

const ACCEPTED = ".pdf,.docx,.doc,.pptx,.ppt,.txt,.md";

export default function UploadButton() {
  const [open, setOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (f) setFile(f);
  }

  async function handleUpload() {
    if (!file) return;
    setUploading(true);
    setProgress(0);

    try {
      const { url, lectureId } = await getPresignedUploadUrl(file.name);
      await uploadFileToS3(url, file, file.name, setProgress);
      await startLectureProcess(lectureId, file.name);

      toast.success("Upload complete! Your lecture is now processing.");
      setOpen(false);
      setFile(null);
      router.refresh();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Upload failed. Try again."
      );
    } finally {
      setUploading(false);
    }
  }

  return (
    <>
      <Button
        size="lg"
        onClick={() => setOpen(true)}
        className="gap-2 shadow-lg shadow-primary/20"
      >
        <Plus className="h-5 w-5" />
        Upload New Lecture
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Upload a lecture</DialogTitle>
            <DialogDescription>
              PDF, Word (DOC/DOCX), PowerPoint (PPT/PPTX), or text — up to 100 MB.
            </DialogDescription>
          </DialogHeader>

          <div
            onClick={() => inputRef.current?.click()}
            className="flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-border p-10 cursor-pointer hover:border-primary/50 transition-colors"
          >
            <Upload className="h-10 w-10 text-muted-foreground" />
            {file ? (
              <p className="text-sm font-medium">{file.name}</p>
            ) : (
              <p className="text-sm text-muted-foreground">
                Click to choose a file
              </p>
            )}
            <input
              ref={inputRef}
              type="file"
              accept={ACCEPTED}
              onChange={handleFileChange}
              className="hidden"
            />
          </div>

          {uploading && (
            <div className="space-y-2">
              <Progress value={progress} />
              <p className="text-xs text-center text-muted-foreground">
                {progress}% uploaded
              </p>
            </div>
          )}

          <Button
            className="w-full"
            disabled={!file || uploading}
            onClick={handleUpload}
          >
            {uploading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Uploading…
              </>
            ) : (
              "Upload & Process"
            )}
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
