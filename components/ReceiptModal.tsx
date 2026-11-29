"use client";

import React, { useRef } from "react";
import { X, Printer, CheckCircle, Sparkles } from "lucide-react";
import confetti from "canvas-confetti";
import { TableBill } from "@/lib/types";

interface ReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  bill: TableBill | null;
  onSettleBill: (tableNumber: string) => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({
  isOpen,
  onClose,
  bill,
  onSettleBill,
}) => {
  const receiptRef = useRef<HTMLDivElement>(null);

  if (!isOpen || !bill) return null;

  const subtotal = bill.items.reduce((acc, item) => acc + item.unit_price * item.quantity, 0);
  const cgst = subtotal * 0.025;
  const sgst = subtotal * 0.025;
  const totalGst = cgst + sgst;
  const grandTotal = Math.round(subtotal + totalGst);

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  const handleSettle = () => {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
      });
    } catch (e) {
      console.warn("Confetti error:", e);
    }
    onSettleBill(bill.tableNumber);
    onClose();
  };

  const currentDate = new Date().toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-slate-200">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition"
          aria-label="Close"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Receipt Content */}
        <div ref={receiptRef} className="rounded-xl border border-slate-200 bg-slate-50/50 p-5 font-mono text-xs text-slate-800">
          {/* Cafe Header */}
          <div className="text-center pb-3 border-b border-dashed border-slate-300">
            <h3 className="text-base font-black tracking-wider text-slate-900 uppercase">
              OrderBolo Cafe &amp; Restro
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              100 Feet Road, Indiranagar, Bengaluru
            </p>
            <p className="text-[11px] text-slate-500">
              GSTIN: 29AAAAA0000A1Z5 | FSSAI: 11223344556677
            </p>
            <div className="mt-2 flex items-center justify-between text-[11px] font-bold text-slate-700">
              <span>TABLE {bill.tableNumber}</span>
              <span>{currentDate}</span>
            </div>
          </div>

          {/* Itemized Table */}
          <div className="py-3 border-b border-dashed border-slate-300 space-y-2">
            <div className="grid grid-cols-12 font-bold text-slate-600 text-[11px]">
              <span className="col-span-6">ITEM</span>
              <span className="col-span-2 text-center">QTY</span>
              <span className="col-span-2 text-right">RATE</span>
              <span className="col-span-2 text-right">AMT</span>
            </div>

            {bill.items.map((item, idx) => (
              <div key={idx} className="grid grid-cols-12 text-slate-800">
                <div className="col-span-6">
                  <span className="font-semibold">{item.name}</span>
                  {item.modifiers && item.modifiers.length > 0 && (
                    <span className="block text-[10px] text-amber-700">
                      ★ {item.modifiers.join(", ")}
                    </span>
                  )}
                </div>
                <span className="col-span-2 text-center">{item.quantity}</span>
                <span className="col-span-2 text-right">₹{item.unit_price}</span>
                <span className="col-span-2 text-right font-bold">
                  ₹{item.unit_price * item.quantity}
                </span>
              </div>
            ))}
          </div>

          {/* Tax Invoice Breakdown */}
          <div className="py-2.5 border-b border-dashed border-slate-300 space-y-1">
            <div className="flex justify-between">
              <span>Item Subtotal:</span>
              <span className="font-bold">₹{subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>CGST @ 2.5%:</span>
              <span>₹{cgst.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>SGST @ 2.5%:</span>
              <span>₹{sgst.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-700 font-semibold">
              <span>Total GST (5%):</span>
              <span>₹{totalGst.toFixed(2)}</span>
            </div>
          </div>

          {/* Grand Total */}
          <div className="pt-3 flex items-center justify-between text-sm font-black text-slate-950">
            <span>GRAND TOTAL:</span>
            <span className="text-base text-emerald-700">₹{grandTotal}</span>
          </div>

          <p className="mt-4 text-center text-[10px] text-slate-400">
            Thank you for dining with us! Powered by OrderBolo Voice POS
          </p>
        </div>

        {/* Modal Actions */}
        <div className="mt-5 flex items-center gap-2">
          <button
            onClick={handlePrint}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
          >
            <Printer className="h-4 w-4" />
            Print Receipt
          </button>
          <button
            onClick={handleSettle}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-700 transition"
          >
            <Sparkles className="h-4 w-4" />
            Settle &amp; Clear Table
          </button>
        </div>
      </div>
    </div>
  );
};
