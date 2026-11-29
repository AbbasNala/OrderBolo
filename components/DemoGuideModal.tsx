"use client";

import React from "react";
import { X, Mic, AlertTriangle, Layers, CheckCircle2, Play } from "lucide-react";

interface DemoGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectUtterance: (text: string) => void;
}

export const DemoGuideModal: React.FC<DemoGuideModalProps> = ({
  isOpen,
  onClose,
  onSelectUtterance,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition"
          aria-label="Close"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2 mb-2">
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
            Round 2 Hackathon Blueprint
          </span>
          <span className="text-xs text-slate-500 font-medium">90-Second Judge Demo Flow</span>
        </div>

        <h2 className="text-2xl font-black text-slate-900 mb-2">
          OrderBolo Demo Walkthrough & Checklist
        </h2>
        <p className="text-sm text-slate-600 mb-6">
          Follow this 4-step sequence during your judge presentation or video recording to highlight Wispr Flow integration, Hinglish parsing, out-of-stock edge cases, and real-time dual dispatch.
        </p>

        <div className="space-y-4">
          {/* Step 1 */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-white font-bold text-sm">
                1
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <Mic className="h-4 w-4 text-emerald-600" />
                  Show Wispr Flow Voice Capture Live
                </h3>
                <p className="text-xs text-slate-600 mt-1">
                  Click inside the input box and speak using Wispr Flow (or use the built-in microphone button). The transcript auto-streams directly into the box.
                </p>
              </div>
            </div>
          </div>

          {/* Step 2 */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-500 text-white font-bold text-sm">
                2
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <Layers className="h-4 w-4 text-amber-600" />
                  Demonstrate Hinglish & Cooking Modifiers
                </h3>
                <p className="text-xs text-slate-600 mt-1">
                  Say quantities like &apos;ek&apos;, &apos;do&apos; and modifiers like &apos;extra crispy&apos; or &apos;grilled&apos;. OrderBolo maps them to structured SKUs with amber modifier tags.
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button
                    onClick={() => {
                      onSelectUtterance("Table 3 wants two masala dosa, one filter coffee, and make the dosa extra crispy.");
                      onClose();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1 text-xs font-medium text-slate-700 border border-slate-300 hover:bg-slate-100 hover:border-slate-400"
                  >
                    <Play className="h-3 w-3 text-emerald-600" /> Try: Table 3 Two Masala Dosa Extra Crispy
                  </button>
                  <button
                    onClick={() => {
                      onSelectUtterance("Table 5 ek paneer tikka sandwich grilled aur do cold coffee.");
                      onClose();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1 text-xs font-medium text-slate-700 border border-slate-300 hover:bg-slate-100 hover:border-slate-400"
                  >
                    <Play className="h-3 w-3 text-amber-600" /> Try: Table 5 Hinglish Paneer Tikka
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Step 3 */}
          <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-4">
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-rose-600 text-white font-bold text-sm">
                3
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-rose-950 text-sm flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-rose-600" />
                  Trigger Out-of-Stock Edge Case (Chicken Biryani)
                </h3>
                <p className="text-xs text-rose-900 mt-1">
                  Chicken Biryani is pre-set to <strong>Sold Out</strong>. When ordered, hear the browser Web Audio warning chime, view the red alert banner, and click &apos;Remove Item&apos; in one tap!
                </p>
                <div className="mt-2">
                  <button
                    onClick={() => {
                      onSelectUtterance("Table 2 one chicken biryani and one butter naan.");
                      onClose();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1 text-xs font-medium text-rose-700 border border-rose-300 hover:bg-rose-100"
                  >
                    <Play className="h-3 w-3 text-rose-600" /> Try: Table 2 Biryani (Sold Out Alert)
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Step 4 */}
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-white font-bold text-sm">
                4
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-emerald-950 text-sm flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Show Simultaneous Dual-Pane Dispatch
                </h3>
                <p className="text-xs text-emerald-900 mt-1">
                  Tap <strong>&apos;Confirm &amp; Send to Kitchen&apos;</strong>. Point out how the KOT ticket appears in the Kitchen Display Screen (Center) while the GST Bill updates in the Table Drawer (Right) at the exact same instant!
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            onClick={onClose}
            className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-slate-800 transition"
          >
            Got it, Let&apos;s Demo!
          </button>
        </div>
      </div>
    </div>
  );
};
