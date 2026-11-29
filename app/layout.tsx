import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "OrderBolo — Voice-First POS, KDS & Auto-Billing",
  description: "Next-gen voice-driven restaurant order-to-KOT and GST auto-billing powered by Wispr Flow & LLM structured parsing.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
