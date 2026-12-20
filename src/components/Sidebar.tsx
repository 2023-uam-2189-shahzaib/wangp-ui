"use client";
import { useEffect, useState } from "react";
import { PageId } from "@/app/page";
import {
  LayoutDashboard, Wand2, Grid2X2, Images, ListVideo,
  Puzzle, Settings, Zap, ChevronRight, AlertTriangle, RefreshCw
} from "lucide-react";

interface SidebarProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  isOpen: boolean;
  onClose: () => void;
}

interface BackendStatus {
  online: boolean;
  version?: string;
  queueSize?: number;
  url?: string;
}

const navItems: { id: PageId; label: string; icon: React.ElementType; badge?: string; badgeColor?: string }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "generate", label: "Generate", icon: Wand2 },
  { id: "models", label: "Models", icon: Grid2X2 },
  { id: "gallery", label: "Gallery", icon: Images },
  { id: "queue", label: "Queue", icon: ListVideo },
  { id: "plugins", label: "Plugins", icon: Puzzle },
  { id: "settings", label: "Settings", icon: Settings },
];

export default function Sidebar({ activePage, onNavigate, isOpen, onClose }: SidebarProps) {
  const [status, setStatus] = useState<BackendStatus>({ online: false });
  const [checking, setChecking] = useState(true);
  const [vram, setVram] = useState<{ used: number; total: number } | null>(null);

  const checkStatus = async () => {
    setChecking(true);
    try {
      const res = await fetch("/api/status", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setStatus(data);

        // Try to get VRAM info from WanGP /info
        if (data.online) {
          try {
            const infoRes = await fetch(`${data.url || "http://localhost:7860"}/info`);
            if (infoRes.ok) {
              const info = await infoRes.json().catch(() => ({}));
              if (info.vram_used !== undefined) {
                setVram({ used: info.vram_used, total: info.vram_total || 24 });
              }
            }
          } catch {}
        }
      }
    } catch {
      setStatus({ online: false });
    }
    setChecking(false);
  };

  useEffect(() => {
    checkStatus();
    const interval = setInterval(checkStatus, 15000); // Check every 15s
    return () => clearInterval(interval);
  }, []);

  const vramPct = vram ? Math.round((vram.used / vram.total) * 100) : 26;
  const vramLabel = vram ? `${vram.used.toFixed(1)} / ${vram.total} GB` : "6.2 / 24 GB";

  return (
    <>
      {isOpen && (
        <div
          onClick={onClose}
          style={{
            position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)",
            zIndex: 99, backdropFilter: "blur(4px)"
          }}
        />
      )}

      <aside className={`sidebar ${isOpen ? "open" : ""}`}>
        {/* Logo */}
        <div className="sidebar-logo">
          <div className="logo-icon">
            <Zap size={18} color="white" fill="white" />
          </div>
          <div>
            <div className="logo-text">WanGP</div>
            <div className="logo-sub">Studio {status.version ? `v${status.version}` : "v12.643"}</div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          <div className="nav-section-label">Main</div>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={`nav-item ${activePage === item.id ? "active" : ""}`}
                onClick={() => { onNavigate(item.id); onClose(); }}
                style={{ width: "100%", textAlign: "left", background: "none", border: "none", cursor: "pointer" }}
              >
                <Icon className="nav-item-icon" size={18} />
                <span style={{ flex: 1 }}>{item.label}</span>
                {item.badge && (
                  <span className={`nav-badge ${item.badgeColor || ""}`}>{item.badge}</span>
                )}
                {item.id === "queue" && status.queueSize && status.queueSize > 0 && (
                  <span className="nav-badge">{status.queueSize}</span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer Status */}
        <div className="sidebar-footer">
          {/* Backend status */}
          <div
            className="wangp-status"
            style={{ cursor: "pointer" }}
            onClick={checkStatus}
            title="Click to refresh"
          >
            <div className={`status-dot ${status.online ? "running" : "error"}`} />
            <div style={{ flex: 1 }}>
              <div className="status-label" style={{ color: status.online ? "var(--accent-green)" : "var(--accent-tertiary)" }}>
                {checking ? "Checking..." : status.online ? "WanGP Running" : "WanGP Offline"}
              </div>
              <div className="status-sub">
                {status.online ? `localhost:7860` : "Start: python wgp.py"}
              </div>
            </div>
            {checking ? <RefreshCw size={12} color="var(--text-muted)" style={{ animation: "spin 1s linear infinite" }} /> : <ChevronRight size={14} color="var(--text-muted)" />}
          </div>

          {/* VRAM bar */}
          {status.online && (
            <div style={{ marginTop: 8, padding: "8px 12px", background: "var(--bg-card)", borderRadius: "var(--radius-sm)", border: "1px solid var(--border)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                <span style={{ fontSize: 11, color: "var(--text-muted)" }}>VRAM Usage</span>
                <span style={{ fontSize: 11, color: "var(--accent-green)", fontWeight: 600 }}>{vramLabel}</span>
              </div>
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{
                    width: `${vramPct}%`,
                    background: vramPct > 80
                      ? "linear-gradient(90deg, #ff6b9d, #ff8c42)"
                      : "linear-gradient(90deg, #00e5a0, #6c5dd3)"
                  }}
                />
              </div>
            </div>
          )}

          {/* Not running warning */}
          {!status.online && !checking && (
            <div style={{
              marginTop: 8, padding: "10px 12px",
              background: "rgba(255,107,157,0.08)", border: "1px solid rgba(255,107,157,0.25)",
              borderRadius: "var(--radius-sm)"
            }}>
              <div style={{ display: "flex", gap: 6, alignItems: "flex-start" }}>
                <AlertTriangle size={12} color="var(--accent-tertiary)" style={{ flexShrink: 0, marginTop: 2 }} />
                <div style={{ fontSize: 11, color: "var(--text-secondary)", lineHeight: 1.5 }}>
                  WanGP not running.<br />
                  <code style={{ fontSize: 10, color: "var(--accent-secondary)" }}>python wgp.py</code>
                </div>
              </div>
            </div>
          )}
        </div>
      </aside>

      <style jsx>{`@keyframes spin { to { transform: rotate(360deg); }}`}</style>
    </>
  );
}
