"use client";
import { PageId } from "@/app/page";
import { Bell, ExternalLink, Cpu, Menu } from "lucide-react";

const pageTitles: Record<PageId, { title: string; desc: string }> = {
  dashboard: { title: "Dashboard", desc: "System overview & quick actions" },
  generate:  { title: "Generate",  desc: "Create videos, images & audio with AI" },
  models:    { title: "Model Browser", desc: "Explore all available AI models" },
  gallery:   { title: "Gallery",   desc: "Browse your generated media" },
  queue:     { title: "Generation Queue", desc: "Monitor & manage active jobs" },
  plugins:   { title: "Plugins",   desc: "Extend WanGP with community plugins" },
  settings:  { title: "Settings",  desc: "Configure WanGP & your environment" },
};

interface TopbarProps {
  activePage: PageId;
  onMenuToggle: () => void;
}

export default function Topbar({ activePage, onMenuToggle }: TopbarProps) {
  const { title, desc } = pageTitles[activePage];
  return (
    <header className="topbar">
      <button onClick={onMenuToggle} className="btn btn-icon" aria-label="Toggle menu">
        <Menu size={18} />
      </button>
      <div style={{ flex: 1 }}>
        <h1 style={{ fontSize: 15, fontWeight: 700, color: "var(--text-primary)", lineHeight: 1 }}>{title}</h1>
        <p style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 2 }}>{desc}</p>
      </div>

      {/* Real hardware chip */}
      <div style={{
        display: "flex", alignItems: "center", gap: 6, padding: "6px 12px",
        background: "var(--bg-elevated)", border: "1px solid var(--border-light)",
        borderRadius: "var(--radius-sm)"
      }}>
        <Cpu size={13} color="var(--accent-yellow)" />
        <span style={{ fontSize: 12, color: "var(--text-secondary)", fontWeight: 500 }}>Intel Iris Xe</span>
        <span style={{
          fontSize: 10, color: "var(--accent-orange)", fontWeight: 700,
          background: "rgba(255,140,66,0.15)", padding: "1px 7px", borderRadius: 99,
          border: "1px solid rgba(255,140,66,0.3)"
        }}>No CUDA</span>
      </div>

      <a href="http://localhost:7860" target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
        <ExternalLink size={13} /> Open WanGP
      </a>

      <button className="btn btn-icon" aria-label="Notifications" style={{ position: "relative" }}>
        <Bell size={16} />
        <span style={{
          position: "absolute", top: 6, right: 6, width: 6, height: 6,
          background: "var(--accent-tertiary)", borderRadius: "50%",
          border: "1px solid var(--bg-surface)"
        }} />
      </button>
    </header>
  );
}
