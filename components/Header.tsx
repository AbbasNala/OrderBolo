"use client";

import React from "react";
import { UtensilsCrossed, Mic, BookOpen, RotateCcw, Monitor, FileText } from "lucide-react";

interface HeaderProps {
  activeTab: "terminal" | "kds" | "billing";
  setActiveTab: (tab: "terminal" | "kds" | "billing") => void;
  onOpenGuide: () => void;
  onResetData: () => void;
  activeTicketCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  onOpenGuide,
  onResetData,
  activeTicketCount,
}) => {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        {/* Brand & Tagline */}
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white shadow-md shadow-emerald-500/20">
            <UtensilsCrossed className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black tracking-tight text-slate-900 sm:text-2xl">
                Order<span className="text-emerald-600">Bolo</span>
              </h1>
              <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700 border border-emerald-200">
                <Mic className="h-3 w-3 text-emerald-600 animate-pulse" />
                Wispr Flow Powered
              </span>
            </div>
            <p className="text-xs text-slate-500 hidden md:block">
              Voice-First Order-to-KOT &amp; Real-Time GST Billing for Indian Cafes
            </p>
          </div>
        </div>

        {/* Action Controls & Demo Helpers */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={onOpenGuide}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition shadow-sm"
            title="Open 90s Judge Demo Flow"
          >
            <BookOpen className="h-3.5 w-3.5 text-emerald-600" />
            <span className="hidden sm:inline">Demo Script</span>
          </button>

          <button
            onClick={onResetData}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-2 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-rose-600 transition shadow-sm"
            title="Reset All Demo Data"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden lg:inline text-xs">Reset</span>
          </button>
        </div>
      </div>

      {/* Mobile Tab Switcher (Visible on screens < lg) */}
      <div className="grid grid-cols-3 border-t border-slate-200 bg-slate-50/80 p-1 text-center lg:hidden">
        <button
          onClick={() => setActiveTab("terminal")}
          className={`flex items-center justify-center gap-1.5 py-2 text-xs font-bold rounded-lg transition ${
            activeTab === "terminal"
              ? "bg-white text-emerald-700 shadow-sm border border-slate-200"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <Mic className="h-3.5 w-3.5 text-emerald-600" />
          <span>Waiter Mic</span>
        </button>

        <button
          onClick={() => setActiveTab("kds")}
          className={`flex items-center justify-center gap-1.5 py-2 text-xs font-bold rounded-lg transition relative ${
            activeTab === "kds"
              ? "bg-white text-emerald-700 shadow-sm border border-slate-200"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <Monitor className="h-3.5 w-3.5 text-amber-600" />
          <span>Kitchen KDS</span>
          {activeTicketCount > 0 && (
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white">
              {activeTicketCount}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab("billing")}
          className={`flex items-center justify-center gap-1.5 py-2 text-xs font-bold rounded-lg transition ${
            activeTab === "billing"
              ? "bg-white text-emerald-700 shadow-sm border border-slate-200"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <FileText className="h-3.5 w-3.5 text-blue-600" />
          <span>GST Billing</span>
        </button>
      </div>
    </header>
  );
};
