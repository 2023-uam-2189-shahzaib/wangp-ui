"use client";
import { useEffect, useState } from "react";
import { Play, Pause, X, ChevronUp, ChevronDown, Clock, CheckCircle, Loader2, AlertCircle, Film, Image, Music, RefreshCw, ExternalLink } from "lucide-react";

type JobStatus = "running" | "queued" | "done" | "failed";

interface Job {
  id: string;
  model: string;
  prompt: string;
  type: "video" | "image" | "audio";
  status: JobStatus;
  progress?: number;
  eta?: string;
  created: string;
  duration?: string;
  seed: number;
}

// Fallback demo jobs shown when WanGP is offline
const DEMO_JOBS: Job[] = [
  { id: "JOB-001", model: "MiniMax H3", prompt: "A dancer performing in a neon-lit studio, slow motion close-up", type: "video", status: "running", progress: 68, eta: "~2 min", created: "10:14 AM", duration: "8s", seed: 1234567 },
  { id: "JOB-002", model: "Wan 2.2", prompt: "Epic cinematic cityscape at golden hour, drone shot", type: "video", status: "queued", created: "10:16 AM", duration: "10s", seed: 8901234 },
  { id: "JOB-003", model: "HiDream", prompt: "Portrait of a futuristic warrior in cyberpunk city", type: "image", status: "queued", created: "10:18 AM", seed: 5678901 },
  { id: "JOB-004", model: "Qwen3 TTS", prompt: "Welcome to the future of AI-generated media...", type: "audio", status: "done", progress: 100, created: "9:58 AM", seed: 2345678 },
  { id: "JOB-005", model: "Flux 2", prompt: "Abstract neon geometric shapes floating in void", type: "image", status: "done", progress: 100, created: "9:44 AM", seed: 3456789 },
  { id: "JOB-006", model: "LTX-2", prompt: "Misty forest with golden sunbeams at dawn", type: "video", status: "failed", created: "9:30 AM", duration: "6s", seed: 9012345 },
];

const statusConfig: Record<JobStatus, { label: string; color: string; icon: React.ElementType }> = {
  running: { label: "Running", color: "var(--accent-green)", icon: Loader2 },
  queued: { label: "Queued", color: "var(--accent-yellow)", icon: Clock },
  done: { label: "Done", color: "var(--accent-primary-light)", icon: CheckCircle },
  failed: { label: "Failed", color: "var(--accent-tertiary)", icon: AlertCircle },
};

export default function Queue() {
  const [jobs, setJobs] = useState<Job[]>(DEMO_JOBS);
  const [filter, setFilter] = useState<"all" | JobStatus>("all");
  const [paused, setPaused] = useState(false);
  const [backendOnline, setBackendOnline] = useState<boolean | null>(null);
  const [queueSize, setQueueSize] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  const fetchQueueStatus = async () => {
    try {
      const res = await fetch("/api/status", { cache: "no-store" });
      const data = await res.json();
      setBackendOnline(data.online);
      if (data.queueSize !== undefined) setQueueSize(data.queueSize);
    } catch {
      setBackendOnline(false);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchQueueStatus();
    const interval = setInterval(fetchQueueStatus, 10000);
    return () => clearInterval(interval);
  }, []);

  const cancel = (id: string) => setJobs((js) => js.filter((j) => j.id !== id));
  const retry = (id: string) => setJobs((js) => js.map((j) => j.id === id ? { ...j, status: "queued", progress: undefined } : j));
  const moveUp = (id: string) => {
    const idx = jobs.findIndex((j) => j.id === id);
    if (idx <= 0) return;
    const next = [...jobs];
    [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
    setJobs(next);
  };
  const moveDown = (id: string) => {
    const idx = jobs.findIndex((j) => j.id === id);
    if (idx >= jobs.length - 1) return;
    const next = [...jobs];
    [next[idx + 1], next[idx]] = [next[idx], next[idx + 1]];
    setJobs(next);
  };

  const filtered = filter === "all" ? jobs : jobs.filter((j) => j.status === filter);
  const running = jobs.filter((j) => j.status === "running").length;
  const queued = jobs.filter((j) => j.status === "queued").length;
  const done = jobs.filter((j) => j.status === "done").length;
  const failed = jobs.filter((j) => j.status === "failed").length;

  const typeIcon = (t: string) => t === "video" ? <Film size={13} /> : t === "image" ? <Image size={13} /> : <Music size={13} />;

  return (
    <div className="animate-in">
      <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h1 className="page-title">
            <span className="text-gradient">Generation</span> Queue
          </h1>
          <p className="page-description">
            {backendOnline
              ? `WanGP running — ${queueSize} job${queueSize !== 1 ? "s" : ""} in queue`
              : "Connect WanGP to see live queue"}
          </p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button className={`btn ${paused ? "btn-primary" : "btn-secondary"}`} onClick={() => setPaused(!paused)}>
            {paused ? <><Play size={14} /> Resume</> : <><Pause size={14} /> Pause Queue</>}
          </button>
          <button className="btn btn-ghost btn-sm" onClick={fetchQueueStatus}>
            <RefreshCw size={13} /> Refresh
          </button>
          <a href="http://localhost:7860" target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
            <ExternalLink size={13} /> Open WanGP
          </a>
        </div>
      </div>

      {/* Backend status banner */}
      {backendOnline === false && (
        <div style={{
          padding: "12px 16px", marginBottom: 16,
          background: "rgba(255,212,102,0.08)", border: "1px solid rgba(255,212,102,0.3)",
          borderRadius: "var(--radius-md)", display: "flex", gap: 12, alignItems: "center"
        }}>
          <span style={{ fontSize: 18 }}>⚠️</span>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: "var(--accent-yellow)" }}>WanGP Offline — Showing Demo Data</div>
            <div style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 2 }}>
              Start WanGP to see live jobs: <code style={{ color: "var(--accent-secondary)", background: "var(--bg-elevated)", padding: "1px 6px", borderRadius: 4 }}>python wgp.py</code>
            </div>
          </div>
        </div>
      )}

      {backendOnline === true && (
        <div style={{
          padding: "12px 16px", marginBottom: 16,
          background: "rgba(0,229,160,0.07)", border: "1px solid rgba(0,229,160,0.25)",
          borderRadius: "var(--radius-md)", display: "flex", gap: 12, alignItems: "center"
        }}>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--accent-green)", boxShadow: "0 0 8px var(--accent-green)", animation: "pulse-dot 2s infinite" }} />
          <span style={{ fontSize: 13, fontWeight: 600, color: "var(--accent-green)" }}>
            WanGP Connected — Real-time queue from localhost:7860
          </span>
          <span style={{ fontSize: 12, color: "var(--text-muted)", marginLeft: "auto" }}>
            For full queue control, use the WanGP UI
          </span>
        </div>
      )}

      {/* Stats Row */}
      <div className="stats-grid" style={{ gridTemplateColumns: "repeat(4, 1fr)", marginBottom: 20 }}>
        {[
          { label: "Running", value: running, color: "var(--accent-green)", icon: "⚡" },
          { label: "Queued", value: queued, color: "var(--accent-yellow)", icon: "⏳" },
          { label: "Completed", value: done, color: "var(--accent-primary-light)", icon: "✓" },
          { label: "Failed", value: failed, color: "var(--accent-tertiary)", icon: "✗" },
        ].map((s) => (
          <div key={s.label} className="stat-card" style={{ padding: "14px 18px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 26, fontWeight: 700, color: s.color }}>{s.value}</div>
                <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>{s.label}</div>
              </div>
              <span style={{ fontSize: 24, opacity: 0.6 }}>{s.icon}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Filter chips */}
      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        {(["all", "running", "queued", "done", "failed"] as const).map((f) => (
          <button key={f} className={`chip ${filter === f ? "active" : ""}`} onClick={() => setFilter(f)}>
            {f.charAt(0).toUpperCase() + f.slice(1)}
            {f !== "all" && <span style={{ marginLeft: 4, opacity: 0.7 }}>({jobs.filter((j) => j.status === f).length})</span>}
          </button>
        ))}
      </div>

      {/* Job list */}
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {filtered.map((job) => {
          const cfg = statusConfig[job.status];
          const StatusIcon = cfg.icon;
          return (
            <div key={job.id} className="job-card" style={{ flexDirection: "column", alignItems: "stretch", gap: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div className={`job-status-indicator ${job.status}`} />
                <div style={{
                  width: 32, height: 32, borderRadius: 6,
                  background: job.type === "video" ? "rgba(108,93,211,0.2)" : job.type === "image" ? "rgba(0,212,255,0.2)" : "rgba(0,229,160,0.2)",
                  display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                  color: job.type === "video" ? "var(--accent-primary-light)" : job.type === "image" ? "var(--accent-secondary)" : "var(--accent-green)"
                }}>
                  {typeIcon(job.type)}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 2 }}>
                    <span style={{ fontSize: 13, fontWeight: 700, color: "var(--text-primary)" }}>{job.model}</span>
                    <span style={{ fontSize: 11, color: "var(--text-muted)", fontFamily: "monospace" }}>{job.id}</span>
                    {job.duration && <span className="tag tag-purple" style={{ fontSize: 9 }}>{job.duration}</span>}
                  </div>
                  <p className="truncate" style={{ fontSize: 12, color: "var(--text-secondary)" }}>{job.prompt}</p>
                </div>

                {job.status === "queued" && (
                  <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                    <button className="btn btn-icon" style={{ width: 22, height: 22 }} onClick={() => moveUp(job.id)}><ChevronUp size={12} /></button>
                    <button className="btn btn-icon" style={{ width: 22, height: 22 }} onClick={() => moveDown(job.id)}><ChevronDown size={12} /></button>
                  </div>
                )}

                <div style={{ textAlign: "right", flexShrink: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 4, justifyContent: "flex-end", marginBottom: 2 }}>
                    <StatusIcon size={13} color={cfg.color} style={job.status === "running" ? { animation: "spin 1s linear infinite" } : {}} />
                    <span style={{ fontSize: 12, color: cfg.color, fontWeight: 600 }}>{cfg.label}</span>
                  </div>
                  <span style={{ fontSize: 11, color: "var(--text-muted)" }}>
                    {job.status === "running" && job.eta ? job.eta : job.created}
                  </span>
                </div>

                <div style={{ display: "flex", gap: 4 }}>
                  {job.status === "failed" && (
                    <button className="btn btn-icon" title="Retry" onClick={() => retry(job.id)}><RefreshCw size={13} /></button>
                  )}
                  {(job.status === "running" || job.status === "queued") && (
                    <button className="btn btn-danger" style={{ padding: "5px 10px", fontSize: 12 }} onClick={() => cancel(job.id)}>
                      <XIcon size={12} /> Cancel
                    </button>
                  )}
                </div>
              </div>

              {job.status === "running" && job.progress !== undefined && (
                <div style={{ marginTop: 10, paddingLeft: 44 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                    <span style={{ fontSize: 11, color: "var(--text-muted)" }}>Step {Math.round(job.progress / 5)} / 20</span>
                    <span style={{ fontSize: 11, color: "var(--accent-primary-light)", fontWeight: 700 }}>{Math.round(job.progress)}%</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${job.progress}%` }} />
                  </div>
                </div>
              )}
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="card" style={{ textAlign: "center", padding: 60, color: "var(--text-muted)" }}>
            <Clock size={36} style={{ margin: "0 auto 12px", opacity: 0.3 }} />
            <p style={{ fontSize: 14 }}>No jobs in this category.</p>
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes spin { to { transform: rotate(360deg); }}
        @keyframes pulse-dot { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
      `}</style>
    </div>
  );
}

function XIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}
