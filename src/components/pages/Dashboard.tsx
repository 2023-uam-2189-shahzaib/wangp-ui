"use client";
import { useEffect, useState } from "react";
import { PageId } from "@/app/page";
import {
  Film, Image, Music, Clock, Zap, ArrowRight,
  RefreshCw, CheckCircle, ExternalLink, Star,
  AlertTriangle, Monitor, Cpu, HardDrive, Info
} from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip } from "recharts";

interface DashboardProps {
  onNavigate: (page: PageId) => void;
}

const generationData = [
  { time: "Mon", videos: 4, images: 8 },
  { time: "Tue", videos: 7, images: 12 },
  { time: "Wed", videos: 5, images: 9 },
  { time: "Thu", videos: 11, images: 18 },
  { time: "Fri", videos: 9, images: 14 },
  { time: "Sat", videos: 13, images: 22 },
  { time: "Sun", videos: 8, images: 16 },
];

const quickActions = [
  { label: "Browse Models",  desc: "View all 40+ models",      icon: "🧠", color: "#6c5dd3", page: "models"   as PageId },
  { label: "Browse Plugins", desc: "18 community plugins",     icon: "🔌", color: "#00d4ff", page: "plugins"  as PageId },
  { label: "Settings",       desc: "Configure WanGP",          icon: "⚙️", color: "#ff6b9d", page: "settings" as PageId },
  { label: "View Gallery",   desc: "Browse output files",      icon: "🖼️", color: "#00e5a0", page: "gallery"  as PageId },
];

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: { dataKey: string; color: string; name: string; value: number }[]; label?: string }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: "var(--bg-elevated)", border: "1px solid var(--border-light)", borderRadius: "var(--radius-sm)", padding: "10px 14px", fontSize: 12 }}>
      <p style={{ color: "var(--text-muted)", marginBottom: 4 }}>{label}</p>
      {payload.map((p) => (
        <p key={p.dataKey} style={{ color: p.color, fontWeight: 600 }}>{p.name}: {p.value}</p>
      ))}
    </div>
  );
};

export default function Dashboard({ onNavigate }: DashboardProps) {
  const [outputStats, setOutputStats] = useState({ videos: 0, images: 0, audio: 0, totalSize: 0 });
  const [recentFiles, setRecentFiles] = useState<{ name: string; type: string; modified: string; meta: Record<string, unknown> }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/gallery?dir=D%3A%5CAI_Video_Generator%5CWan2GP%5Coutputs&limit=50");
        if (res.ok) {
          const data = await res.json();
          const files: { type: "video" | "image" | "audio"; size: number; name: string; modified: string; meta: Record<string, unknown> }[] = data.files || [];
          const s = { videos: 0, images: 0, audio: 0, totalSize: 0 };
          for (const f of files) {
            if (f.type === "video") s.videos++;
            else if (f.type === "image") s.images++;
            else if (f.type === "audio") s.audio++;
            s.totalSize += f.size || 0;
          }
          setOutputStats(s);
          setRecentFiles(files.slice(0, 4));
        }
      } catch {}
      setLoading(false);
    })();
  }, []);

  function formatSize(bytes: number) {
    if (!bytes) return "0 B";
    const gb = bytes / (1024 ** 3);
    return gb >= 0.1 ? `${gb.toFixed(2)} GB` : `${(bytes / (1024 ** 2)).toFixed(1)} MB`;
  }

  function timeAgo(iso: string) {
    const mins = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m ago`;
    const h = Math.floor(mins / 60);
    return h < 24 ? `${h}h ago` : `${Math.floor(h / 24)}d ago`;
  }

  return (
    <div className="animate-in">

      {/* ── NO GPU WARNING ── */}
      <div style={{
        padding: "16px 20px", marginBottom: 24,
        background: "linear-gradient(135deg, rgba(255,140,66,0.08), rgba(255,107,157,0.05))",
        border: "1px solid rgba(255,140,66,0.35)",
        borderRadius: "var(--radius-lg)",
        display: "flex", gap: 16, alignItems: "flex-start"
      }}>
        <div style={{ width: 40, height: 40, borderRadius: "var(--radius-sm)", background: "rgba(255,140,66,0.15)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <Cpu size={20} color="var(--accent-orange)" />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: "var(--accent-orange)", marginBottom: 4 }}>
            ⚠️ No NVIDIA GPU Detected — WanGP Cannot Run
          </div>
          <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.7, marginBottom: 10 }}>
            Your machine has <strong style={{ color: "var(--text-primary)" }}>Intel Iris Xe Graphics</strong> (integrated GPU). WanGP requires an <strong style={{ color: "var(--text-primary)" }}>NVIDIA GPU with CUDA</strong> to generate AI videos and images.
          </p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <div className="tag tag-orange">Intel Iris Xe — No CUDA</div>
            <div className="tag tag-pink">GPU generation not available</div>
          </div>
          <div style={{
            marginTop: 14, padding: "10px 14px",
            background: "rgba(0,212,255,0.06)", border: "1px solid rgba(0,212,255,0.2)",
            borderRadius: "var(--radius-sm)"
          }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: "var(--accent-secondary)", marginBottom: 6 }}>
              💡 Solutions to use WanGP:
            </div>
            <ul style={{ fontSize: 12, color: "var(--text-secondary)", lineHeight: 1.8, paddingLeft: 16 }}>
              <li>Run WanGP on a PC/server that has an <strong>NVIDIA GPU (6GB+ VRAM)</strong></li>
              <li>Use <strong>Google Colab</strong> (free T4 GPU) — connect via API</li>
              <li>Use <strong>RunPod / vast.ai</strong> cloud GPU service</li>
              <li>This studio UI stays ready when you get a GPU machine</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-grid stagger">
        {[
          { label: "Videos", value: loading ? "—" : outputStats.videos, icon: <Film size={20} color="var(--accent-primary-light)" />, bg: "rgba(108,93,211,0.15)", note: "In output folder" },
          { label: "Images",  value: loading ? "—" : outputStats.images,  icon: <Image size={20} color="var(--accent-secondary)" />,      bg: "rgba(0,212,255,0.15)",  note: "In output folder" },
          { label: "Audio",   value: loading ? "—" : outputStats.audio,   icon: <Music size={20} color="var(--accent-green)" />,          bg: "rgba(0,229,160,0.15)", note: "In output folder" },
          { label: "Storage", value: loading ? "—" : formatSize(outputStats.totalSize), icon: <HardDrive size={20} color="var(--accent-orange)" />, bg: "rgba(255,140,66,0.15)", note: "Output folder size" },
        ].map((s) => (
          <div key={s.label} className="stat-card">
            <div className="stat-icon" style={{ background: s.bg }}>{s.icon}</div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
            <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 4 }}>{s.note}</div>
          </div>
        ))}
      </div>

      <div className="two-col">
        <div>
          {/* Chart */}
          <div className="card mb-4">
            <div className="section-header">
              <div>
                <div className="section-title">Example Activity Chart</div>
                <div className="section-subtitle">Demo data — real stats appear when WanGP has run</div>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={generationData}>
                <defs>
                  <linearGradient id="gV" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6c5dd3" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6c5dd3" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gI" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00d4ff" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#00d4ff" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="time" tick={{ fill: "var(--text-muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "var(--text-muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="videos" name="Videos" stroke="#6c5dd3" strokeWidth={2} fill="url(#gV)" />
                <Area type="monotone" dataKey="images" name="Images" stroke="#00d4ff" strokeWidth={2} fill="url(#gI)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Recent outputs */}
          <div className="card">
            <div className="section-header">
              <div className="section-title">Output Files</div>
              <button className="btn btn-ghost btn-sm" onClick={() => onNavigate("gallery")}>
                View all <ArrowRight size={13} />
              </button>
            </div>

            {loading && (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {[1, 2, 3].map((i) => <div key={i} className="skeleton" style={{ height: 52, borderRadius: "var(--radius-sm)" }} />)}
              </div>
            )}

            {!loading && recentFiles.length === 0 && (
              <div style={{ textAlign: "center", padding: "28px 16px", color: "var(--text-muted)" }}>
                <div style={{ fontSize: 32, marginBottom: 8 }}>📂</div>
                <p style={{ fontSize: 13 }}>No output files yet.</p>
                <p style={{ fontSize: 12, marginTop: 4 }}>WanGP saves generated files to:<br />
                  <code style={{ fontSize: 11, color: "var(--accent-secondary)" }}>D:\AI_Video_Generator\Wan2GP\outputs</code>
                </p>
              </div>
            )}

            {!loading && recentFiles.length > 0 && (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {recentFiles.map((f) => (
                  <div key={f.name} className="job-card">
                    <div className={`job-status-indicator done`} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p className="truncate" style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)" }}>
                        {(f.meta as { prompt?: string }).prompt || f.name}
                      </p>
                      <span className={`tag ${f.type === "video" ? "tag-purple" : f.type === "image" ? "tag-cyan" : "tag-green"}`} style={{ marginTop: 4 }}>
                        {f.type}
                      </span>
                    </div>
                    <div style={{ fontSize: 11, color: "var(--text-muted)", flexShrink: 0 }}>
                      {timeAgo(f.modified)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Quick nav */}
          <div className="card">
            <div className="section-title mb-4">Quick Navigation</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {quickActions.map((a) => (
                <button
                  key={a.label}
                  onClick={() => onNavigate(a.page)}
                  style={{
                    display: "flex", alignItems: "center", gap: 12,
                    padding: "12px 14px", background: "var(--bg-elevated)",
                    border: "1px solid var(--border-light)", borderRadius: "var(--radius-sm)",
                    cursor: "pointer", transition: "all 0.2s ease", textAlign: "left", width: "100%"
                  }}
                  onMouseOver={(e) => { const el = e.currentTarget as HTMLElement; el.style.borderColor = a.color + "66"; el.style.background = a.color + "11"; }}
                  onMouseOut={(e) => { const el = e.currentTarget as HTMLElement; el.style.borderColor = "var(--border-light)"; el.style.background = "var(--bg-elevated)"; }}
                >
                  <span style={{ fontSize: 22 }}>{a.icon}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)" }}>{a.label}</div>
                    <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{a.desc}</div>
                  </div>
                  <ArrowRight size={14} color="var(--text-muted)" />
                </button>
              ))}
            </div>
          </div>

          {/* System info */}
          <div className="card" style={{ background: "rgba(255,140,66,0.05)", borderColor: "rgba(255,140,66,0.2)" }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary)", marginBottom: 12 }}>
              💻 System Info
            </div>
            {[
              { label: "GPU",     value: "Intel Iris Xe",  color: "var(--accent-yellow)" },
              { label: "CUDA",    value: "Not Available",  color: "var(--accent-tertiary)" },
              { label: "Python",  value: "3.11.9 (venv)",  color: "var(--accent-green)" },
              { label: "WanGP",   value: "v12.643",        color: "var(--accent-primary-light)" },
              { label: "Studio",  value: "localhost:3000",  color: "var(--accent-secondary)" },
            ].map(({ label, value, color }) => (
              <div key={label} style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, fontSize: 12 }}>
                <span style={{ color: "var(--text-muted)" }}>{label}</span>
                <span style={{ color, fontWeight: 600 }}>{value}</span>
              </div>
            ))}
          </div>

          {/* WanGP card */}
          <div className="card card-glow" style={{ background: "linear-gradient(135deg, rgba(108,93,211,0.1), rgba(0,212,255,0.05))" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
              <Star size={16} color="var(--accent-yellow)" fill="var(--accent-yellow)" />
              <span style={{ fontSize: 13, fontWeight: 700, color: "var(--text-primary)" }}>WanGP v12.643</span>
            </div>
            <p style={{ fontSize: 12, color: "var(--text-secondary)", lineHeight: 1.6, marginBottom: 12 }}>
              H3 Two-Phase Gen, Face Refiner, Deepy Prime, Remote Notifications & more.
            </p>
            <a href="https://github.com/deepbeepmeep/Wan2GP" target="_blank" rel="noopener noreferrer"
              className="btn btn-primary btn-sm" style={{ width: "100%", justifyContent: "center" }}>
              <Zap size={12} /> GitHub / Changelog
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
