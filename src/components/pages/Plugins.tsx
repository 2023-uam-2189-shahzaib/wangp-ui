"use client";
import { useState } from "react";
import { Search, Download, ExternalLink, Star, CheckCircle, Package, RefreshCw, Filter } from "lucide-react";

// From the plugins.json
const pluginData = [
  { name: "File Gallery", author: "Tophness & Neires", version: "2.0.3", type: "app", desc: "Gallery tab to view metadata, join frames, and manage output files.", installed: true, stars: 4.5, color: "#6c5dd3" },
  { name: "Finetune Manager", author: "GKartist75", version: "3.6.3", type: "app", desc: "Community finetune registry: browse, load, create, edit, improve and upload finetune JSONs.", installed: true, stars: 4.8, color: "#00d4ff" },
  { name: "LTX Director", author: "The-ShadowWalker", version: "1.0.15", type: "app", desc: "Timeline editor: zoom fix, sliding-window bands + WanGP relay, real waveforms with audio playback.", installed: false, stars: 4.7, color: "#ff6b9d" },
  { name: "LoRA Manager", author: "Tophness", version: "2.5.5", type: "app", desc: "Manage local LoRAs with lset support and granular prompt/file injection.", installed: true, stars: 4.6, color: "#00e5a0" },
  { name: "LoRA Merger", author: "Tophness", version: "1.1.0", type: "app", desc: "Advanced LoRA Merger with granular block control and drift visualization.", installed: false, stars: 4.3, color: "#ffd166" },
  { name: "MiniMax H3 Prompt Builder", author: "JedsDeadBaby", version: "2.0.0", type: "extension", desc: "Builds MiniMax H3 prompts with character creator, shots, audio references and more.", installed: true, stars: 4.9, color: "#c084fc" },
  { name: "Prompt Builder", author: "JedsDeadBaby", version: "1.0.0", type: "extension", desc: "Structured prompt builder with shot, style, camera and audio dropdowns.", installed: false, stars: 4.4, color: "#6c5dd3" },
  { name: "Prompt Library", author: "saintorphan", version: "0.2.0", type: "extension", desc: "Model-agnostic prompt library with save/update/delete per-model tagging.", installed: false, stars: 4.2, color: "#00d4ff" },
  { name: "Prompt Manager", author: "David Brum", version: "1.4.2", type: "app", desc: "Browse generated images/videos with search, copy metadata, bulk actions, and saved library.", installed: true, stars: 4.5, color: "#ff8c42" },
  { name: "Queue Editor", author: "Tophness", version: "1.1.0", type: "app", desc: "Advanced/bulk queue.zip operations offline without affecting main generator queue.", installed: false, stars: 4.0, color: "#ff6b9d" },
  { name: "Queue Notifier", author: "Javier-bat", version: "1.2.8", type: "app", desc: "Queue notifier with media attachments, Telegram/Discord/WhatsApp via Apprise.", installed: true, stars: 4.7, color: "#00e5a0" },
  { name: "Status Pro", author: "totideyouover2026", version: "1.0.2", type: "extension", desc: "Persistent generation status, per-step performance, memory telemetry and live ETA.", installed: false, stars: 4.6, color: "#6c5dd3" },
  { name: "VRAM / RAM Adjuster", author: "g3n3rativ3", version: "1.0.0", type: "app", desc: "Override memory profiles — adjust GPU VRAM and System RAM.", installed: false, stars: 3.9, color: "#ffd166" },
  { name: "Wildcards", author: "GKartist75", version: "1.6.2", type: "extension", desc: "Dynamic wildcard expansion for prompts with named variables, templates and character profiles.", installed: true, stars: 4.5, color: "#ff8c42" },
  { name: "Image Suite", author: "saintorphan", version: "0.3.0", type: "app", desc: "Image workbench: Txt2Img, Img2Img, MultiCanvas, Modify editor for Flux, Z-Image and SDXL.", installed: false, stars: 4.8, color: "#c084fc" },
  { name: "HideUI", author: "MrKuenning", version: "1.0.0", type: "extension", desc: "Toggle UI elements on/off for a cleaner workspace.", installed: false, stars: 3.7, color: "#6c5dd3" },
  { name: "Pulsebar", author: "Javier-bat", version: "0.1.0", type: "app", desc: "Windows floating always-on-top progress bar for WanGP generations.", installed: false, stars: 4.1, color: "#00d4ff" },
  { name: "MiniMax H3 RefMods", author: "g3n3rativ3", version: "0.22.0", type: "app", desc: "No-training reference mods for H3 Ref2VA: compress images into .safetensors and reuse.", installed: false, stars: 4.4, color: "#ff6b9d" },
];

const typeFilters = ["All", "app", "extension", "processor", "model"];

export default function Plugins() {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [showInstalled, setShowInstalled] = useState(false);
  const [installed, setInstalled] = useState<Record<string, boolean>>(
    Object.fromEntries(pluginData.map((p) => [p.name, p.installed]))
  );

  const filtered = pluginData.filter((p) => {
    if (typeFilter !== "All" && p.type !== typeFilter) return false;
    if (showInstalled && !installed[p.name]) return false;
    if (search && !p.name.toLowerCase().includes(search.toLowerCase()) && !p.desc.toLowerCase().includes(search.toLowerCase()) && !p.author.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const installedCount = Object.values(installed).filter(Boolean).length;

  return (
    <div className="animate-in">
      <div className="page-header">
        <h1 className="page-title">
          <span className="text-gradient">Plugin</span> Registry
        </h1>
        <p className="page-description">
          {pluginData.length} community plugins · {installedCount} installed
        </p>
      </div>

      {/* Toolbar */}
      <div className="card" style={{ marginBottom: 20, display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
        <div className="search-wrapper">
          <Search className="search-icon" size={15} />
          <input
            className="input search-input"
            placeholder="Search plugins..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="filter-chips">
          {typeFilters.map((f) => (
            <button key={f} className={`chip ${typeFilter === f ? "active" : ""}`} onClick={() => setTypeFilter(f)}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        <button
          className={`chip ${showInstalled ? "active" : ""}`}
          onClick={() => setShowInstalled(!showInstalled)}
          style={{ marginLeft: "auto" }}
        >
          <CheckCircle size={11} /> Installed only
        </button>

        <button className="btn btn-ghost btn-sm">
          <RefreshCw size={13} /> Sync
        </button>
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
        gap: 16
      }} className="stagger">
        {filtered.map((plugin) => {
          const isInstalled = installed[plugin.name];
          return (
            <div key={plugin.name} className="card" style={{ transition: "all 0.25s ease", cursor: "default" }}
              onMouseOver={(e) => {
                (e.currentTarget as HTMLElement).style.borderColor = plugin.color + "55";
                (e.currentTarget as HTMLElement).style.boxShadow = `0 0 20px ${plugin.color}22`;
              }}
              onMouseOut={(e) => {
                (e.currentTarget as HTMLElement).style.borderColor = "var(--border)";
                (e.currentTarget as HTMLElement).style.boxShadow = "";
              }}
            >
              <div style={{ display: "flex", alignItems: "flex-start", gap: 12, marginBottom: 10 }}>
                <div style={{
                  width: 40, height: 40, borderRadius: 8, flexShrink: 0,
                  background: plugin.color + "22",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 20
                }}>
                  <Package size={18} color={plugin.color} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                    <span style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary)" }}>{plugin.name}</span>
                    {isInstalled && (
                      <span className="tag tag-green" style={{ fontSize: 9 }}>
                        <CheckCircle size={8} /> Installed
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 2 }}>
                    by {plugin.author} · v{plugin.version}
                  </div>
                </div>
              </div>

              <p style={{ fontSize: 12, color: "var(--text-secondary)", lineHeight: 1.6, marginBottom: 12 }}>{plugin.desc}</p>

              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                <span className={`tag ${plugin.type === "app" ? "tag-purple" : plugin.type === "extension" ? "tag-cyan" : "tag-orange"}`}>
                  {plugin.type}
                </span>
                <div style={{ marginLeft: "auto", display: "flex", gap: 2, alignItems: "center" }}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      size={10}
                      color={i < Math.floor(plugin.stars) ? "#ffd166" : "var(--border-light)"}
                      fill={i < Math.floor(plugin.stars) ? "#ffd166" : "none"}
                    />
                  ))}
                  <span style={{ fontSize: 11, color: "var(--text-muted)", marginLeft: 4 }}>{plugin.stars}</span>
                </div>
              </div>

              <div style={{ display: "flex", gap: 8 }}>
                <button
                  className={`btn btn-sm ${isInstalled ? "btn-danger" : "btn-primary"}`}
                  style={{ flex: 1, justifyContent: "center" }}
                  onClick={() => setInstalled((prev) => ({ ...prev, [plugin.name]: !prev[plugin.name] }))}
                >
                  {isInstalled ? (
                    <><X size={12} /> Uninstall</>
                  ) : (
                    <><Download size={12} /> Install</>
                  )}
                </button>
                <button className="btn btn-icon btn-sm">
                  <ExternalLink size={13} />
                </button>
              </div>
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div style={{ gridColumn: "1/-1", textAlign: "center", padding: 60, color: "var(--text-muted)", fontSize: 14 }}>
            No plugins found matching your search.
          </div>
        )}
      </div>
    </div>
  );
}

function X({ size, ...props }: { size: number; [key: string]: unknown }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} {...props}>
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}
