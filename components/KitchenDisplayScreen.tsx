"use client";

import React, { useState, useEffect } from "react";
import {
  ChefHat,
  Clock,
  CheckCircle2,
  AlertCircle,
  ToggleLeft,
  ToggleRight,
  Flame,
  CheckCheck,
} from "lucide-react";
import { KitchenTicket, MenuItem } from "@/lib/types";

interface KitchenDisplayScreenProps {
  tickets: KitchenTicket[];
  menu: MenuItem[];
  onToggleStock: (sku: string) => void;
  onMarkTicketReady: (id: string) => void;
  onClearTicket: (id: string) => void;
}

export const KitchenDisplayScreen: React.FC<KitchenDisplayScreenProps> = ({
  tickets,
  menu,
  onToggleStock,
  onMarkTicketReady,
  onClearTicket,
}) => {
  const [, setNow] = useState(Date.now());

  // Live timer tick every 10 seconds for elapsed time
  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 10000);
    return () => clearInterval(interval);
  }, []);

  const formatElapsed = (createdAt: number) => {
    const diffSec = Math.max(0, Math.floor((Date.now() - createdAt) / 1000));
    if (diffSec < 60) return `${diffSec}s ago`;
    const min = Math.floor(diffSec / 60);
    const sec = diffSec % 60;
    return `${min}m ${sec}s ago`;
  };

  const activeTickets = tickets.filter((t) => t.status !== "ready");
  const readyTickets = tickets.filter((t) => t.status === "ready");

  return (
    <div className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      {/* KDS Header */}
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-900 px-4 py-3 text-white">
        <div className="flex items-center gap-2">
          <ChefHat className="h-5 w-5 text-amber-400" />
          <span className="font-bold text-sm tracking-wide">KITCHEN DISPLAY SCREEN (KDS)</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1 rounded bg-amber-500/20 px-2 py-0.5 text-[11px] font-bold text-amber-400 border border-amber-500/30">
            <Flame className="h-3 w-3" />
            {activeTickets.length} ACTIVE KOT
          </span>
        </div>
      </div>

      {/* Kitchen Stock Toggle Bar */}
      <div className="border-b border-slate-200 bg-slate-50 p-3">
        <div className="flex items-center justify-between mb-1.5">
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700">
              Kitchen Stock Toggle Bar
            </span>
            <span className="text-[10px] text-slate-400">(Live Chef Controls)</span>
          </div>
          <span className="text-[10px] text-slate-500 italic">
            Click to toggle In Stock / Sold Out
          </span>
        </div>

        {/* Horizontal Chip Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
          {menu.map((item) => (
            <button
              key={item.sku}
              onClick={() => onToggleStock(item.sku)}
              className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                item.inStock
                  ? "bg-white border-slate-200 text-slate-800 hover:border-emerald-300"
                  : "bg-rose-50 border-rose-300 text-rose-800"
              }`}
            >
              <span className="truncate pr-1 text-[11px]">{item.name}</span>
              <span
                className={`inline-flex items-center gap-1 text-[10px] font-extrabold px-1.5 py-0.2 rounded shrink-0 ${
                  item.inStock
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-rose-600 text-white"
                }`}
              >
                {item.inStock ? "IN STOCK" : "SOLD OUT"}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Ticket Cards Stream */}
      <div className="flex-1 p-4 overflow-y-auto space-y-3.5 bg-slate-100/60">
        {tickets.length === 0 ? (
          <div className="flex h-64 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-white p-6 text-center">
            <ChefHat className="h-12 w-12 text-slate-300 mb-2" />
            <h4 className="font-bold text-slate-700 text-sm">No Active Kitchen Tickets</h4>
            <p className="text-xs text-slate-400 max-w-xs mt-1">
              Confirmed orders from the Waiter Voice Terminal will appear here in real-time as KOT cards.
            </p>
          </div>
        ) : (
          <>
            {/* Active Tickets List */}
            {activeTickets.map((ticket) => (
              <div
                key={ticket.id}
                className="rounded-2xl border-2 border-amber-400 bg-white shadow-md overflow-hidden animate-fadeIn"
              >
                {/* Ticket Top Ribbon */}
                <div className="flex items-center justify-between bg-amber-400/20 px-3.5 py-2 border-b border-amber-300">
                  <div className="flex items-center gap-2">
                    <span className="rounded-lg bg-slate-900 px-2 py-0.5 text-xs font-black text-white">
                      TABLE {ticket.table}
                    </span>
                    <span className="text-xs font-bold text-slate-800">
                      KOT #{ticket.kotNumber}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-slate-600 text-[11px] font-medium">
                    <Clock className="h-3 w-3 text-slate-500" />
                    <span>{formatElapsed(ticket.createdAt)}</span>
                  </div>
                </div>

                {/* Ticket Items */}
                <div className="p-3.5 space-y-2.5">
                  {ticket.items.map((item, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="flex items-baseline gap-2">
                        <span className="flex h-5 w-5 items-center justify-center rounded bg-amber-500 text-xs font-black text-slate-950">
                          {item.quantity}x
                        </span>
                        <span className="text-sm font-black text-slate-900">
                          {item.name}
                        </span>
                      </div>

                      {/* Amber Modifier Callouts */}
                      {item.modifiers && item.modifiers.length > 0 && (
                        <div className="flex flex-wrap gap-1 pl-7">
                          {item.modifiers.map((mod, mIdx) => (
                            <span
                              key={mIdx}
                              className="rounded bg-amber-400 px-2 py-0.5 text-[11px] font-black text-amber-950 uppercase tracking-wider border border-amber-500 shadow-sm"
                            >
                              ★ {mod}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Ticket Footer Action */}
                <div className="border-t border-slate-100 bg-slate-50 px-3.5 py-2.5 flex items-center justify-between">
                  <span className="text-[11px] font-medium text-slate-500">
                    Status: <span className="font-bold text-amber-600">PREPARING</span>
                  </span>
                  <button
                    onClick={() => onMarkTicketReady(ticket.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 transition"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Mark Ready
                  </button>
                </div>
              </div>
            ))}

            {/* Ready Tickets */}
            {readyTickets.length > 0 && (
              <div className="pt-2">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-2">
                  Completed / Ready for Pickup ({readyTickets.length})
                </span>
                <div className="space-y-2">
                  {readyTickets.map((ticket) => (
                    <div
                      key={ticket.id}
                      className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/60 p-2.5 text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <CheckCheck className="h-4 w-4 text-emerald-600" />
                        <span className="font-bold text-emerald-950">
                          Table {ticket.table} (KOT #{ticket.kotNumber})
                        </span>
                        <span className="text-slate-500">
                          {ticket.items.reduce((s, i) => s + i.quantity, 0)} items ready
                        </span>
                      </div>
                      <button
                        onClick={() => onClearTicket(ticket.id)}
                        className="text-slate-400 hover:text-slate-700 text-[11px] font-medium"
                      >
                        Dismiss
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
