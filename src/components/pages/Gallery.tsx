"use client";
import { useEffect, useState, useCallback } from "react";
import { Search, Download, Trash2, Copy, Film, Image, Music, Play, Grid3X3, List, RefreshCw, FolderOpen, ExternalLink } from "lucide-react";

interface MediaFile {
  name: string;
  path: string;
  type: "video" | "image" | "audio";
  size: number;
  created: string;
  modified: string;
  meta: Record<string, unknown>;
  url: string;
}

const gradients = [
  "linear-gradient(135deg, #6c5dd3, #c084fc)",
  "linear-gradient(135deg, #00d4ff, #6c5dd3)",
  "linear-gradient(135deg, #ff6b9d, #ff8c42)",
  "linear-gradient(135deg, #00e5a0, #00d4ff)",
  "linear-gradient(135deg, #ffd166, #ff8c42)",
  "linear-gradient(135deg, #c084fc, #ff6b9d)",
];

const WANGP_OUTPUT_DIR = "D:\\AI_Video_Generator\\Wan2GP\\outputs";

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

const typeFilters = ["All", "Video", "Image", "Audio"];

export default function Gallery() {
  const [files, setFiles] = useState<MediaFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [selected, setSelected] = useState<string[]>([]);
  const [total, setTotal] = useState(0);

  const loadFiles = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ dir: WANGP_OUTPUT_DIR, limit: "200" });
      if (typeFilter !== "All") params.append("type", typeFilter.toLowerCase());
      const res = await fetch(`/api/gallery?${params}`);
      const data = await res.json();
      if (data.error && data.files.length === 0) {
        setError(data.error);
      }
      setFiles(data.files || []);
      setTotal(data.total || 0);
    } catch (e) {
      setError("Could not load gallery. Make sure WanGP has generated some files.");
      setFiles([]);
    }
    setLoading(false);
  }, [typeFilter]);

  useEffect(() => { loadFiles(); }, [loadFiles]);

  const filtered = files.filter((f) => {
    if (!search) return true;
    const meta = f.meta as { prompt?: string; model?: string };
    return (
      f.name.toLowerCase().includes(search.toLowerCase()) ||
      (meta.prompt || "").toLowerCase().includes(search.toLowerCase()) ||
      (meta.model || "").toLowerCase().includes(search.toLowerCase())
    );
  });

  const toggleSelect = (path: string) =>
    setSelected((s) => s.includes(path) ? s.filter((x) => x !== path) : [...s, path]);

  const typeIcon = (type: string) =>
    type === "video" ? <Film size={11} /> : type === "image" ? <Image size={11} /> : <Music size={11} />;
  const typeTag = (type: string) =>
    type === "video" ? "tag-purple" : type === "image" ? "tag-cyan" : "tag-green";

  return (
    <div className="animate-in">
      <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <div>
          <h1 className="page-title"><span className="text-gradient">Gallery</span></h1>
          <p className="page-description">
            {loading ? "Loading..." : `${total} files in WanGP outputs folder`}
          </p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button className="btn btn-ghost btn-sm" onClick={loadFiles}>
            <RefreshCw size={13} /> Refresh
          </button>
          <a
            href={`file:///${WANGP_OUTPUT_DIR.replace(/\\/g, "/")}`}
            className="btn btn-secondary btn-sm"
          >
            <FolderOpen size={13} /> Open Folder
          </a>
        </div>
      </div>

      {/* Toolbar */}
      <div className="card" style={{ marginBottom: 20, display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
        <div className="search-wrapper">
          <Search className="search-icon" size={15} />
          <input
            type="text"
            className="input search-input"
            placeholder="Search by filename or prompt..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="filter-chips">
          {typeFilters.map((f) => (
            <button key={f} className={`chip ${typeFilter === f ? "active" : ""}`} onClick={() => setTypeFilter(f)}>
              {f}
            </button>
          ))}
        </div>

        <div style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
          {selected.length > 0 && (
            <>
              <span style={{ fontSize: 12, color: "var(--text-secondary)", alignSelf: "center" }}>
                {selected.length} selected
              </span>
              <button className="btn btn-secondary btn-sm"><Download size={12} /> Download</button>
              <button className="btn btn-danger btn-sm"><Trash2 size={12} /> Delete</button>
            </>
          )}
          <button className={`btn btn-icon ${viewMode === "grid" ? "active" : ""}`} onClick={() => setViewMode("grid")} style={{ borderColor: viewMode === "grid" ? "var(--accent-primary)" : undefined }}>
            <Grid3X3 size={14} />
          </button>
          <button className={`btn btn-icon ${viewMode === "list" ? "active" : ""}`} onClick={() => setViewMode("list")} style={{ borderColor: viewMode === "list" ? "var(--accent-primary)" : undefined }}>
            <List size={14} />
          </button>
        </div>
      </div>

      {/* Loading skeleton */}
      {loading && (
        <div className="gallery-grid">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="skeleton" style={{ aspectRatio: "16/9", borderRadius: "var(--radius-md)" }} />
          ))}
        </div>
      )}

      {/* Empty / error state */}
      {!loading && (error || filtered.length === 0) && (
        <div className="card" style={{ textAlign: "center", padding: "60px 24px" }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>📁</div>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: "var(--text-primary)", marginBottom: 8 }}>
            {error ? "Output Folder Not Found" : "No files yet"}
          </h3>
          <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.7, maxWidth: 400, margin: "0 auto 20px" }}>
            {error
              ? `WanGP outputs folder not found at: ${WANGP_OUTPUT_DIR}. Generate something in WanGP first, or check your output path in Settings.`
              : `No ${typeFilter !== "All" ? typeFilter.toLowerCase() : ""} files found. Use the Generate page or WanGP UI to create media.`}
          </p>
          <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
            <a href="http://localhost:7860" target="_blank" rel="noopener noreferrer" className="btn btn-primary">
              <ExternalLink size={13} /> Open WanGP UI
            </a>
            <button className="btn btn-secondary" onClick={loadFiles}>
              <RefreshCw size={13} /> Retry
            </button>
          </div>
        </div>
      )}

      {/* Grid view */}
      {!loading && filtered.length > 0 && viewMode === "grid" && (
        <div className="gallery-grid stagger">
          {filtered.map((file, i) => (
            <div
              key={file.path}
              className={`gallery-item ${selected.includes(file.path) ? "selected" : ""}`}
              style={{ border: selected.includes(file.path) ? "2px solid var(--accent-primary)" : undefined }}
              onClick={() => toggleSelect(file.path)}
            >
              {/* Thumbnail — use real image, fallback to gradient */}
              {file.type === "image" ? (
                <img
                  src={file.url}
                  alt={file.name}
                  className="gallery-item-media"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = "none";
                    (e.target as HTMLImageElement).parentElement!.style.background = gradients[i % gradients.length];
                  }}
                />
              ) : (
                <div style={{ width: "100%", height: "100%", background: gradients[i % gradients.length], display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <span style={{ fontSize: 32, opacity: 0.7 }}>
                    {file.type === "video" ? "🎬" : "🎵"}
                  </span>
                  {file.type === "video" && (
                    <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: 36, height: 36, borderRadius: "50%", background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <Play size={16} color="white" fill="white" style={{ marginLeft: 2 }} />
                    </div>
                  )}
                </div>
              )}

              {/* Overlay */}
              <div className="gallery-item-overlay">
                <div style={{ width: "100%" }}>
                  <p className="truncate" style={{ fontSize: 11, color: "rgba(255,255,255,0.9)", fontWeight: 500, marginBottom: 4 }}>
                    {(file.meta as { prompt?: string }).prompt || file.name}
                  </p>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span className={`tag ${typeTag(file.type)}`} style={{ fontSize: 9 }}>
                      {typeIcon(file.type)} {file.type}
                    </span>
                    <span style={{ fontSize: 10, color: "rgba(255,255,255,0.6)" }}>{formatSize(file.size)}</span>
                    <span style={{ fontSize: 10, color: "rgba(255,255,255,0.6)", marginLeft: "auto" }}>{timeAgo(file.modified)}</span>
                  </div>
                </div>
              </div>

              {/* Quick download */}
              <div style={{ position: "absolute", top: 8, right: 8 }}>
                <a
                  href={file.url}
                  download={file.name}
                  className="btn btn-icon"
                  style={{ width: 28, height: 28, background: "rgba(0,0,0,0.7)", borderColor: "transparent" }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <Download size={11} />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* List view */}
      {!loading && filtered.length > 0 && viewMode === "list" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {filtered.map((file, i) => (
            <div
              key={file.path}
              className="job-card"
              style={{ cursor: "pointer", borderColor: selected.includes(file.path) ? "var(--accent-primary)" : undefined }}
              onClick={() => toggleSelect(file.path)}
            >
              <div style={{ width: 56, height: 40, borderRadius: 6, background: gradients[i % gradients.length], flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>
                {file.type === "video" ? "🎬" : file.type === "image" ? "🖼️" : "🎵"}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p className="truncate" style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)" }}>
                  {(file.meta as { prompt?: string }).prompt || file.name}
                </p>
                <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
                  <span className={`tag ${typeTag(file.type)}`}>{file.type}</span>
                  <span style={{ fontSize: 11, color: "var(--text-muted)" }}>{file.name}</span>
                </div>
              </div>
              <div style={{ display: "flex", gap: 8, alignItems: "center", flexShrink: 0 }}>
                <span style={{ fontSize: 11, color: "var(--text-muted)" }}>{formatSize(file.size)}</span>
                <span style={{ fontSize: 11, color: "var(--text-muted)" }}>{timeAgo(file.modified)}</span>
                <a href={file.url} download={file.name} className="btn btn-icon" onClick={(e) => e.stopPropagation()}>
                  <Download size={13} />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
