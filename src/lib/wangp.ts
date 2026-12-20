/** WanGP API configuration — change WANGP_BASE_URL if your server runs on a different port */
export const WANGP_BASE_URL = process.env.NEXT_PUBLIC_WANGP_URL || "http://localhost:7860";
export const WANGP_GRADIO_API = `${WANGP_BASE_URL}/gradio_api`;

/** Check if WanGP backend is running */
export async function checkWanGPStatus(): Promise<{ online: boolean; version?: string }> {
  try {
    const res = await fetch(`${WANGP_BASE_URL}/info`, {
      signal: AbortSignal.timeout(3000),
      next: { revalidate: 0 },
    });
    if (res.ok) {
      const data = await res.json().catch(() => ({}));
      return { online: true, version: data.version };
    }
    return { online: false };
  } catch {
    return { online: false };
  }
}

/** Get Gradio queue status (running jobs) */
export async function getQueueStatus() {
  try {
    const res = await fetch(`${WANGP_BASE_URL}/queue/status`, {
      next: { revalidate: 0 },
      signal: AbortSignal.timeout(5000),
    });
    if (res.ok) return await res.json();
  } catch {}
  return null;
}

/** Get output directory file list */
export async function getOutputFiles(outputDir: string): Promise<string[]> {
  try {
    const res = await fetch(`/api/files?dir=${encodeURIComponent(outputDir)}`);
    if (res.ok) return await res.json();
  } catch {}
  return [];
}
