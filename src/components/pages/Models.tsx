"use client";
import { useState } from "react";
import { Search, Film, Image, Music, Star, ExternalLink, ChevronRight, Filter } from "lucide-react";

const models = [
  {
    id: "wan22", name: "Wan 2.2", family: "Wan", type: "video", output: "video",
    desc: "State-of-the-art text-to-video model with 14B parameters. Supports I2V, V2V, long videos with sliding windows.",
    vram: "8GB+", tags: ["T2V", "I2V", "Sliding Window"], stars: 5, status: "recommended", icon: "🎬",
    color: "#6c5dd3",
  },
  {
    id: "minimax_h3", name: "MiniMax H3", family: "MiniMax", type: "video", output: "video",
    desc: "High-quality video generation with reference image support, two-phase generation and latent upscaling.",
    vram: "12GB+", tags: ["T2V", "I2V", "Ref2VA", "Face Refiner"], stars: 5, status: "new", icon: "🌊",
    color: "#00d4ff",
  },
  {
    id: "ltx2", name: "LTX-2", family: "LTX", type: "video", output: "video",
    desc: "Fast video generation with two-phase pipeline for high-resolution output with lower VRAM.",
    vram: "8GB+", tags: ["T2V", "Two-Phase", "Fast"], stars: 4, status: "stable", icon: "⚡",
    color: "#ff8c42",
  },
  {
    id: "hunyuan", name: "Hunyuan Video 1.5", family: "Hunyuan", type: "video", output: "video",
    desc: "Tencent's flagship video model with exceptional motion quality and prompt following.",
    vram: "16GB+", tags: ["T2V", "High Quality"], stars: 4, status: "stable", icon: "🌅",
    color: "#ff6b9d",
  },
  {
    id: "longcat", name: "LongCat", family: "LongCat", type: "video", output: "video",
    desc: "Specialized in generating long, coherent video sequences with temporal consistency.",
    vram: "10GB+", tags: ["T2V", "Long Video"], stars: 4, status: "stable", icon: "🐱",
    color: "#ffd166",
  },
  {
    id: "kandinsky", name: "Kandinsky Video", family: "Kandinsky", type: "video", output: "video",
    desc: "Creative video generation with artistic styles and advanced image conditioning.",
    vram: "8GB+", tags: ["T2V", "Artistic"], stars: 3, status: "stable", icon: "🎨",
    color: "#c084fc",
  },
  {
    id: "hidream", name: "HiDream", family: "HiDream", type: "image", output: "image",
    desc: "High-resolution image generation with exceptional detail and photorealism at native 4K.",
    vram: "10GB+", tags: ["T2I", "4K", "Photorealistic"], stars: 5, status: "new", icon: "✨",
    color: "#00e5a0",
  },
  {
    id: "flux2", name: "Flux 2", family: "Flux", type: "image", output: "image",
    desc: "Klein / Chroma variants. Exceptional text rendering and compositional accuracy.",
    vram: "8GB+", tags: ["T2I", "Text Rendering"], stars: 5, status: "recommended", icon: "🔮",
    color: "#6c5dd3",
  },
  {
    id: "sensanova", name: "SenseNova U1.5", family: "SenseNova", type: "image", output: "image",
    desc: "Unified image generator and editor for native 4K, text-heavy layouts, and infographics.",
    vram: "8GB+", tags: ["T2I", "Editing", "Infographics", "4K"], stars: 4, status: "new", icon: "🏙️",
    color: "#00d4ff",
  },
  {
    id: "qwen_tts", name: "Qwen3 TTS", family: "Qwen", type: "audio", output: "audio",
    desc: "State-of-the-art text-to-speech with natural prosody, multiple voices and languages.",
    vram: "6GB+", tags: ["TTS", "Multilingual"], stars: 5, status: "recommended", icon: "🎙️",
    color: "#00e5a0",
  },
  {
    id: "ace_step2", name: "Ace Step 2", family: "Ace Step", type: "audio", output: "audio",
    desc: "High-quality music and speech generation with fine-grained control over rhythm and tone.",
    vram: "8GB+", tags: ["Music", "TTS", "XL"], stars: 4, status: "stable", icon: "🎵",
    color: "#ff8c42",
  },
  {
    id: "chatterbox", name: "Chatterbox", family: "Resemble", type: "audio", output: "audio",
    desc: "Voice cloning and emotional speech synthesis with real-time streaming.",
    vram: "6GB+", tags: ["Voice Clone", "Emotion"], stars: 4, status: "stable", icon: "💬",
    color: "#ff6b9d",
  },
];

const typeFilters = ["All", "Video", "Image", "Audio"];
const statusFilters = ["All", "Recommended", "New", "Stable"];

export default function Models() {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selected, setSelected] = useState<string | null>(null);

  const filtered = models.filter((m) => {
    if (typeFilter !== "All" && m.type !== typeFilter.toLowerCase()) return false;
    if (statusFilter !== "All" && m.status !== statusFilter.toLowerCase()) return false;
    if (search && !m.name.toLowerCase().includes(search.toLowerCase()) && !m.desc.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const selectedModel = selected ? models.find((m) => m.id === selected) : null;

  return (
    <div className="animate-in">
      <div className="page-header">
        <h1 className="page-title">
          <span className="text-gradient">Model</span> Browser
        </h1>
        <p className="page-description">{models.length} models across video, image and audio generation.</p>
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: 20, display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
        <div className="search-wrapper" style={{ maxWidth: 300 }}>
          <Search className="search-icon" size={15} />
          <input
            type="text"
            className="input search-input"
            placeholder="Search models..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="filter-chips">
          {typeFilters.map((f) => (
            <button key={f} className={`chip ${typeFilter === f ? "active" : ""}`} onClick={() => setTypeFilter(f)}>
              {f === "Video" ? "🎬" : f === "Image" ? "🖼️" : f === "Audio" ? "🎵" : ""} {f}
            </button>
          ))}
        </div>

        <div className="divider" style={{ width: 1, height: 28, margin: 0 }} />

        <div className="filter-chips">
          {statusFilters.map((f) => (
            <button key={f} className={`chip ${statusFilter === f ? "active" : ""}`} onClick={() => setStatusFilter(f)}>
              {f}
            </button>
          ))}
        </div>

        <span style={{ marginLeft: "auto", fontSize: 12, color: "var(--text-muted)" }}>
          {filtered.length} models
        </span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: selected ? "1fr 360px" : "1fr", gap: 20, alignItems: "start" }}>
        {/* Grid */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
          gap: 16
        }} className="stagger">
          {filtered.map((model) => (
            <div
              key={model.id}
              className={`model-card ${selected === model.id ? "selected" : ""}`}
              onClick={() => setSelected(selected === model.id ? null : model.id)}
            >
              <div className="model-icon" style={{ background: model.color + "22" }}>
                {model.icon}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                <div className="model-name">{model.name}</div>
                {model.status === "recommended" && <span className="tag tag-green" style={{ fontSize: 9 }}>★ Best</span>}
                {model.status === "new" && <span className="tag tag-cyan" style={{ fontSize: 9 }}>New</span>}
              </div>
              <div className="model-desc">{model.desc}</div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <span style={{ fontSize: 11, color: "var(--accent-orange)", fontWeight: 600 }}>⚡ {model.vram}</span>
                <div style={{ display: "flex", gap: 2 }}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={11} color={i < model.stars ? "#ffd166" : "var(--border-light)"} fill={i < model.stars ? "#ffd166" : "none"} />
                  ))}
                </div>
              </div>
              <div className="model-tags">
                {model.tags.slice(0, 3).map((tag) => (
                  <span key={tag} className={`tag ${model.type === "video" ? "tag-purple" : model.type === "image" ? "tag-cyan" : "tag-green"}`}>
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div style={{ gridColumn: "1/-1", textAlign: "center", padding: 60, color: "var(--text-muted)", fontSize: 14 }}>
              No models found matching your filters.
            </div>
          )}
        </div>

        {/* Detail panel */}
        {selectedModel && (
          <div className="card card-glow animate-in" style={{ position: "sticky", top: 20 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
              <div style={{ fontSize: 36 }}>{selectedModel.icon}</div>
              <div>
                <div style={{ fontSize: 18, fontWeight: 700, color: "var(--text-primary)" }}>{selectedModel.name}</div>
                <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{selectedModel.family} family</div>
              </div>
            </div>

            <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.7, marginBottom: 16 }}>
              {selectedModel.desc}
            </p>

            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 16 }}>
              {[
                { label: "Output type", value: selectedModel.output },
                { label: "Min VRAM", value: selectedModel.vram },
                { label: "Status", value: selectedModel.status },
              ].map(({ label, value }) => (
                <div key={label} style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
                  <span style={{ color: "var(--text-muted)" }}>{label}</span>
                  <span style={{ color: "var(--text-primary)", fontWeight: 600 }}>{value}</span>
                </div>
              ))}
            </div>

            <div className="model-tags" style={{ marginBottom: 16 }}>
              {selectedModel.tags.map((tag) => (
                <span key={tag} className={`tag ${selectedModel.type === "video" ? "tag-purple" : selectedModel.type === "image" ? "tag-cyan" : "tag-green"}`}>
                  {tag}
                </span>
              ))}
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <button className="btn btn-primary" style={{ justifyContent: "center" }}>
                <Film size={14} /> Use This Model
              </button>
              <button className="btn btn-secondary" style={{ justifyContent: "center" }}>
                <ExternalLink size={14} /> View on HuggingFace
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
