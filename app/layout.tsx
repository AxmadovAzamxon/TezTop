import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import { Toaster } from "react-hot-toast";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "cyrillic"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: "TEZTOP — AI Shopping Assistant",
  description:
    "Sun'iy intellekt yordamida eng maqbul mahsulotni toping. TEZTOP narx, sifat, reyting va boshqa omillarni tahlil qilib sizga eng yaxshi tanlovni tavsiya qiladi.",
  keywords: ["TEZTOP", "AI Shopping", "narx solishtirish", "mahsulot tavsiya", "online shopping", "Uzbekistan"],
};

import { SpeedInsights } from "@vercel/speed-insights/next";
import SmoothScrolling from "@/components/SmoothScrolling";
import { LanguageProvider } from "@/lib/i18n/LanguageContext";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="uz" className={`${inter.variable} ${outfit.variable} antialiased`}>
      <head>
      </head>
      <body className="min-h-full flex flex-col">
        <LanguageProvider>
          <SmoothScrolling>
            {children}
            <SpeedInsights />
          </SmoothScrolling>
          <Toaster
            position="bottom-right"
            toastOptions={{
              duration: 3500,
              style: {
                background: '#192837',
                color: '#fff',
                borderRadius: '14px',
                fontSize: '14px',
                boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
              },
            }}
          />
        </LanguageProvider>
      </body>
    </html>
  );
}

