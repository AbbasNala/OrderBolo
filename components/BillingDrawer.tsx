"use client";

import React, { useState } from "react";
import {
  FileText,
  Calculator,
  Receipt,
  Users,
  CheckCircle2,
  Trash2,
  Sparkles,
} from "lucide-react";
import { TableBill } from "@/lib/types";

interface BillingDrawerProps {
  bills: Record<string, TableBill>;
  activeTable: string;
  setActiveTable: (t: string) => void;
  onOpenReceiptModal: () => void;
  onClearTableBill: (tableNumber: string) => void;
}

export const BillingDrawer: React.FC<BillingDrawerProps> = ({
  bills,
  activeTable,
  setActiveTable,
  onOpenReceiptModal,
  onClearTableBill,
}) => {
  const currentBill = bills[activeTable] || {
    tableNumber: activeTable,
    items: [],
    status: "vacant",
    lastUpdated: Date.now(),
  };

  const subtotal = currentBill.items.reduce(
    (acc, item) => acc + item.unit_price * item.quantity,
    0
  );
  const gstRate = 0.05;
  const gstAmount = subtotal * gstRate;
  const grandTotal = Math.round(subtotal + gstAmount);

  const hasItems = currentBill.items.length > 0;

  return (
    <div className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      {/* Title Bar */}
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-900 px-4 py-3 text-white">
        <div className="flex items-center gap-2">
          <Calculator className="h-5 w-5 text-blue-400" />
          <span className="font-bold text-sm tracking-wide">LIVE TABLE BILLING &amp; GST</span>
        </div>
        <span className="rounded bg-blue-500/20 px-2 py-0.5 text-[11px] font-mono text-blue-300 border border-blue-500/30">
          Auto 5% GST Calc
        </span>
      </div>

      {/* Active Tables Grid / Selector */}
      <div className="border-b border-slate-200 bg-slate-50 p-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1">
            <Users className="h-3.5 w-3.5 text-slate-500" /> Active Tables (T1 - T6)
          </span>
          <span className="text-[10px] text-slate-400">Click to switch table</span>
        </div>

        <div className="grid grid-cols-6 gap-1.5">
          {["1", "2", "3", "4", "5", "6"].map((t) => {
            const tableBill = bills[t];
            const hasBill = tableBill && tableBill.items.length > 0;
            const isSelected = activeTable === t;

            return (
              <button
                key={t}
                onClick={() => setActiveTable(t)}
                className={`relative flex flex-col items-center justify-center rounded-xl p-2 transition border ${
                  isSelected
                    ? "bg-blue-600 text-white border-blue-700 shadow-md scale-102"
                    : hasBill
                    ? "bg-blue-50 text-blue-900 border-blue-300 hover:bg-blue-100"
                    : "bg-white text-slate-600 border-slate-200 hover:bg-slate-100"
                }`}
              >
                <span className="text-xs font-black">T{t}</span>
                {hasBill ? (
                  <span
                    className={`mt-0.5 text-[9px] font-bold ${
                      isSelected ? "text-blue-100" : "text-blue-600"
                    }`}
                  >
                    {tableBill.items.reduce((s, i) => s + i.quantity, 0)} items
                  </span>
                ) : (
                  <span className="mt-0.5 text-[9px] text-slate-400">Free</span>
                )}
                {hasBill && !isSelected && (
                  <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-emerald-500" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Running Itemized Bill Stream */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="rounded-lg bg-blue-100 text-blue-900 px-2.5 py-1 text-xs font-black">
              Table {activeTable}
            </span>
            <span className="text-xs text-slate-500 font-medium">Running Itemized Bill</span>
          </div>
          {hasItems && (
            <button
              onClick={() => onClearTableBill(activeTable)}
              className="text-slate-400 hover:text-rose-600 text-xs flex items-center gap-1 transition"
              title="Reset this table's bill"
            >
              <Trash2 className="h-3 w-3" />
              <span>Reset</span>
            </button>
          )}
        </div>

        {!hasItems ? (
          <div className="flex h-52 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 p-6 text-center">
            <FileText className="h-10 w-10 text-slate-300 mb-2" />
            <h4 className="font-bold text-slate-700 text-sm">Table {activeTable} is Empty</h4>
            <p className="text-xs text-slate-400 max-w-xs mt-1">
              Confirming orders in the Waiter Terminal automatically aggregates items and computes GST here with zero manual entry.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {currentBill.items.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/60 p-2.5 text-xs transition"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="flex h-5 w-5 items-center justify-center rounded bg-slate-800 text-[11px] font-bold text-white">
                      {item.quantity}x
                    </span>
                    <span className="font-bold text-slate-900">{item.name}</span>
                  </div>
                  {item.modifiers && item.modifiers.length > 0 && (
                    <div className="pl-7">
                      <span className="text-[10px] font-bold text-amber-700 uppercase">
                        ★ {item.modifiers.join(", ")}
                      </span>
                    </div>
                  )}
                </div>

                <div className="text-right">
                  <span className="text-xs font-bold text-slate-900">
                    ₹{item.unit_price * item.quantity}
                  </span>
                  <span className="block text-[10px] text-slate-400">
                    ₹{item.unit_price} each
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Real-time GST Aggregator & Grand Total Breakdown */}
      <div className="border-t border-slate-200 bg-slate-50 p-4 space-y-3">
        <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-1.5 text-xs">
          <div className="flex items-center justify-between text-slate-600">
            <span>Item Subtotal:</span>
            <span className="font-semibold text-slate-800">₹{subtotal.toFixed(2)}</span>
          </div>

          <div className="flex items-center justify-between text-slate-600">
            <span className="flex items-center gap-1">
              <span>GST (5% Auto-Split):</span>
              <span className="text-[10px] text-slate-400">(CGST 2.5% + SGST 2.5%)</span>
            </span>
            <span className="font-semibold text-slate-800">₹{gstAmount.toFixed(2)}</span>
          </div>

          <div className="border-t border-slate-200 pt-1.5 flex items-center justify-between text-sm font-black text-slate-950">
            <span className="flex items-center gap-1.5">
              <span>Grand Total:</span>
              <span className="text-[10px] font-semibold text-emerald-600 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200">
                Zero Manual Entry
              </span>
            </span>
            <span className="text-base text-emerald-700">₹{grandTotal}</span>
          </div>
        </div>

        {/* Generate Receipt Modal Trigger */}
        <button
          onClick={onOpenReceiptModal}
          disabled={!hasItems}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-xs font-bold text-white shadow-md shadow-blue-600/20 hover:bg-blue-700 disabled:opacity-40 transition"
        >
          <Receipt className="h-4 w-4" />
          Generate Final Receipt (Print Preview)
        </button>
      </div>
    </div>
  );
};
