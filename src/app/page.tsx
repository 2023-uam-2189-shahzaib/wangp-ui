"use client";
import { useState } from "react";
import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";
import Dashboard from "@/components/pages/Dashboard";
import Generate from "@/components/pages/Generate";
import Models from "@/components/pages/Models";
import Gallery from "@/components/pages/Gallery";
import Queue from "@/components/pages/Queue";
import Plugins from "@/components/pages/Plugins";
import Settings from "@/components/pages/Settings";

export type PageId = "dashboard" | "generate" | "models" | "gallery" | "queue" | "plugins" | "settings";

// System info — detected at runtime
export const SYSTEM_INFO = {
  hasGPU: false,        // Intel Iris Xe — no CUDA
  gpuName: "Intel Iris Xe Graphics",
  wangpRoot: "D:\\AI_Video_Generator\\Wan2GP",
  outputDir: "D:\\AI_Video_Generator\\Wan2GP\\outputs",
  wangpUrl: "http://localhost:7860",
};

export default function Home() {
  const [activePage, setActivePage] = useState<PageId>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const renderPage = () => {
    switch (activePage) {
      case "dashboard": return <Dashboard onNavigate={setActivePage} />;
      case "generate":  return <Generate />;
      case "models":    return <Models />;
      case "gallery":   return <Gallery />;
      case "queue":     return <Queue />;
      case "plugins":   return <Plugins />;
      case "settings":  return <Settings />;
      default:          return <Dashboard onNavigate={setActivePage} />;
    }
  };

  return (
    <div className="app-layout">
      <div className="hero-bg">
        <div className="hero-orb hero-orb-1" />
        <div className="hero-orb hero-orb-2" />
        <div className="hero-orb hero-orb-3" />
      </div>
      <Sidebar activePage={activePage} onNavigate={setActivePage} isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="main-content">
        <Topbar activePage={activePage} onMenuToggle={() => setSidebarOpen(!sidebarOpen)} />
        <main className="page-content">{renderPage()}</main>
      </div>
    </div>
  );
}
