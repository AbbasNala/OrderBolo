export interface MenuItem {
  sku: string;
  name: string;
  price: number;
  inStock: boolean;
  aliases: string[];
  category: "South Indian" | "Beverages" | "Sandwiches" | "Breads" | "Mains";
}

export interface ParsedOrderItem {
  spoken_name: string;
  matched_sku: string;
  name: string;
  quantity: number;
  unit_price: number;
  modifiers: string[];
}

export interface ParsedOrderResponse {
  table: string | null;
  items: ParsedOrderItem[];
  unrecognized_phrases: string[];
  raw_transcript?: string;
  source?: "ai" | "heuristic";
}

export interface KOTCardItem {
  sku: string;
  name: string;
  quantity: number;
  modifiers: string[];
}

export interface KitchenTicket {
  id: string;
  kotNumber: number;
  table: string;
  items: KOTCardItem[];
  status: "pending" | "preparing" | "ready";
  createdAt: number; // timestamp
}

export interface BilledItem {
  sku: string;
  name: string;
  quantity: number;
  unit_price: number;
  modifiers: string[];
  timestamp: number;
}

export interface TableBill {
  tableNumber: string;
  items: BilledItem[];
  status: "active" | "billed" | "vacant";
  lastUpdated: number;
}
