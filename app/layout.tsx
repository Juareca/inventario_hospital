import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Sidebar } from "@/components/Sidebar";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Inventario Tecnológico · Hospital",
    template: "%s · Inventario TI",
  },
  description:
    "Inventario de computadoras e impresoras del hospital con historial de mantenimiento.",
};

export const viewport: Viewport = {
  themeColor: "#0f172a",
  viewportFit: "cover", // permite usar las zonas seguras del iPhone (notch / barra inferior)
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-slate-50 md:flex-row">
        <Sidebar />
        <main className="min-w-0 flex-1 overflow-x-clip px-4 pt-5 pb-[calc(5.5rem+env(safe-area-inset-bottom))] sm:px-6 md:px-8 md:py-8">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </body>
    </html>
  );
}
