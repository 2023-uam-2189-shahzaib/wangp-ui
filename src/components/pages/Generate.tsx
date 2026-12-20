"use client";
import { useEffect, useState } from "react";
import {
  Wand2, ChevronDown, Upload, Settings2, Play,
  Shuffle, Sliders, X, Plus, Image, Film, Music, Info
} from "lucide-react";

const modelOptions = [
  { id: "wan22_t2v", label: "Wan 2.2 — Text to Video", type: "video", vram: "8GB" },
  { id: "minimax_h3", label: "MiniMax H3 — Text to Video", type: "video", vram: "12GB" },
  { id: "ltx2", label: "LTX-2 — Text to Video", type: "video", vram: "8GB" },
  { id: "hunyuan", label: "Hunyuan Video 1.5", type: "video", vram: "16GB" },
  { id: "hidream", label: "HiDream — Text to Image", type: "image", vram: "10GB" },
  { id: "flux2", label: "Flux 2 — Text to Image", type: "image", vram: "8GB" },
  { id: "qwen_tts", label: "Qwen3 TTS — Text to Speech", type: "audio", vram: "6GB" },
  { id: "ace_step", label: "Ace Step 2 — Music Gen", type: "audio", vram: "8GB" },
];

const resolutions = ["480×832 (Portrait)", "720×1280 (Portrait HD)", "832×480 (Landscape)", "1280×720 (Landscape HD)", "1024×1024 (Square)", "1280×1280 (Square HD)"];

export default function Generate() {
  const [selectedModel, setSelectedModel] = useState(modelOptions[0]);
  const [prompt, setPrompt] = useState("");
  const [negativePrompt, setNegativePrompt] = useState("");
  const [steps, setSteps] = useState(20);
  const [guidance, setGuidance] = useState(7);
  const [duration, setDuration] = useState(5);
  const [resolution, setResolution] = useState(resolutions[0]);
  const [seed, setSeed] = useState(-1);
  const [enhancePrompt, setEnhancePrompt] = useState(false);
  const [activeTab, setActiveTab] = useState<"basic" | "advanced" | "lora">("basic");
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [jobId, setJobId] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [backendOnline, setBackendOnline] = useState<boolean | null>(null);

  // Check backend on mount
  useEffect(() => {
    fetch("/api/status").then(r => r.json()).then(d => setBackendOnline(d.online)).catch(() => setBackendOnline(false));
  }, []);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    setProgress(0);
    setApiError(null);
    setJobId(null);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model_type: selectedModel.id,
          prompt,
          negative_prompt: negativePrompt,
          steps,
          guidance,
          duration,
          resolution,
          seed,
          enhance_prompt: enhancePrompt,
        }),
      });
      const data = await res.json();

      if (data.success) {
        setJobId(data.job_id);
        // Simulate progress since WanGP uses SSE for real progress
        const interval = setInterval(() => {
          setProgress((p) => {
            if (p >= 95) { clearInterval(interval); return 95; }
            return p + Math.random() * 3;
          });
        }, 400);
        // WanGP runs in its own process — open it to monitor
        setTimeout(() => { clearInterval(interval); setIsGenerating(false); setProgress(100); }, 20000);
      } else {
        setApiError(data.error || "Failed to submit job");
        setIsGenerating(false);
      }
    } catch (err) {
      setApiError("Cannot connect to WanGP backend. Make sure it is running.");
      setIsGenerating(false);
    }
  };

  const typeColor = selectedModel.type === "video" ? "var(--accent-primary-light)" : selectedModel.type === "image" ? "var(--accent-secondary)" : "var(--accent-green)";

  return (
    <div className="animate-in">
      <div className="page-header">
        <h1 className="page-title">
          <span className="text-gradient">Generate</span> with AI
        </h1>
        <p className="page-description">Choose a model, write your prompt, and create stunning media.</p>
      </div>

      {/* Backend offline warning */}
      {backendOnline === false && (
        <div style={{
          padding: "12px 16px", marginBottom: 16,
          background: "rgba(255,107,157,0.08)", border: "1px solid rgba(255,107,157,0.3)",
          borderRadius: "var(--radius-md)", display: "flex", gap: 12, alignItems: "center"
        }}>
          <span style={{ fontSize: 20 }}>⚠️</span>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: "var(--accent-tertiary)" }}>WanGP Backend Offline</div>
            <div style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 2 }}>
              Start WanGP first: <code style={{ color: "var(--accent-secondary)", background: "var(--bg-elevated)", padding: "1px 6px", borderRadius: 4 }}>python wgp.py</code>
            </div>
          </div>
          <a href="http://localhost:7860" target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">Open WanGP →</a>
        </div>
      )}

      {/* API Error */}
      {apiError && (
        <div style={{
          padding: "12px 16px", marginBottom: 16,
          background: "rgba(255,107,157,0.08)", border: "1px solid rgba(255,107,157,0.3)",
          borderRadius: "var(--radius-md)", display: "flex", gap: 12, alignItems: "center"
        }}>
          <span style={{ fontSize: 16 }}>❌</span>
          <span style={{ fontSize: 13, color: "var(--accent-tertiary)" }}>{apiError}</span>
          <button style={{ marginLeft: "auto", background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)" }} onClick={() => setApiError(null)}>✕</button>
        </div>
      )}

      <div className="two-col">
        {/* Left — main settings */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Model selector */}
          <div className="card">
            <label className="form-label" style={{ display: "block", marginBottom: 8 }}>
              🧠 AI Model
            </label>
            <div style={{ position: "relative" }}>
              <select
                className="input select"
                value={selectedModel.id}
                onChange={(e) => {
                  const m = modelOptions.find((o) => o.id === e.target.value);
                  if (m) setSelectedModel(m);
                }}
              >
                {modelOptions.map((m) => (
                  <option key={m.id} value={m.id}>{m.label} — {m.vram} VRAM</option>
                ))}
              </select>
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
              <span className={`tag ${selectedModel.type === "video" ? "tag-purple" : selectedModel.type === "image" ? "tag-cyan" : "tag-green"}`}>
                {selectedModel.type === "video" ? <Film size={10} /> : selectedModel.type === "image" ? <Image size={10} /> : <Music size={10} />}
                {selectedModel.type}
              </span>
              <span className="tag tag-orange">⚡ {selectedModel.vram} VRAM</span>
            </div>
          </div>

          {/* Prompt */}
          <div className="card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <label className="form-label">✍️ Prompt</label>
              <div style={{ display: "flex", gap: 6 }}>
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => setEnhancePrompt(!enhancePrompt)}
                  style={{ color: enhancePrompt ? "var(--accent-primary-light)" : "var(--text-muted)" }}
                >
                  <Wand2 size={12} /> Enhance
                </button>
                <button className="btn btn-ghost btn-sm">
                  <Shuffle size={12} /> Random
                </button>
              </div>
            </div>
            <textarea
              className="input textarea"
              placeholder="Describe what you want to generate... e.g. 'A cinematic shot of a futuristic city at night, neon lights reflecting on rain-soaked streets, epic drone shot'"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              style={{ minHeight: 120, lineHeight: 1.7 }}
            />
            <div style={{ marginTop: 12 }}>
              <label className="form-label" style={{ marginBottom: 6 }}>Negative Prompt</label>
              <textarea
                className="input textarea"
                placeholder="What to avoid... e.g. blurry, watermark, text, low quality"
                value={negativePrompt}
                onChange={(e) => setNegativePrompt(e.target.value)}
                style={{ minHeight: 60, lineHeight: 1.6 }}
              />
            </div>
          </div>

          {/* Media upload */}
          <div className="card">
            <label className="form-label" style={{ marginBottom: 10 }}>📎 Input Media (optional)</label>
            <div style={{
              border: "2px dashed var(--border-light)", borderRadius: "var(--radius-md)",
              padding: "28px", textAlign: "center", cursor: "pointer", transition: "all 0.2s ease"
            }}
              onMouseOver={(e) => { (e.currentTarget as HTMLElement).style.borderColor = "var(--accent-primary)"; (e.currentTarget as HTMLElement).style.background = "rgba(108,93,211,0.05)"; }}
              onMouseOut={(e) => { (e.currentTarget as HTMLElement).style.borderColor = "var(--border-light)"; (e.currentTarget as HTMLElement).style.background = ""; }}
            >
              <Upload size={28} color="var(--text-muted)" style={{ margin: "0 auto 8px" }} />
              <p style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 4 }}>Drop image/video here or click to upload</p>
              <p style={{ fontSize: 11, color: "var(--text-muted)" }}>PNG, JPG, MP4 • Max 2GB</p>
            </div>
          </div>

          {/* Tabs for settings */}
          <div className="card">
            <div className="tabs">
              {(["basic", "advanced", "lora"] as const).map((tab) => (
                <button
                  key={tab}
                  className={`tab ${activeTab === tab ? "active" : ""}`}
                  onClick={() => setActiveTab(tab)}
                  style={{ background: "none", border: "none", cursor: "pointer", fontFamily: "inherit" }}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>

            {activeTab === "basic" && (
              <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                <div className="form-group">
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <label className="form-label">Resolution</label>
                  </div>
                  <select className="input select" value={resolution} onChange={(e) => setResolution(e.target.value)}>
                    {resolutions.map((r) => <option key={r}>{r}</option>)}
                  </select>
                </div>

                {selectedModel.type === "video" && (
                  <div className="form-group">
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                      <label className="form-label">Duration</label>
                      <span style={{ fontSize: 13, color: "var(--accent-primary-light)", fontWeight: 600 }}>{duration}s</span>
                    </div>
                    <input type="range" className="slider" min={1} max={30} value={duration} onChange={(e) => setDuration(+e.target.value)} />
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "var(--text-muted)" }}>
                      <span>1s</span><span>30s</span>
                    </div>
                  </div>
                )}

                <div className="form-group">
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <label className="form-label">Inference Steps</label>
                    <span style={{ fontSize: 13, color: "var(--accent-primary-light)", fontWeight: 600 }}>{steps}</span>
                  </div>
                  <input type="range" className="slider" min={1} max={50} value={steps} onChange={(e) => setSteps(+e.target.value)} />
                </div>

                <div className="form-group">
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <label className="form-label">Guidance Scale (CFG)</label>
                    <span style={{ fontSize: 13, color: "var(--accent-primary-light)", fontWeight: 600 }}>{guidance}</span>
                  </div>
                  <input type="range" className="slider" min={1} max={20} step={0.5} value={guidance} onChange={(e) => setGuidance(+e.target.value)} />
                </div>
              </div>
            )}

            {activeTab === "advanced" && (
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <div className="form-group">
                  <label className="form-label">Seed</label>
                  <div style={{ display: "flex", gap: 8 }}>
                    <input
                      type="number"
                      className="input"
                      value={seed}
                      onChange={(e) => setSeed(+e.target.value)}
                      placeholder="-1 (random)"
                      style={{ flex: 1 }}
                    />
                    <button className="btn btn-secondary" onClick={() => setSeed(-1)}>Random</button>
                    <button className="btn btn-secondary" onClick={() => setSeed(Math.floor(Math.random() * 2147483647))}>🎲</button>
                  </div>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div className="form-label">Prompt Enhancer</div>
                    <div className="form-hint">Use Deepy AI to expand your prompt</div>
                  </div>
                  <div
                    className={`toggle ${enhancePrompt ? "on" : ""}`}
                    onClick={() => setEnhancePrompt(!enhancePrompt)}
                  />
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div className="form-label">Sliding Window</div>
                    <div className="form-hint">Enable for long video generation</div>
                  </div>
                  <div className="toggle" />
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div className="form-label">Sage Attention</div>
                    <div className="form-hint">Faster generation (requires kernel)</div>
                  </div>
                  <div className="toggle on" />
                </div>
              </div>
            )}

            {activeTab === "lora" && (
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>Active LoRAs</span>
                  <button className="btn btn-secondary btn-sm"><Plus size={12} /> Add LoRA</button>
                </div>
                <div style={{
                  padding: 24, textAlign: "center", border: "2px dashed var(--border)",
                  borderRadius: "var(--radius-sm)", color: "var(--text-muted)", fontSize: 13
                }}>
                  No LoRAs loaded. Click &quot;Add LoRA&quot; to apply custom styles.
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right — actions & preview */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Generate button */}
          <div className="card card-glow" style={{ background: "linear-gradient(135deg, rgba(108,93,211,0.12), rgba(0,212,255,0.06))" }}>
            <button
              className="btn btn-primary btn-lg"
              style={{ width: "100%", justifyContent: "center", fontSize: 16 }}
              onClick={handleGenerate}
              disabled={isGenerating || !prompt.trim()}
            >
              {isGenerating ? (
                <><Sliders size={18} style={{ animation: "spin 1s linear infinite" }} /> Generating...</>
              ) : (
                <><Play size={18} fill="white" /> Generate</>
              )}
            </button>

            {isGenerating && (
              <div style={{ marginTop: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <span style={{ fontSize: 12, color: "var(--text-muted)" }}>Step {Math.round(progress * steps / 100)} / {steps}</span>
                  <span style={{ fontSize: 12, color: "var(--accent-primary-light)", fontWeight: 700 }}>{Math.round(progress)}%</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${Math.min(progress, 100)}%` }} />
                </div>
              </div>
            )}

            <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
              <button className="btn btn-secondary" style={{ flex: 1 }} disabled={isGenerating}>
                Add to Queue
              </button>
              <button className="btn btn-icon" disabled={isGenerating}>
                <Settings2 size={15} />
              </button>
            </div>
          </div>

          {/* Output preview */}
          <div className="card">
            <div className="section-title mb-4">Output Preview</div>
            <div style={{
              aspectRatio: "16/9", background: "var(--bg-elevated)",
              borderRadius: "var(--radius-md)", border: "2px dashed var(--border)",
              display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10
            }}>
              {progress === 100 ? (
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 32, marginBottom: 8 }}>🎬</div>
                  <p style={{ fontSize: 13, color: "var(--accent-green)", fontWeight: 600 }}>Generation Complete!</p>
                  <p style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 4 }}>Click to view in Gallery</p>
                </div>
              ) : isGenerating ? (
                <div style={{ textAlign: "center" }}>
                  <div style={{ width: 48, height: 48, border: "3px solid var(--border-light)", borderTopColor: "var(--accent-primary)", borderRadius: "50%", animation: "spin 1s linear infinite", margin: "0 auto 12px" }} />
                  <p style={{ fontSize: 13, color: "var(--text-muted)" }}>Generating...</p>
                </div>
              ) : (
                <>
                  <Film size={36} color="var(--text-muted)" opacity={0.4} />
                  <p style={{ fontSize: 12, color: "var(--text-muted)" }}>Your output will appear here</p>
                </>
              )}
            </div>
          </div>

          {/* Tips */}
          <div className="card" style={{ background: "rgba(0,212,255,0.04)", borderColor: "rgba(0,212,255,0.2)" }}>
            <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
              <Info size={14} color="var(--accent-secondary)" style={{ flexShrink: 0, marginTop: 1 }} />
              <span style={{ fontSize: 12, fontWeight: 700, color: "var(--accent-secondary)" }}>Pro Tips</span>
            </div>
            <ul style={{ fontSize: 12, color: "var(--text-secondary)", lineHeight: 1.7, paddingLeft: 16 }}>
              <li>Use cinematic language for better results</li>
              <li>Enable Sage Attention for 30% faster gen</li>
              <li>Try &quot;Enhance Prompt&quot; with Deepy AI</li>
              <li>Use sliding window for videos &gt;10s</li>
            </ul>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
