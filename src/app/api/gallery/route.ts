import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const WANGP_ROOT = process.env.WANGP_ROOT || "D:\\AI_Video_Generator\\Wan2GP";
const DEFAULT_OUTPUT_DIR = path.join(WANGP_ROOT, "outputs");

const VIDEO_EXTS = new Set([".mp4", ".webm", ".mov", ".mkv", ".avi"]);
const IMAGE_EXTS = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif"]);
const AUDIO_EXTS = new Set([".wav", ".mp3", ".aac", ".m4a", ".flac", ".ogg"]);

function getMediaType(ext: string): "video" | "image" | "audio" | "other" {
  if (VIDEO_EXTS.has(ext)) return "video";
  if (IMAGE_EXTS.has(ext)) return "image";
  if (AUDIO_EXTS.has(ext)) return "audio";
  return "other";
}

function readMetaJson(filePath: string): Record<string, unknown> {
  try {
    const metaPath = filePath.replace(/\.[^/.]+$/, ".json");
    if (fs.existsSync(metaPath)) {
      return JSON.parse(fs.readFileSync(metaPath, "utf-8"));
    }
  } catch {}
  return {};
}

/** GET /api/gallery — lists generated files from WanGP output directory */
export async function GET(req: NextRequest) {
  try {
    const dirParam = req.nextUrl.searchParams.get("dir") || DEFAULT_OUTPUT_DIR;
    const typeParam = req.nextUrl.searchParams.get("type"); // video|image|audio|all
    const limit = parseInt(req.nextUrl.searchParams.get("limit") || "100");

    if (!fs.existsSync(dirParam)) {
      return NextResponse.json({
        files: [],
        total: 0,
        dir: dirParam,
        error: `Output directory not found: ${dirParam}. WanGP generates files here when you run it.`,
      });
    }

    const allFiles: {
      name: string;
      path: string;
      type: "video" | "image" | "audio" | "other";
      size: number;
      created: string;
      modified: string;
      meta: Record<string, unknown>;
      url: string;
    }[] = [];

    // Walk the output directory (non-recursive for speed)
    function walkDir(dir: string, depth = 0) {
      if (depth > 2) return;
      let entries: fs.Dirent[];
      try {
        entries = fs.readdirSync(dir, { withFileTypes: true });
      } catch {
        return;
      }
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          walkDir(fullPath, depth + 1);
        } else if (entry.isFile()) {
          const ext = path.extname(entry.name).toLowerCase();
          const mediaType = getMediaType(ext);
          if (mediaType === "other") continue;
          if (typeParam && typeParam !== "all" && mediaType !== typeParam) continue;

          const stats = fs.statSync(fullPath);
          const meta = readMetaJson(fullPath);

          allFiles.push({
            name: entry.name,
            path: fullPath,
            type: mediaType,
            size: stats.size,
            created: stats.birthtime.toISOString(),
            modified: stats.mtime.toISOString(),
            meta,
            url: `/api/media?path=${encodeURIComponent(fullPath)}`,
          });
        }
      }
    }

    walkDir(dirParam);

    // Sort newest first
    allFiles.sort((a, b) => new Date(b.modified).getTime() - new Date(a.modified).getTime());

    const limited = allFiles.slice(0, limit);

    return NextResponse.json({
      files: limited,
      total: allFiles.length,
      dir: dirParam,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ files: [], total: 0, error: message }, { status: 500 });
  }
}
