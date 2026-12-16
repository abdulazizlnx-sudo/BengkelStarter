import type { Metadata, Viewport } from "next";
import DaftarServiceWorker from "./DaftarServiceWorker";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pengingat Servis Bengkel",
  description: "Pengingat servis motor untuk bengkel.",
  applicationName: "Pengingat Servis Bengkel",
  appleWebApp: {
    capable: true,
    title: "Servis Bengkel",
    statusBarStyle: "default",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
};

export const viewport: Viewport = {
  themeColor: "#171717",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id">
      <body className="min-h-dvh bg-white text-neutral-900 antialiased">
        <DaftarServiceWorker />
        {children}
      </body>
    </html>
  );
}
