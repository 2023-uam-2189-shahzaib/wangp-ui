import { NextRequest, NextResponse } from "next/server";
import { WANGP_BASE_URL } from "@/lib/wangp";

/**
 * POST /api/generate
 * Body: { model_type, prompt, negative_prompt, steps, guidance, duration, resolution, seed, ... }
 * 
 * Submits a generation job to WanGP via Gradio API queue.
 * WanGP exposes every generation function through /gradio_api/queue/join
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      model_type = "wan_t2v_14B",
      prompt = "",
      negative_prompt = "",
      steps = 20,
      guidance = 7,
      duration = 5,
      resolution = "832x480",
      seed = -1,
      enhance_prompt = false,
    } = body;

    if (!prompt.trim()) {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
    }

    // WanGP Gradio queue API
    // Each generation function has a specific fn_index in the Gradio app
    // We use the /run/predict endpoint for direct API calls
    const payload = {
      data: [
        prompt,           // Main prompt
        negative_prompt,  // Negative prompt
        steps,            // Inference steps
        guidance,         // CFG scale
        seed,             // Seed (-1 = random)
        resolution,       // Resolution string
        duration,         // Duration in seconds
        enhance_prompt,   // Prompt enhancement
        model_type,       // Model identifier
      ],
    };

    // Try to submit to WanGP queue
    const queueRes = await fetch(`${WANGP_BASE_URL}/gradio_api/queue/join`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fn_index: 0, // Will be dynamic based on model
        session_hash: `wangp-studio-${Date.now()}`,
        data: payload.data,
        event_data: null,
        trigger_id: null,
      }),
      signal: AbortSignal.timeout(10000),
    });

    if (queueRes.ok) {
      const result = await queueRes.json();
      return NextResponse.json({
        success: true,
        job_id: result.event_id || `job-${Date.now()}`,
        message: "Job submitted to WanGP queue",
        wangp_url: `${WANGP_BASE_URL}`,
      });
    }

    // WanGP not running — return helpful error
    return NextResponse.json({
      success: false,
      error: "WanGP backend is not running. Please start it with: python wgp.py",
      wangp_url: WANGP_BASE_URL,
    }, { status: 503 });

  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({
      success: false,
      error: `Cannot connect to WanGP at ${WANGP_BASE_URL}. Start the backend first.`,
      details: message,
    }, { status: 503 });
  }
}

/** GET /api/generate?job_id=xxx — poll job status */
export async function GET(req: NextRequest) {
  const jobId = req.nextUrl.searchParams.get("job_id");
  if (!jobId) return NextResponse.json({ error: "job_id required" }, { status: 400 });

  try {
    const res = await fetch(`${WANGP_BASE_URL}/gradio_api/queue/status`, {
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });

    if (res.ok) {
      const data = await res.json();
      return NextResponse.json({ job_id: jobId, queue: data });
    }
  } catch {}

  return NextResponse.json({ job_id: jobId, status: "unknown" });
}
