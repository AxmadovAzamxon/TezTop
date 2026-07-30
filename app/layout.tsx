import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "react-hot-toast";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "cyrillic"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: "TEZTOP — AI Shopping Assistant",
  description:
    "Sun'iy intellekt yordamida eng maqbul mahsulotni toping. TEZTOP narx, sifat, reyting va boshqa omillarni tahlil qilib sizga eng yaxshi tanlovni tavsiya qiladi.",
  keywords: ["TEZTOP", "AI Shopping", "narx solishtirish", "mahsulot tavsiya", "online shopping", "Uzbekistan"],
};

import SmoothScrolling from "@/components/SmoothScrolling";
import { LanguageProvider } from "@/lib/i18n/LanguageContext";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="uz" className={`${inter.variable} h-full antialiased`}>
      <head>
        <link
          rel="stylesheet"
          href="https://db.onlinewebfonts.com/c/04e6981992c0e2e7642af2074ebe3901?family=Helvetica+Now+Display+Bold"
        />
      </head>
      <body className="min-h-full flex flex-col">
        <LanguageProvider>
          <SmoothScrolling>
            {children}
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

