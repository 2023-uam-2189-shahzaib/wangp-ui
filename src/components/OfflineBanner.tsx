"use client";
import { useEffect, useState } from "react";
import { ExternalLink, Copy, Check, Terminal, X } from "lucide-react";

interface OfflineBannerProps {
  show: boolean;
  onDismiss?: () => void;
}

export default function OfflineBanner({ show, onDismiss }: OfflineBannerProps) {
  const [copied, setCopied] = useState(false);
  const cmd = `cd D:\\AI_Video_Generator\\Wan2GP && .\\venv\\Scripts\\python.exe wgp.py`;

  const copy = () => {
    navigator.clipboard.writeText(cmd).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  if (!show) return null;

  return (
    <div style={{
      padding: "14px 18px", marginBottom: 20,
      background: "rgba(255,107,157,0.07)",
      border: "1px solid rgba(255,107,157,0.3)",
      borderRadius: "var(--radius-md)",
    }}>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
        <span style={{ fontSize: 20, flexShrink: 0 }}>⚠️</span>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: "var(--accent-tertiary)", marginBottom: 6 }}>
            WanGP Backend Offline
          </div>
          <p style={{ fontSize: 12, color: "var(--text-secondary)", lineHeight: 1.6, marginBottom: 10 }}>
            WanGP is not running at <code style={{ color: "var(--accent-secondary)", background: "var(--bg-elevated)", padding: "1px 5px", borderRadius: 3, fontSize: 11 }}>localhost:7860</code>.
            Start it by running this command in a <strong>new PowerShell/CMD window</strong>:
          </p>

          {/* Command box */}
          <div style={{
            display: "flex", alignItems: "center", gap: 8,
            background: "var(--bg-base)", border: "1px solid var(--border-light)",
            borderRadius: "var(--radius-sm)", padding: "8px 12px", marginBottom: 10
          }}>
            <Terminal size={13} color="var(--accent-green)" style={{ flexShrink: 0 }} />
            <code style={{ fontSize: 12, color: "var(--accent-secondary)", flex: 1, wordBreak: "break-all" }}>
              {cmd}
            </code>
            <button
              onClick={copy}
              className="btn btn-icon"
              style={{ width: 28, height: 28, flexShrink: 0 }}
              title="Copy command"
            >
              {copied ? <Check size={13} color="var(--accent-green)" /> : <Copy size={13} />}
            </button>
          </div>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <a
              href="http://localhost:7860"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary btn-sm"
            >
              <ExternalLink size={12} /> Check if already running
            </a>
            <span style={{ fontSize: 11, color: "var(--text-muted)", alignSelf: "center" }}>
              WanGP takes ~30-60 seconds to start
            </span>
          </div>
        </div>
        {onDismiss && (
          <button
            onClick={onDismiss}
            style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)", padding: 4, flexShrink: 0 }}
          >
            <X size={16} />
          </button>
        )}
      </div>
    </div>
  );
}
