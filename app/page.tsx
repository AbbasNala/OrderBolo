"use client";

import React, { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { WaiterTerminal } from "@/components/WaiterTerminal";
import { KitchenDisplayScreen } from "@/components/KitchenDisplayScreen";
import { BillingDrawer } from "@/components/BillingDrawer";
import { DemoGuideModal } from "@/components/DemoGuideModal";
import { ReceiptModal } from "@/components/ReceiptModal";
import { INITIAL_MENU } from "@/lib/menu";
import { MenuItem, KitchenTicket, TableBill, ParsedOrderItem } from "@/lib/types";

export default function Home() {
  const [menu, setMenu] = useState<MenuItem[]>(INITIAL_MENU);
  const [tickets, setTickets] = useState<KitchenTicket[]>([]);
  const [bills, setBills] = useState<Record<string, TableBill>>({
    "1": { tableNumber: "1", items: [], status: "vacant", lastUpdated: Date.now() },
    "2": { tableNumber: "2", items: [], status: "vacant", lastUpdated: Date.now() },
    "3": { tableNumber: "3", items: [], status: "vacant", lastUpdated: Date.now() },
    "4": { tableNumber: "4", items: [], status: "vacant", lastUpdated: Date.now() },
    "5": { tableNumber: "5", items: [], status: "vacant", lastUpdated: Date.now() },
    "6": { tableNumber: "6", items: [], status: "vacant", lastUpdated: Date.now() },
  });
  const [activeTable, setActiveTable] = useState<string>("3");
  const [activeTab, setActiveTab] = useState<"terminal" | "kds" | "billing">("terminal");
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);
  const [externalUtterance, setExternalUtterance] = useState<string>("");
  const [kotCounter, setKotCounter] = useState(101);

  // Sync state to/from localStorage for smooth live demo experience
  useEffect(() => {
    try {
      const savedMenu = localStorage.getItem("orderbolo_menu");
      if (savedMenu) setMenu(JSON.parse(savedMenu));

      const savedTickets = localStorage.getItem("orderbolo_tickets");
      if (savedTickets) setTickets(JSON.parse(savedTickets));

      const savedBills = localStorage.getItem("orderbolo_bills");
      if (savedBills) setBills(JSON.parse(savedBills));

      const savedCounter = localStorage.getItem("orderbolo_kot_counter");
      if (savedCounter) setKotCounter(parseInt(savedCounter, 10));
    } catch (e) {
      console.warn("Error reading localStorage:", e);
    }
  }, []);

  const saveState = (
    newMenu?: MenuItem[],
    newTickets?: KitchenTicket[],
    newBills?: Record<string, TableBill>,
    newCounter?: number
  ) => {
    try {
      if (newMenu) localStorage.setItem("orderbolo_menu", JSON.stringify(newMenu));
      if (newTickets) localStorage.setItem("orderbolo_tickets", JSON.stringify(newTickets));
      if (newBills) localStorage.setItem("orderbolo_bills", JSON.stringify(newBills));
      if (newCounter) localStorage.setItem("orderbolo_kot_counter", newCounter.toString());
    } catch (e) {
      console.warn("Error saving to localStorage:", e);
    }
  };

  // Toggle Chef Stock for an item
  const handleToggleStock = (sku: string) => {
    const updated = menu.map((item) =>
      item.sku === sku ? { ...item, inStock: !item.inStock } : item
    );
    setMenu(updated);
    saveState(updated, undefined, undefined, undefined);
  };

  // Dual Dispatch: Updates KDS (Kitchen) AND Table Bill (GST) simultaneously!
  const handleConfirmOrder = (tableNumber: string, items: ParsedOrderItem[]) => {
    const nextKotNumber = kotCounter;
    setKotCounter(nextKotNumber + 1);

    // 1. Create KOT Card for KDS
    const newTicket: KitchenTicket = {
      id: `kot-${Date.now()}`,
      kotNumber: nextKotNumber,
      table: tableNumber,
      items: items.map((i) => ({
        sku: i.matched_sku,
        name: i.name,
        quantity: i.quantity,
        modifiers: i.modifiers,
      })),
      status: "pending",
      createdAt: Date.now(),
    };
    const updatedTickets = [newTicket, ...tickets];
    setTickets(updatedTickets);

    // 2. Aggregate into Table Bill
    const existingBill = bills[tableNumber] || {
      tableNumber,
      items: [],
      status: "vacant",
      lastUpdated: Date.now(),
    };

    const newBilledItems = [...existingBill.items];
    for (const item of items) {
      newBilledItems.push({
        sku: item.matched_sku,
        name: item.name,
        quantity: item.quantity,
        unit_price: item.unit_price,
        modifiers: item.modifiers,
        timestamp: Date.now(),
      });
    }

    const updatedBills: Record<string, TableBill> = {
      ...bills,
      [tableNumber]: {
        ...existingBill,
        items: newBilledItems,
        status: "active",
        lastUpdated: Date.now(),
      },
    };
    setBills(updatedBills);
    setActiveTable(tableNumber);

    saveState(undefined, updatedTickets, updatedBills, nextKotNumber + 1);
  };

  const handleMarkTicketReady = (ticketId: string) => {
    const updated = tickets.map((t) =>
      t.id === ticketId ? { ...t, status: "ready" as const } : t
    );
    setTickets(updated);
    saveState(undefined, updated, undefined, undefined);
  };

  const handleClearTicket = (ticketId: string) => {
    const updated = tickets.filter((t) => t.id !== ticketId);
    setTickets(updated);
    saveState(undefined, updated, undefined, undefined);
  };

  const handleClearTableBill = (tableNumber: string) => {
    const updatedBills: Record<string, TableBill> = {
      ...bills,
      [tableNumber]: {
        tableNumber,
        items: [],
        status: "vacant" as const,
        lastUpdated: Date.now(),
      },
    };
    setBills(updatedBills);
    saveState(undefined, undefined, updatedBills, undefined);
  };

  const handleResetAllData = () => {
    if (confirm("Reset all tickets, bills, and stock to default demo state?")) {
      localStorage.clear();
      setMenu(INITIAL_MENU);
      setTickets([]);
      setBills({
        "1": { tableNumber: "1", items: [], status: "vacant", lastUpdated: Date.now() },
        "2": { tableNumber: "2", items: [], status: "vacant", lastUpdated: Date.now() },
        "3": { tableNumber: "3", items: [], status: "vacant", lastUpdated: Date.now() },
        "4": { tableNumber: "4", items: [], status: "vacant", lastUpdated: Date.now() },
        "5": { tableNumber: "5", items: [], status: "vacant", lastUpdated: Date.now() },
        "6": { tableNumber: "6", items: [], status: "vacant", lastUpdated: Date.now() },
      });
      setKotCounter(101);
      setActiveTable("3");
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-100/70 font-sans">
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenGuide={() => setIsGuideOpen(true)}
        onResetData={handleResetAllData}
        activeTicketCount={tickets.filter((t) => t.status !== "ready").length}
      />

      {/* Main 3-Pane Command Center Layout */}
      <main className="mx-auto flex w-full max-w-7xl flex-1 p-3 sm:p-5 lg:p-6">
        <div className="grid w-full grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">
          {/* Left Column: Waiter Voice Terminal (Mobile UI Mockup) */}
          <div
            className={`lg:col-span-4 h-[calc(100vh-8.5rem)] lg:block ${
              activeTab === "terminal" ? "block" : "hidden"
            }`}
          >
            <WaiterTerminal
              menu={menu}
              onConfirmOrder={handleConfirmOrder}
              externalUtterance={externalUtterance}
              onClearExternalUtterance={() => setExternalUtterance("")}
            />
          </div>

          {/* Center Column: Live Kitchen Display Screen (KDS) */}
          <div
            className={`lg:col-span-4 h-[calc(100vh-8.5rem)] lg:block ${
              activeTab === "kds" ? "block" : "hidden"
            }`}
          >
            <KitchenDisplayScreen
              tickets={tickets}
              menu={menu}
              onToggleStock={handleToggleStock}
              onMarkTicketReady={handleMarkTicketReady}
              onClearTicket={handleClearTicket}
            />
          </div>

          {/* Right Column: Live Table Billing & GST Drawer */}
          <div
            className={`lg:col-span-4 h-[calc(100vh-8.5rem)] lg:block ${
              activeTab === "billing" ? "block" : "hidden"
            }`}
          >
            <BillingDrawer
              bills={bills}
              activeTable={activeTable}
              setActiveTable={setActiveTable}
              onOpenReceiptModal={() => setIsReceiptOpen(true)}
              onClearTableBill={handleClearTableBill}
            />
          </div>
        </div>
      </main>

      {/* 90-Second Demo Walkthrough Modal */}
      <DemoGuideModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
        onSelectUtterance={(text) => {
          setExternalUtterance(text);
          setActiveTab("terminal");
        }}
      />

      {/* Printable Receipt & Settlement Modal */}
      <ReceiptModal
        isOpen={isReceiptOpen}
        onClose={() => setIsReceiptOpen(false)}
        bill={bills[activeTable]}
        onSettleBill={handleClearTableBill}
      />
    </div>
  );
}
