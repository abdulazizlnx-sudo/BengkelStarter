import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pengingat Servis Bengkel",
  description: "Pengingat servis motor untuk bengkel.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id">
      <body className="min-h-dvh bg-white text-neutral-900 antialiased">
        {children}
      </body>
    </html>
  );
}
