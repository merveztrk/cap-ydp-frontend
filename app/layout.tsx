import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "T.C. Selçuk Üniversitesi · ÇAP & YDP Akademik Takip Portalı",
  description:
    "T.C. Selçuk Üniversitesi Çift Anadal (ÇAP) ve Yandal (YDP) Programları Akademik Takip ve Yönetim Sistemi",
};

export const viewport: Viewport = {
  themeColor: "#1c458b",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr">
      <body className="bg-[#f8fafc] text-[#1e293b] antialiased">
        {children}
      </body>
    </html>
  );
}
