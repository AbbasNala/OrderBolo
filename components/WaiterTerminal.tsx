"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Mic,
  MicOff,
  Sparkles,
  Send,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  Play,
  RotateCcw,
  Plus,
  Minus,
  Radio,
  Globe,
  Sparkle,
} from "lucide-react";
import { MenuItem, ParsedOrderItem, ParsedOrderResponse } from "@/lib/types";
import { playAlertBeep, playSuccessChime } from "@/lib/sound";
import { normalizeSpokenTranscript } from "@/lib/parser";

interface WaiterTerminalProps {
  menu: MenuItem[];
  onConfirmOrder: (table: string, items: ParsedOrderItem[]) => void;
  externalUtterance?: string;
  onClearExternalUtterance?: () => void;
}

export const WaiterTerminal: React.FC<WaiterTerminalProps> = ({
  menu,
  onConfirmOrder,
  externalUtterance,
  onClearExternalUtterance,
}) => {
  const [transcript, setTranscript] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [parsedOrder, setParsedOrder] = useState<ParsedOrderResponse | null>(null);
  const [selectedTable, setSelectedTable] = useState<string | null>(null);
  const [outOfStockItem, setOutOfStockItem] = useState<ParsedOrderItem | null>(null);
  const [showTablePrompt, setShowTablePrompt] = useState(false);

  // Active Voice Mode: "wispr-desktop" | "browser-mic"
  const [voiceMode, setVoiceMode] = useState<"browser-mic" | "wispr-desktop">("browser-mic");

  const inputRef = useRef<HTMLTextAreaElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);
  const parseDebounceTimer = useRef<NodeJS.Timeout | null>(null);

  // Quick test sample pills from Round 2 Blueprint
  const sampleUtterances = [
    {
      id: 1,
      label: "Sample 1: Crispy Dosa & Filter Coffee",
      text: "Table 3 wants two masala dosa, one filter coffee, and make the dosa extra crispy.",
      badge: "Modifiers",
      badgeColor: "bg-amber-100 text-amber-800",
    },
    {
      id: 2,
      label: "Sample 2: Hinglish Sandwich & Cold Coffee",
      text: "Table 5 ek paneer tikka sandwich grilled aur do cold coffee.",
      badge: "Hinglish",
      badgeColor: "bg-purple-100 text-purple-800",
    },
    {
      id: 3,
      label: "Sample 3: Biryani Out of Stock",
      text: "Table 2 one chicken biryani and one butter naan.",
      badge: "Sold Out Alert",
      badgeColor: "bg-rose-100 text-rose-800",
    },
  ];

  // Sync external utterance if clicked from Demo Guide Modal
  useEffect(() => {
    if (externalUtterance) {
      setTranscript(externalUtterance);
      if (onClearExternalUtterance) onClearExternalUtterance();
      handleParse(externalUtterance);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalUtterance]);

  // Setup Web Speech API with real-time Indian English / Hinglish normalizer
  useEffect(() => {
    if (typeof window !== "undefined") {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = "en-IN"; // English (India)

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        recognition.onresult = (event: any) => {
          let currentTranscript = "";
          for (let i = 0; i < event.results.length; i++) {
            currentTranscript += event.results[i][0].transcript + " ";
          }
          const raw = currentTranscript.trim();
          // Apply phonetic corrections live (e.g. "dough filter coffee" -> "do filter coffee")
          const normalized = normalizeSpokenTranscript(raw);
          setTranscript(normalized);

          // Auto-trigger parse after 600ms silence
          if (parseDebounceTimer.current) clearTimeout(parseDebounceTimer.current);
          parseDebounceTimer.current = setTimeout(() => {
            if (normalized) {
              handleParse(normalized);
            }
          }, 600);
        };

        recognition.onerror = (event: { error: string }) => {
          console.warn("Speech recognition error:", event.error);
          setIsListening(false);
        };

        recognition.onend = () => {
          setIsListening(false);
        };

        recognitionRef.current = recognition;
      }
    }
  }, []);

  const handleToggleMic = () => {
    setVoiceMode("browser-mic");

    if (isListening) {
      // STOP listening
      setIsListening(false);
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      if (transcript.trim()) {
        handleParse(transcript);
      }
    } else {
      // START listening
      if (!recognitionRef.current) {
        alert("Browser speech recognition is not supported in this browser. You can type directly or dictate using the Wispr Flow desktop app!");
        return;
      }
      try {
        setTranscript("");
        recognitionRef.current.start();
        setIsListening(true);
      } catch (e) {
        console.error("Mic start error:", e);
      }
    }
  };

  const handleParse = async (textToParse = transcript) => {
    const rawText = textToParse.trim();
    if (!rawText) return;

    // Check for voice shortcuts like "sample 2" or "sample 3" or phonetic cleanup
    const normalized = normalizeSpokenTranscript(rawText);
    setTranscript(normalized);

    setIsParsing(true);
    setOutOfStockItem(null);
    setShowTablePrompt(false);

    try {
      const res = await fetch("/api/parse-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript: normalized, menu }),
      });

      if (!res.ok) throw new Error("Failed to parse order");
      const data: ParsedOrderResponse = await res.json();

      setParsedOrder(data);
      if (data.table) {
        setSelectedTable(data.table);
        setShowTablePrompt(false);
      } else {
        setSelectedTable(null);
        setShowTablePrompt(true);
      }

      validateStock(data.items);
    } catch (err) {
      console.error("Parsing error:", err);
    } finally {
      setIsParsing(false);
    }
  };

  const validateStock = (items: ParsedOrderItem[]) => {
    const soldOutFound = items.find((orderItem) => {
      const menuItem = menu.find((m) => m.sku === orderItem.matched_sku);
      return menuItem && !menuItem.inStock;
    });

    if (soldOutFound) {
      setOutOfStockItem(soldOutFound);
      playAlertBeep();
    } else {
      setOutOfStockItem(null);
    }
  };

  const handleRemoveItem = (indexToRemove: number) => {
    if (!parsedOrder) return;
    const updatedItems = parsedOrder.items.filter((_, idx) => idx !== indexToRemove);
    const updatedOrder = { ...parsedOrder, items: updatedItems };
    setParsedOrder(updatedOrder);
    validateStock(updatedItems);
  };

  const handleUpdateQuantity = (index: number, delta: number) => {
    if (!parsedOrder) return;
    const updatedItems = [...parsedOrder.items];
    const newQty = updatedItems[index].quantity + delta;
    if (newQty <= 0) {
      handleRemoveItem(index);
      return;
    }
    updatedItems[index].quantity = newQty;
    setParsedOrder({ ...parsedOrder, items: updatedItems });
  };

  const handleConfirmAndSend = () => {
    const tableToUse = selectedTable || parsedOrder?.table;
    if (!tableToUse) {
      setShowTablePrompt(true);
      return;
    }

    if (!parsedOrder || parsedOrder.items.length === 0) return;

    const validItems = parsedOrder.items.filter((item) => {
      const menuItem = menu.find((m) => m.sku === item.matched_sku);
      return !menuItem || menuItem.inStock;
    });

    if (validItems.length === 0) {
      alert("No available items to send. Please add in-stock dishes.");
      return;
    }

    playSuccessChime();
    onConfirmOrder(tableToUse, validItems);

    setTranscript("");
    setParsedOrder(null);
    setSelectedTable(null);
    setOutOfStockItem(null);
    setShowTablePrompt(false);
  };

  const handleClear = () => {
    setTranscript("");
    setParsedOrder(null);
    setSelectedTable(null);
    setOutOfStockItem(null);
    setShowTablePrompt(false);
  };

  return (
    <div className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      {/* Terminal Title Bar */}
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-900 px-4 py-3 text-white">
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded-full bg-emerald-500 animate-pulse" />
          <span className="font-bold text-sm tracking-wide">WAITER VOICE TERMINAL</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="flex items-center gap-1 rounded bg-slate-800 px-2.5 py-0.5 text-[11px] font-mono text-emerald-400 border border-slate-700">
            <Radio className="h-3 w-3 animate-pulse text-emerald-400" />
            Voice AI Ready
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4 space-y-3.5 overflow-y-auto">
        {/* Voice Input Method Switcher */}
        <div className="rounded-xl border border-slate-200 bg-slate-50/90 p-2.5">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1">
              <Sparkle className="h-3.5 w-3.5 text-emerald-600" /> Voice Input Method
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => {
                  setVoiceMode("browser-mic");
                }}
                className={`flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold transition border ${
                  voiceMode === "browser-mic"
                    ? "bg-emerald-600 text-white border-emerald-700 shadow-sm"
                    : "bg-white text-slate-600 hover:bg-slate-100 border-slate-200"
                }`}
              >
                <Globe className="h-3 w-3" />
                <span>In-App Mic</span>
              </button>
              <button
                onClick={() => {
                  setVoiceMode("wispr-desktop");
                  if (inputRef.current) inputRef.current.focus();
                }}
                className={`flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold transition border ${
                  voiceMode === "wispr-desktop"
                    ? "bg-emerald-600 text-white border-emerald-700 shadow-sm"
                    : "bg-white text-slate-600 hover:bg-slate-100 border-slate-200"
                }`}
              >
                <Radio className="h-3 w-3" />
                <span>Wispr Flow App</span>
              </button>
            </div>
          </div>

          <p className="text-[11px] text-slate-500 mt-1 leading-snug">
            {voiceMode === "browser-mic"
              ? "🌐 In-App Mic with Indian accent normalizer: fixes 'dough' → 'do (2)', 'egg' → 'ek (1)', 'filer' → 'filter'."
              : "🎙️ Wispr Flow Desktop App: Click in the box and dictate using your global Wispr Flow hotkey (e.g. Fn)."}
          </p>
        </div>

        {/* Quick Sample Utterances Pills for instant demo */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Quick Test Utterances
            </span>
            <span className="text-[11px] text-slate-400">Click or say &ldquo;Sample 1/2/3&rdquo;</span>
          </div>
          <div className="space-y-1.5">
            {sampleUtterances.map((sample) => (
              <button
                key={sample.id}
                onClick={() => {
                  setTranscript(sample.text);
                  handleParse(sample.text);
                }}
                className="w-full text-left rounded-xl border border-slate-200 bg-slate-50/70 p-2.5 hover:bg-emerald-50/60 hover:border-emerald-300 transition group flex items-start gap-2"
              >
                <Play className="h-3.5 w-3.5 text-emerald-600 mt-0.5 shrink-0 group-hover:scale-110 transition" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-xs font-bold text-slate-800 group-hover:text-emerald-950">
                      {sample.label}
                    </span>
                    <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded ${sample.badgeColor}`}>
                      {sample.badge}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 truncate italic">
                    &ldquo;{sample.text}&rdquo;
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Live Spoken Transcript Box */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <span>Voice Transcript</span>
              {isListening && (
                <span className="text-rose-600 font-semibold animate-pulse flex items-center gap-1 text-[11px]">
                  <span className="h-2 w-2 rounded-full bg-rose-500" /> Listening...
                </span>
              )}
            </label>
            {transcript && (
              <button
                onClick={handleClear}
                className="text-[11px] text-slate-400 hover:text-slate-600 flex items-center gap-1"
              >
                <RotateCcw className="h-3 w-3" /> Clear
              </button>
            )}
          </div>

          <div className="relative">
            <textarea
              ref={inputRef}
              rows={3}
              value={transcript}
              onChange={(e) => {
                setTranscript(e.target.value);
                if (parseDebounceTimer.current) clearTimeout(parseDebounceTimer.current);
                parseDebounceTimer.current = setTimeout(() => {
                  if (e.target.value.trim()) handleParse(e.target.value);
                }, 700);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleParse();
                }
              }}
              placeholder={
                voiceMode === "wispr-desktop"
                  ? "Place cursor here and use Wispr Flow hotkey (Fn) to dictate..."
                  : "Tap 'Speak Order' below or say: 'Table 3 wants two masala dosa, one filter coffee...'"
              }
              className={`w-full rounded-xl border p-3 text-sm font-medium transition focus:outline-none focus:ring-2 ${
                isListening
                  ? "border-rose-400 bg-rose-50/20 focus:ring-rose-500"
                  : "border-slate-300 bg-white focus:border-emerald-500 focus:ring-emerald-500/20"
              }`}
            />

            {/* Parse Button row */}
            <div className="mt-2 flex items-center justify-between">
              <span className="text-[11px] text-slate-400">
                Auto-parses after pause or press Enter
              </span>
              <button
                onClick={() => handleParse()}
                disabled={isParsing || !transcript.trim()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-50 transition"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {isParsing ? "Parsing..." : "Parse Order"}
              </button>
            </div>
          </div>
        </div>

        {/* Missing Table Prompt Pill Bar */}
        {showTablePrompt && (
          <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 animate-fadeIn">
            <div className="flex items-center gap-1.5 text-amber-900 font-bold text-xs mb-2">
              <HelpCircle className="h-4 w-4 text-amber-600" />
              Which table is this order for?
            </div>
            <div className="grid grid-cols-6 gap-1.5">
              {["1", "2", "3", "4", "5", "6"].map((t) => (
                <button
                  key={t}
                  onClick={() => {
                    setSelectedTable(t);
                    setShowTablePrompt(false);
                  }}
                  className={`py-1.5 text-xs font-bold rounded-lg border transition ${
                    selectedTable === t
                      ? "bg-amber-500 text-white border-amber-600 shadow-sm"
                      : "bg-white text-slate-700 border-amber-200 hover:bg-amber-100"
                  }`}
                >
                  T{t}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Real-Time Out-of-Stock Alert Banner (Web Audio Beep triggered) */}
        {outOfStockItem && (
          <div className="flash-warning rounded-xl border border-rose-300 p-3.5 shadow-sm">
            <div className="flex items-start gap-2.5">
              <div className="rounded-full bg-rose-600 p-1 text-white shrink-0 mt-0.5">
                <AlertTriangle className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-rose-950 uppercase tracking-wide">
                    Stock Alert: Item Sold Out!
                  </h4>
                  <span className="text-[10px] font-bold text-rose-700 bg-rose-200/70 px-1.5 py-0.5 rounded">
                    &lt;300ms Check
                  </span>
                </div>
                <p className="text-xs text-rose-900 mt-0.5">
                  <strong>{outOfStockItem.name}</strong> is currently <strong>SOLD OUT</strong> in the kitchen.
                </p>
                <div className="mt-2.5 flex items-center gap-2">
                  <button
                    onClick={() => {
                      const idx = parsedOrder?.items.findIndex(
                        (i) => i.matched_sku === outOfStockItem.matched_sku
                      );
                      if (idx !== undefined && idx !== -1) {
                        handleRemoveItem(idx);
                      }
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-3 py-1 text-xs font-bold text-white shadow-sm hover:bg-rose-700 transition"
                  >
                    <Trash2 className="h-3 w-3" />
                    Remove {outOfStockItem.name}
                  </button>
                  <span className="text-[11px] text-rose-800">
                    Remaining items can proceed to kitchen.
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Parsed Confirmation Card */}
        {parsedOrder && parsedOrder.items.length > 0 && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-3.5 shadow-sm space-y-3 animate-fadeIn">
            <div className="flex items-center justify-between border-b border-emerald-200/60 pb-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <span className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                  Order Confirmation
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-slate-500 font-medium">Table:</span>
                <span className="rounded bg-emerald-600 px-2 py-0.5 text-xs font-black text-white">
                  Table {selectedTable || parsedOrder.table || "?"}
                </span>
              </div>
            </div>

            {/* Itemized List with Quantity Adjusters */}
            <div className="space-y-2">
              {parsedOrder.items.map((item, idx) => {
                const menuItem = menu.find((m) => m.sku === item.matched_sku);
                const isSoldOut = menuItem && !menuItem.inStock;

                return (
                  <div
                    key={idx}
                    className={`flex items-start justify-between rounded-lg p-2.5 transition ${
                      isSoldOut
                        ? "bg-rose-100/70 border border-rose-300"
                        : "bg-white border border-slate-200"
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <div className="flex items-center border border-slate-300 rounded-md overflow-hidden bg-slate-50">
                          <button
                            onClick={() => handleUpdateQuantity(idx, -1)}
                            className="px-1.5 py-0.5 text-slate-600 hover:bg-slate-200"
                            title="Decrease quantity"
                          >
                            <Minus className="h-2.5 w-2.5" />
                          </button>
                          <span className="px-2 text-xs font-bold text-slate-900 bg-white">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => handleUpdateQuantity(idx, 1)}
                            className="px-1.5 py-0.5 text-slate-600 hover:bg-slate-200"
                            title="Increase quantity"
                          >
                            <Plus className="h-2.5 w-2.5" />
                          </button>
                        </div>

                        <span className="text-xs font-bold text-slate-900">
                          {item.name}
                        </span>
                        {isSoldOut && (
                          <span className="rounded bg-rose-600 px-1.5 py-0.2 text-[10px] font-bold text-white">
                            SOLD OUT
                          </span>
                        )}
                      </div>

                      {item.modifiers && item.modifiers.length > 0 && (
                        <div className="flex flex-wrap gap-1 pl-1">
                          {item.modifiers.map((mod, mIdx) => (
                            <span
                              key={mIdx}
                              className="rounded bg-amber-400 px-1.5 py-0.5 text-[10px] font-extrabold text-amber-950 uppercase tracking-wider shadow-sm"
                            >
                              ★ {mod}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-slate-700">
                        ₹{item.unit_price * item.quantity}
                      </span>
                      <button
                        onClick={() => handleRemoveItem(idx)}
                        className="p-1 text-slate-400 hover:text-rose-600"
                        title="Remove dish"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                onClick={handleConfirmAndSend}
                disabled={Boolean(outOfStockItem)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-700 disabled:opacity-40 transition"
              >
                <Send className="h-3.5 w-3.5" />
                Confirm &amp; Send to Kitchen
              </button>
              <button
                onClick={handleClear}
                className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100 transition"
              >
                Clear
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Thumb-Zone Bottom: Large Pulsing "Tap to Speak Order" Button */}
      <div className="border-t border-slate-200 bg-slate-50 p-4">
        <button
          onClick={handleToggleMic}
          className={`w-full flex items-center justify-center gap-3 rounded-2xl py-4 font-black tracking-wide text-white shadow-lg transition transform active:scale-98 ${
            isListening
              ? "bg-rose-600 mic-active hover:bg-rose-700 shadow-rose-500/30"
              : "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/25"
          }`}
        >
          {isListening ? (
            <>
              <div className="flex items-center gap-1">
                <span className="wave-bar w-1 bg-white rounded-full" />
                <span className="wave-bar w-1 bg-white rounded-full" style={{ animationDelay: "0.2s" }} />
                <span className="wave-bar w-1 bg-white rounded-full" style={{ animationDelay: "0.4s" }} />
              </div>
              <MicOff className="h-6 w-6" />
              <span className="text-base uppercase">Listening... Tap to Finish</span>
            </>
          ) : (
            <>
              <Mic className="h-6 w-6 animate-bounce" />
              <span className="text-base uppercase">Tap to Speak Order</span>
            </>
          )}
        </button>
        <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400 px-1">
          <span>Smart Normalizer: &apos;dough&apos; → 2, &apos;filer&apos; → filter</span>
          <span className="font-semibold text-emerald-700">Say &ldquo;Sample 1&rdquo; to test</span>
        </div>
      </div>
    </div>
  );
};
