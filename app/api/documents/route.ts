import { NextRequest, NextResponse } from "next/server";
import { S3Client, ListObjectsV2Command } from "@aws-sdk/client-s3";

const bucket = process.env.NEXT_PUBLIC_S3_BUCKET_NAME;
const region = process.env.NEXT_PUBLIC_AWS_REGION ?? "us-east-1";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const userId = searchParams.get("userId");

  if (!userId) {
    return NextResponse.json({ error: "userId required" }, { status: 400 });
  }
  if (
    !bucket ||
    !process.env.NEXT_PUBLIC_AWS_ACCESS_KEY_ID ||
    !process.env.NEXT_PUBLIC_AWS_SECRET_ACCESS_KEY
  ) {
    return NextResponse.json({ error: "AWS not configured" }, { status: 500 });
  }

  try {
    const client = new S3Client({
      region,
      credentials: {
        accessKeyId: process.env.NEXT_PUBLIC_AWS_ACCESS_KEY_ID!,
        secretAccessKey: process.env.NEXT_PUBLIC_AWS_SECRET_ACCESS_KEY!,
      },
    });

    const prefix = `${userId}/`;
    const { Contents } = await client.send(
      new ListObjectsV2Command({ Bucket: bucket, Prefix: prefix, MaxKeys: 200 })
    );

    const byLecture = new Map<
      string,
      { key: string; fileName: string; lastModified?: Date }[]
    >();
    for (const obj of Contents ?? []) {
      const key = obj.Key ?? "";
      if (!key) continue;
      const parts = key.split("/");
      if (parts.length < 3) continue;
      const lectureId = parts[1];
      const fileName = parts[parts.length - 1] ?? key;
      if (!byLecture.has(lectureId)) {
        byLecture.set(lectureId, []);
      }
      byLecture.get(lectureId)!.push({
        key,
        fileName,
        lastModified: obj.LastModified,
      });
    }

    const documents = Array.from(byLecture.entries()).map(([id, files]) => {
      const sorted = [...files].sort(
        (a, b) =>
          (a.lastModified?.getTime() ?? 0) - (b.lastModified?.getTime() ?? 0)
      );
      const oldest = sorted[0]?.lastModified ?? new Date();
      const newest = sorted[sorted.length - 1]?.lastModified ?? new Date();
      return {
        id,
        lectureId: id,
        title: files[0]?.fileName ?? id,
        fileName: files[0]?.fileName ?? "file",
        fileType: "pdf" as const,
        status: "ready" as const,
        createdAt: oldest.toISOString(),
        updatedAt: newest.toISOString(),
      };
    });

    return NextResponse.json(documents);
  } catch (err) {
    console.error("S3 list error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to list documents" },
      { status: 500 }
    );
  }
}
