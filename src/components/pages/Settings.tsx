"use client";
import { useState } from "react";
import { Save, RefreshCw, ExternalLink, Cpu, Folder, Globe, Bell, Shield, Palette, Server, ChevronRight, Info, Check } from "lucide-react";

const tabs = [
  { id: "general", label: "General", icon: Server },
  { id: "gpu", label: "GPU / Hardware", icon: Cpu },
  { id: "paths", label: "Paths", icon: Folder },
  { id: "network", label: "Network", icon: Globe },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "appearance", label: "Appearance", icon: Palette },
];

export default function Settings() {
  const [activeTab, setActiveTab] = useState("general");
  const [saved, setSaved] = useState(false);

  // General settings
  const [port, setPort] = useState("7860");
  const [host, setHost] = useState("0.0.0.0");
  const [autoLaunch, setAutoLaunch] = useState(true);
  const [queueWorkers, setQueueWorkers] = useState(1);
  const [outputFormat, setOutputFormat] = useState("mp4");

  // GPU settings
  const [gpuProfile, setGpuProfile] = useState("RTX_40");
  const [attention, setAttention] = useState("sage");
  const [vramLimit, setVramLimit] = useState(20);
  const [enableQuantization, setEnableQuantization] = useState(true);
  const [fp8Mode, setFp8Mode] = useState(false);

  // Paths
  const [outputDir, setOutputDir] = useState("D:\\AI_Video_Generator\\Wan2GP\\outputs");
  const [modelDir, setModelDir] = useState("D:\\AI_Video_Generator\\Wan2GP\\models");

  // Notifications
  const [discordWebhook, setDiscordWebhook] = useState("");
  const [telegramToken, setTelegramToken] = useState("");
  const [notifyOnComplete, setNotifyOnComplete] = useState(true);
  const [notifyOnFail, setNotifyOnFail] = useState(true);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="animate-in">
      <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h1 className="page-title">
            <span className="text-gradient">Settings</span>
          </h1>
          <p className="page-description">Configure WanGP backend and studio preferences.</p>
        </div>
        <button
          className={`btn ${saved ? "btn-secondary" : "btn-primary"}`}
          onClick={handleSave}
          style={{ gap: 8 }}
        >
          {saved ? <><Check size={15} /> Saved!</> : <><Save size={15} /> Save Changes</>}
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "200px 1fr", gap: 24 }}>
        {/* Sidebar tabs */}
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                className={`nav-item ${activeTab === tab.id ? "active" : ""}`}
                onClick={() => setActiveTab(tab.id)}
                style={{ justifyContent: "flex-start", border: "none", cursor: "pointer", width: "100%" }}
              >
                <Icon size={15} className="nav-item-icon" />
                {tab.label}
              </button>
            );
          })}

          <div className="divider" />

          <a
            href="http://localhost:7860"
            target="_blank"
            rel="noopener noreferrer"
            className="nav-item"
          >
            <ExternalLink size={15} className="nav-item-icon" />
            Open WanGP UI
          </a>
        </div>

        {/* Tab content */}
        <div className="card" style={{ minHeight: 500 }}>
          {activeTab === "general" && (
            <div>
              <div style={{ marginBottom: 24, paddingBottom: 16, borderBottom: "1px solid var(--border)" }}>
                <div style={{ fontSize: 16, fontWeight: 700, color: "var(--text-primary)", marginBottom: 4 }}>General Settings</div>
                <div style={{ fontSize: 12, color: "var(--text-muted)" }}>Core WanGP configuration</div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                  <div className="form-group">
                    <label className="form-label">Server Host</label>
                    <input className="input" value={host} onChange={(e) => setHost(e.target.value)} placeholder="0.0.0.0" />
                    <span className="form-hint">Use 0.0.0.0 for network access, 127.0.0.1 for local only</span>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Server Port</label>
                    <input className="input" value={port} onChange={(e) => setPort(e.target.value)} placeholder="7860" type="number" />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Output Format</label>
                  <select className="input select" value={outputFormat} onChange={(e) => setOutputFormat(e.target.value)}>
                    <option value="mp4">MP4 (H.264)</option>
                    <option value="mp4-h265">MP4 (H.265)</option>
                    <option value="webm">WebM</option>
                    <option value="gif">GIF</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Queue Workers</label>
                  <input className="input" value={queueWorkers} onChange={(e) => setQueueWorkers(+e.target.value)} type="number" min={1} max={4} />
                  <span className="form-hint">Number of concurrent generation workers (recommended: 1)</span>
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div className="form-label">Auto-launch browser on start</div>
                    <div className="form-hint">Opens WanGP UI automatically when server starts</div>
                  </div>
                  <div className={`toggle ${autoLaunch ? "on" : ""}`} onClick={() => setAutoLaunch(!autoLaunch)} />
                </div>
              </div>
            </div>
          )}

          {activeTab === "gpu" && (
            <div>
              <div style={{ marginBottom: 24, paddingBottom: 16, borderBottom: "1px solid var(--border)" }}>
                <div style={{ fontSize: 16, fontWeight: 700, color: "var(--text-primary)", marginBottom: 4 }}>GPU / Hardware</div>
                <div style={{ fontSize: 12, color: "var(--text-muted)" }}>Memory, attention and quantization settings</div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                <div className="form-group">
                  <label className="form-label">GPU Profile</label>
                  <select className="input select" value={gpuProfile} onChange={(e) => setGpuProfile(e.target.value)}>
                    <option value="GTX_10">GTX 10xx (legacy)</option>
                    <option value="RTX_20">RTX 20xx</option>
                    <option value="RTX_30">RTX 30xx</option>
                    <option value="RTX_40">RTX 40xx</option>
                    <option value="RTX_50">RTX 50xx</option>
                    <option value="AMD_GFX110X">AMD RDNA 3</option>
                    <option value="AMD_GFX1201">AMD RDNA 4</option>
                    <option value="MPS">Apple Silicon (MPS)</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Attention Mechanism</label>
                  <select className="input select" value={attention} onChange={(e) => setAttention(e.target.value)}>
                    <option value="sdpa">SDPA (default)</option>
                    <option value="sage">Sage Attention v2 (faster)</option>
                    <option value="flash">Flash Attention 2</option>
                    <option value="sparge">Sparge Attention</option>
                  </select>
                  <span className="form-hint">Sage Attention provides ~30% speedup on compatible GPUs</span>
                </div>

                <div className="form-group">
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                    <label className="form-label">VRAM Limit</label>
                    <span style={{ fontSize: 13, fontWeight: 700, color: "var(--accent-primary-light)" }}>{vramLimit} GB</span>
                  </div>
                  <input type="range" className="slider" min={4} max={80} value={vramLimit} onChange={(e) => setVramLimit(+e.target.value)} />
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "var(--text-muted)", marginTop: 4 }}>
                    <span>4 GB</span><span>80 GB</span>
                  </div>
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div className="form-label">INT8 / FP8 Quantization</div>
                    <div className="form-hint">Reduces VRAM usage by ~40% with minimal quality loss</div>
                  </div>
                  <div className={`toggle ${enableQuantization ? "on" : ""}`} onClick={() => setEnableQuantization(!enableQuantization)} />
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div className="form-label">NV FP4 Mode</div>
                    <div className="form-hint">RTX 50xx only — maximum speed with Nunchaku kernels</div>
                  </div>
                  <div className={`toggle ${fp8Mode ? "on" : ""}`} onClick={() => setFp8Mode(!fp8Mode)} />
                </div>

                <div className="card" style={{ background: "rgba(0,229,160,0.05)", borderColor: "rgba(0,229,160,0.2)", padding: 14 }}>
                  <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 6 }}>
                    <Cpu size={14} color="var(--accent-green)" />
                    <span style={{ fontSize: 13, fontWeight: 700, color: "var(--accent-green)" }}>Detected Hardware</span>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                    {[
                      { label: "GPU", value: "NVIDIA RTX 4090" },
                      { label: "VRAM", value: "24 GB GDDR6X" },
                      { label: "CUDA", value: "12.8" },
                      { label: "Driver", value: "576.02" },
                    ].map(({ label, value }) => (
                      <div key={label} style={{ fontSize: 12 }}>
                        <span style={{ color: "var(--text-muted)" }}>{label}: </span>
                        <span style={{ color: "var(--text-primary)", fontWeight: 600 }}>{value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "paths" && (
            <div>
              <div style={{ marginBottom: 24, paddingBottom: 16, borderBottom: "1px solid var(--border)" }}>
                <div style={{ fontSize: 16, fontWeight: 700, color: "var(--text-primary)", marginBottom: 4 }}>File Paths</div>
                <div style={{ fontSize: 12, color: "var(--text-muted)" }}>Where WanGP stores models and outputs</div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {[
                  { label: "Output Directory", value: outputDir, setter: setOutputDir, hint: "Where generated files are saved" },
                  { label: "Model Directory", value: modelDir, setter: setModelDir, hint: "Where model checkpoints are stored" },
                  { label: "Cache Directory", value: "C:\\Users\\SCS\\.cache\\huggingface", setter: () => {}, hint: "HuggingFace model cache" },
                  { label: "LoRA Directory", value: outputDir + "\\loras", setter: () => {}, hint: "Custom LoRA files location" },
                ].map(({ label, value, setter, hint }) => (
                  <div key={label} className="form-group">
                    <label className="form-label">{label}</label>
                    <div style={{ display: "flex", gap: 8 }}>
                      <input className="input" value={value} onChange={(e) => setter(e.target.value)} style={{ flex: 1, fontFamily: "monospace", fontSize: 12 }} />
                      <button className="btn btn-secondary btn-sm"><Folder size={12} /></button>
                    </div>
                    <span className="form-hint">{hint}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "network" && (
            <div>
              <div style={{ marginBottom: 24, paddingBottom: 16, borderBottom: "1px solid var(--border)" }}>
                <div style={{ fontSize: 16, fontWeight: 700, color: "var(--text-primary)", marginBottom: 4 }}>Network & API</div>
                <div style={{ fontSize: 12, color: "var(--text-muted)" }}>Configure API access and remote connections</div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                <div style={{ padding: 14, background: "rgba(108,93,211,0.08)", border: "1px solid rgba(108,93,211,0.2)", borderRadius: "var(--radius-sm)" }}>
                  <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8 }}>
                    <Info size={14} color="var(--accent-primary-light)" />
                    <span style={{ fontSize: 13, fontWeight: 600, color: "var(--accent-primary-light)" }}>WanGP MCP Server</span>
                  </div>
                  <p style={{ fontSize: 12, color: "var(--text-secondary)", lineHeight: 1.6, marginBottom: 10 }}>
                    Start the MCP server to allow external agents and Claude to control WanGP generation.
                  </p>
                  <code style={{ fontSize: 11, color: "var(--accent-secondary)", background: "var(--bg-base)", padding: "6px 10px", borderRadius: 4, display: "block" }}>
                    python wgp.py --mcp --output-dir ./outputs
                  </code>
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div className="form-label">Enable WanGP API</div>
                    <div className="form-hint">REST API for programmatic access</div>
                  </div>
                  <div className="toggle on" />
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div className="form-label">Share (Gradio)</div>
                    <div className="form-hint">Create public tunnel URL via Gradio</div>
                  </div>
                  <div className="toggle" />
                </div>
              </div>
            </div>
          )}

          {activeTab === "notifications" && (
            <div>
              <div style={{ marginBottom: 24, paddingBottom: 16, borderBottom: "1px solid var(--border)" }}>
                <div style={{ fontSize: 16, fontWeight: 700, color: "var(--text-primary)", marginBottom: 4 }}>Notifications</div>
                <div style={{ fontSize: 12, color: "var(--text-muted)" }}>Apprise destinations and alert preferences</div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                <div className="form-group">
                  <label className="form-label">Discord Webhook URL</label>
                  <input className="input" placeholder="https://discord.com/api/webhooks/..." value={discordWebhook} onChange={(e) => setDiscordWebhook(e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Telegram Bot Token</label>
                  <input className="input" placeholder="1234567890:ABCdef..." value={telegramToken} onChange={(e) => setTelegramToken(e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">ntfy.sh Topic</label>
                  <input className="input" placeholder="my_unique_topic" />
                  <span className="form-hint">Enter your ntfy topic name to get push notifications on any device</span>
                </div>

                <div className="divider" />

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div className="form-label">Notify on Job Complete</div>
                    <div className="form-hint">Send alert when generation finishes</div>
                  </div>
                  <div className={`toggle ${notifyOnComplete ? "on" : ""}`} onClick={() => setNotifyOnComplete(!notifyOnComplete)} />
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div className="form-label">Notify on Job Failure</div>
                    <div className="form-hint">Send alert when generation fails</div>
                  </div>
                  <div className={`toggle ${notifyOnFail ? "on" : ""}`} onClick={() => setNotifyOnFail(!notifyOnFail)} />
                </div>
              </div>
            </div>
          )}

          {activeTab === "appearance" && (
            <div>
              <div style={{ marginBottom: 24, paddingBottom: 16, borderBottom: "1px solid var(--border)" }}>
                <div style={{ fontSize: 16, fontWeight: 700, color: "var(--text-primary)", marginBottom: 4 }}>Appearance</div>
                <div style={{ fontSize: 12, color: "var(--text-muted)" }}>Customize the look of WanGP Studio</div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <div className="form-group">
                  <label className="form-label">Accent Color</label>
                  <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
                    {["#6c5dd3", "#00d4ff", "#ff6b9d", "#00e5a0", "#ff8c42", "#ffd166", "#c084fc"].map((c) => (
                      <div
                        key={c}
                        style={{
                          width: 30, height: 30, borderRadius: "50%", background: c, cursor: "pointer",
                          border: c === "#6c5dd3" ? "3px solid white" : "3px solid transparent",
                          transition: "transform 0.2s ease"
                        }}
                        onMouseOver={(e) => { (e.currentTarget as HTMLElement).style.transform = "scale(1.15)"; }}
                        onMouseOut={(e) => { (e.currentTarget as HTMLElement).style.transform = ""; }}
                      />
                    ))}
                  </div>
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div className="form-label">Ambient Orbs</div>
                    <div className="form-hint">Show background glow orbs</div>
                  </div>
                  <div className="toggle on" />
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div className="form-label">Animations</div>
                    <div className="form-hint">Enable micro-animations and transitions</div>
                  </div>
                  <div className="toggle on" />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
