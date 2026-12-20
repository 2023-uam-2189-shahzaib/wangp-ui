import { NextResponse } from "next/server";
import { WANGP_BASE_URL } from "@/lib/wangp";

/** GET /api/status — checks if WanGP backend is alive */
export async function GET() {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);

    // Try /info endpoint first (Gradio standard)
    let online = false;
    let version = "unknown";
    let queueSize = 0;

    try {
      const infoRes = await fetch(`${WANGP_BASE_URL}/info`, {
        signal: controller.signal,
        cache: "no-store",
      });
      if (infoRes.ok) {
        online = true;
        const data = await infoRes.json().catch(() => ({}));
        version = data.version || "12.x";
      }
    } catch {}

    // Also try queue status
    try {
      const qRes = await fetch(`${WANGP_BASE_URL}/queue/status`, {
        signal: controller.signal,
        cache: "no-store",
      });
      if (qRes.ok) {
        online = true;
        const q = await qRes.json().catch(() => ({}));
        queueSize = q.queue_size ?? 0;
      }
    } catch {}

    clearTimeout(timeout);

    return NextResponse.json({ online, version, queueSize, url: WANGP_BASE_URL });
  } catch {
    return NextResponse.json({ online: false, url: WANGP_BASE_URL });
  }
}
