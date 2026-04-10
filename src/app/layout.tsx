import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Note App - แอปจดโน้ต",
  description: "แอปจดโน้ตออนไลน์ จัดการโน้ตและโฟลเดอร์ได้ง่ายๆ",
  icons: {
    icon: "https://z-cdn.chatglm.cn/z-ai/static/logo.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th" suppressHydrationWarning>
      <body>
        {children}
      </body>
    </html>
  );
}
