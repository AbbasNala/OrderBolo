# OrderBolo 🎙️🍽️
**Voice-First Restaurant Order-to-KOT & Real-Time GST Billing Dashboard**  
*Built for Scaler × Wispr Flow Hackathon (Round 2)*

OrderBolo transforms the chaotic ordering workflow of Indian cafes and casual restaurants. Waiters speak naturally (in English or Hinglish), and OrderBolo instantly parses quantities, cooking instructions/modifiers, checks live kitchen inventory in <300ms, and simultaneously generates Kitchen Order Tickets (KOT) on the Kitchen Display Screen (KDS) while calculating running itemized GST bills for tables with zero manual entry.

---

## 🎙️ 3 Ways Voice Input Works (Wispr Flow Integration)

You can use any of the three modes in the Left Pane:

1. **Wispr Flow Cloud API Mode (`/api/wispr-flow`):**
   - Click **"Add Wispr Key"** in the top-right of the terminal to enter your Wispr Flow API Key (or set `WISPR_FLOW_API_KEY` in `.env.local`).
   - OrderBolo records true 16kHz mono PCM audio via the browser microphone, encodes it into base64 WAV, and calls the official Wispr Flow Cloud API endpoint:
     `https://platform-api.wisprflow.ai/api/v1/dash/api`
   - Wispr Flow returns the transcribed text, which auto-parses into the order!

2. **Wispr Flow Desktop App Mode (Recommended for Live Screen Share):**
   - Keep the Wispr Flow app open on your computer.
   - Click inside the Voice Transcript box, press your Wispr Flow global shortcut (e.g. `Fn` or your configured hotkey), and dictate naturally.
   - Wispr Flow types the transcription into the box, and OrderBolo auto-parses it after a 700ms pause!

3. **In-Browser Web Speech Mode (Offline / Zero-Config Fallback):**
   - Uses the browser's native Web Speech API with our custom **Indian Accent & Hinglish Phonetic Normalizer**.
   - Accurately maps Hinglish numbers (`ek` → 1, `do` → 2, `teen` → 3), phonetic quirks (`egg` → `ek`, `sand which` → `sandwich`, `paneer tika` → `paneer tikka`), and voice command shortcuts (*Saying "Sample 2" or "Sample 3"*).

---

## 🚀 Quick Start (Running the Demo)

### 1. Install Dependencies
```bash
npm install
```

### 2. Start the Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🎬 90-Second Judge Demo Flow (Checklist)

Click the **"Demo Script"** button in the header or follow this sequence:

1. **Voice Input (Wispr Flow or Mic):**
   - Dictate: *"Table 3 wants two masala dosa, one filter coffee, and make the dosa extra crispy."*
   - Shows Table 3, Masala Dosa (2x) with badge `★ EXTRA CRISPY`, and Filter Coffee (1x).

2. **Hinglish + Modifiers:**
   - Dictate or click Sample 2 (or say *"Sample 2"*):
     *"Table 5 ek paneer tikka sandwich grilled aur do cold coffee."*
   - Shows Hinglish numbers (`ek` → 1, `do` → 2) and `★ GRILLED` modifier.

3. **Trigger Sold-Out Alert:**
   - Dictate or click Sample 3 (or say *"Sample 3"*):
     *"Table 2 one chicken biryani and one butter naan."*
   - Triggers audible warning chime and red banner: *"Chicken Biryani is SOLD OUT"*.
   - Tap **"Remove Chicken Biryani"** to proceed with Butter Naan.

4. **Dual Dispatch & GST Receipt:**
   - Tap **"Confirm & Send to Kitchen"**.
   - Both the KDS ticket (Center) and Table Bill (Right) update at the exact same instant.
   - Click **"Generate Final Receipt"** for the GST print preview & settlement confetti 🎉.

---

## 📋 Pre-Loaded Indian Cafe Seed Menu

| SKU | Dish Name | Price | Default Stock Status | Aliases |
| :--- | :--- | :--- | :--- | :--- |
| `MD-001` | **Masala Dosa** | ₹120 | ✅ In Stock | `dosa`, `masala dose` |
| `FC-003` | **Filter Coffee** | ₹60 | ✅ In Stock | `coffee`, `south indian coffee` |
| `CC-004` | **Cold Coffee** | ₹140 | ✅ In Stock | `iced coffee` |
| `PT-005` | **Paneer Tikka Sandwich** | ₹180 | ✅ In Stock | `paneer sandwich`, `tikka sandwich` |
| `BN-006` | **Butter Naan** | ₹50 | ✅ In Stock | `naan`, `butter roti` |
| `CB-007` | **Chicken Biryani** | ₹260 | ❌ **SOLD OUT** | `biryani` |
