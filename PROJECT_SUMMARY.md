# OrderBolo — Project Development & Hackathon Build Summary
**Scaler × Wispr Flow "India Runs on Voice" Hackathon (Round 2)**

---

## 📌 Executive Summary

This document summarizes the end-to-end development of the **OrderBolo** prototype within the `OrderBolo` repository. OrderBolo is a voice-first restaurant order-to-Kitchen Order Ticket (KOT) and automated GST billing dashboard specifically optimized for Indian cafes and casual dining environments.

The project was implemented as a production-grade **Next.js 14 (App Router) + TypeScript + Tailwind CSS** application, featuring a **3-Pane Command Center** designed for a 90-second judge demo flow.

---

## 🏗️ Architecture & 3-Pane Command Center

The dashboard displays the complete order-to-billing lifecycle on a single screen:

```
+-------------------------------------------------------------------------------+
|                                ORDERBOLO HEADER                                |
|  - Logo & Wispr Flow Indicator  - 90s Demo Script Modal  - Reset Demo State   |
+-----------------------+-------------------------------+-----------------------+
|   LEFT PANE (33%)     |       CENTER PANE (33%)       |    RIGHT PANE (33%)   |
| Waiter Voice Terminal |  Kitchen Display Screen (KDS) | Table Billing & GST   |
|                       |                               |                       |
| - Dictation text box  | - Chef stock toggle bar       | - Table 1-6 selector  |
| - "Tap to Speak" mic  |   (Chicken Biryani SOLD OUT)  | - Running bill list   |
| - 3 sample test pills | - Real-time incoming KOTs     | - Auto 5% GST split   |
| - Normalizer & Parser | - Elapsed timers & modifiers  |   (2.5% CGST / SGST)  |
| - Out-of-stock alert  | - "Mark Ready" button         | - Printable Tax Bill  |
| - Confirmation Card   |                               |   with confetti 🎉    |
+-----------------------+-------------------------------+-----------------------+
```

### 1. Left Pane: Waiter Voice Terminal
* **Auto-Focused Transcript Input:** Direct entry for typing or Wispr Flow system dictation.
* **Smart Microphone Toggle:** Built-in Web Speech API mic with waveform visualizer.
* **Phonetic & Dialect Normalizer:** Resolves Hinglish and browser misrecognitions in real time.
* **Instant Stock Validation (<300ms):** Disallows sold-out items with audio warning tones and one-tap removal.
* **Confirmation Card:** Interactive item counter (`+`/`-`), modifier display, and dual-dispatch confirmation button.

### 2. Center Pane: Kitchen Display Screen (KDS)
* **Live KOT Stream:** Real-time tickets displaying Table Number, elapsed timers (`15s ago`), item counts, and high-contrast amber modifier tags (`★ EXTRA CRISPY`, `★ GRILLED`).
* **Chef Stock Toggle Bar:** Instant live inventory control to mark items `In Stock` or `Sold Out` on the fly.
* **Ticket Lifecycle Management:** "Mark Ready" status toggles and completed ticket dismissals.

### 3. Right Pane: Live Table Billing & GST Drawer
* **Table Selector (T1–T6):** Color-coded occupancy status and item aggregations.
* **Automated Calculations:** Item subtotal, 5% GST split (2.5% CGST + 2.5% SGST), and grand total with zero manual entry.
* **Receipt Modal:** Standard GST tax invoice layout with print preview and table settlement celebrations via `canvas-confetti`.

---

## 🎙️ Voice Processing & Wispr Flow Integration

During development, critical insights regarding Wispr Flow integration and browser voice recognition were addressed:

### A. Wispr Flow Ecosystem Reality
* **Wispr Flow Developer API:** Currently closed/invite-only to the public (`"We currently aren't offering the API service"`).
* **Official Hackathon Workflow:** Participants use the **Wispr Flow Desktop App** to dictate directly into OrderBolo's transcript box via their global hotkey (e.g. `Fn`).
* The UI was upgraded to clearly explain this workflow and removed confusing API key prompts.

### B. Phonetic & Speech Recognition Resolution
When speaking Hindi/Hinglish to standard browser engines, speech-to-text models introduce known phonetic errors. The parser ([`lib/parser.ts`](file:///c:/Users/dahod/OneDrive/Desktop/College_DSCE/HACKATHONS/Scaler_Wisper_Flow/OrderBolo/lib/parser.ts)) was equipped with an intelligent normalizer:

| Spoken Dialect / Browser Hearing | Root Cause | Normalized Output | Parsed Action |
| :--- | :--- | :--- | :--- |
| `"dough filer coffee"` | "do" (2 in Hindi) heard as "dough"; "filer" for "filter" | `"2 Filter Coffee"` | SKU: `FC-003`, Qty: 2 |
| `"egg paneer tika sand which"` | "ek" (1 in Hindi) heard as "egg"; "tika sand which" | `"1 Paneer Tikka Sandwich"` | SKU: `PT-005`, Qty: 1 |
| `"Table to"` / `"Table two"` | Number words or homophones for table numbers | `"Table 2"` | Table: `2` |
| `"better naan"` / `"button naan"` | Indian accent misrecognition for "butter naan" | `"Butter Naan"` | SKU: `BN-006`, Qty: 1 |
| `"chickan biriyani"` | Phonetic spelling variation | `"Chicken Biryani"` | SKU: `CB-007` (Triggers SOLD OUT) |
| `"Sample 1"` / `"Sample 2"` | Direct voice shortcut commands | Expands to full sample text | Auto-populates & parses |

---

## 🍲 Pre-Loaded Seed Menu

Hardcoded in state for SKU matching and demo resilience:

| SKU | Item Name | Price (₹) | Default Stock Status | Modifiers / Aliases Supported |
| :--- | :--- | :---: | :---: | :--- |
| `MD-001` | **Masala Dosa** | ₹120 | ✅ In Stock | `dosa`, `masala dose`, `crispy dosa`, `EXTRA CRISPY` |
| `FC-003` | **Filter Coffee** | ₹60 | ✅ In Stock | `filer coffee`, `coffee`, `kaapi`, `hot coffee` |
| `CC-004` | **Cold Coffee** | ₹140 | ✅ In Stock | `iced coffee`, `chilled coffee`, `cold frappe` |
| `PT-005` | **Paneer Tikka Sandwich**| ₹180 | ✅ In Stock | `paneer sandwich`, `tika sand which`, `GRILLED` |
| `BN-006` | **Butter Naan** | ₹50 | ✅ In Stock | `naan`, `butter nan`, `button naan` |
| `CB-007` | **Chicken Biryani** | ₹260 | ❌ **SOLD OUT** | `biryani`, `biriyani`, `briyani` (Triggers alert) |

---

## 🎬 90-Second Judge Demo Flow

Follow this sequence for judging or video submissions:

1. **Wispr Flow / Speech Capture:**
   - Dictate: *"Table 3 wants two masala dosa, one filter coffee, and make the dosa extra crispy."*
   - Verifies voice capture, modifier extraction (`★ EXTRA CRISPY`), and table assignment (`Table 3`).
2. **Hinglish & Modifiers:**
   - Dictate or tap Sample 2 (or say *"Sample 2"*):
     *"Table 5 ek paneer tikka sandwich grilled aur do cold coffee."*
   - Verifies Hinglish numbers (`ek` $\rightarrow$ 1, `do`/`dough` $\rightarrow$ 2) and `★ GRILLED` modifier.
3. **Trigger Out-of-Stock Edge Case:**
   - Dictate or tap Sample 3:
     *"Table 2 one chicken biryani and one butter naan."*
   - Triggers Web Audio alarm chime and red banner: *"Chicken Biryani is SOLD OUT"*.
   - Tap **"Remove Chicken Biryani"**; allow Butter Naan to proceed.
4. **Dual Dispatch & Tax Bill:**
   - Tap **"Confirm & Send to Kitchen"**.
   - Show simultaneous real-time updates on both Center KDS and Right Table Drawer.
   - Open **"Generate Final Receipt"** to showcase the 5% GST calculation and print layout.

---

## 💻 Repository Structure

```
OrderBolo/
├── app/
│   ├── api/
│   │   ├── parse-order/route.ts      # LLM structured prompt + heuristic parser
│   │   └── wispr-flow/route.ts       # Backend audio route
│   ├── globals.css                   # Custom animations, pulses, and scrollbars
│   ├── layout.tsx                    # Root layout & POS meta headers
│   └── page.tsx                      # 3-Pane Command Center & synchronized state
├── components/
│   ├── BillingDrawer.tsx             # Table GST aggregation & itemized bill
│   ├── DemoGuideModal.tsx            # 90-second judge presentation guide
│   ├── Header.tsx                    # Top navigation, status pills, mobile tabs
│   ├── KitchenDisplayScreen.tsx      # KDS order tickets & chef inventory toggles
│   ├── ReceiptModal.tsx              # Printable GST invoice & confetti settlement
│   └── WaiterTerminal.tsx            # Voice input, phonetic cleaner, order card
├── lib/
│   ├── audio-recorder.ts             # 16kHz WAV mono audio recorder
│   ├── menu.ts                       # Seed menu data with extensive alias maps
│   ├── parser.ts                     # Deterministic Hinglish & modifier parser
│   ├── sound.ts                      # Web Audio API sound effects (beeps & chimes)
│   └── types.ts                      # TypeScript models for POS, KDS & billing
├── package.json                      # Next.js 14, Lucide, Tailwind, Canvas Confetti
└── README.md                         # Documentation & run instructions
```

---

## 🚀 Running the Project

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

Application URL: `http://localhost:3000`
Production build: `npm run build && npm start`
