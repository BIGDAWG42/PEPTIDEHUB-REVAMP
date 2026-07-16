import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Providers } from "@/components/providers";
import { Navbar } from "@/components/layout/navbar";
import { MobileNav } from "@/components/layout/mobile-nav";
import { Footer } from "@/components/layout/footer";

export const metadata: Metadata = {
  title: {
    default: "Peptide Hub — Scientific Peptide Research Platform",
    template: "%s | Peptide Hub",
  },
  description:
    "A premium scientific platform for peptide research, education, calculators, and comparison tools. Explore the peptide knowledge database.",
  keywords: [
    "peptide",
    "research",
    "science",
    "calculator",
    "reconstitution",
    "molecular",
  ],
  authors: [{ name: "Peptide Hub" }],
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f5f7" },
    { media: "(prefers-color-scheme: dark)", color: "#0d1117" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
      suppressHydrationWarning
    >
      <body className="relative flex min-h-full flex-col bg-background overflow-x-hidden">
        {/* Global Background Neon Orbs */}
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
          <div className="absolute -top-40 left-1/4 h-[450px] w-[700px] rounded-full bg-gradient-to-br from-cyan-500/10 via-teal-500/5 to-transparent blur-3xl animate-pulse-glow" />
          <div className="absolute top-1/2 right-1/4 h-[450px] w-[700px] rounded-full bg-gradient-to-br from-purple-500/8 via-indigo-500/4 to-transparent blur-3xl animate-pulse-glow" style={{ animationDelay: "3s" }} />
        </div>

        <div className="relative z-10 flex min-h-full flex-col">
          <Providers>
            <Navbar />
            <main className="flex-1 px-4 py-6 pb-20 lg:px-6 lg:pb-6">
              <div className="mx-auto max-w-7xl">{children}</div>
            </main>
            <Footer />
            <MobileNav />
          </Providers>
        </div>
      </body>
    </html>
  );
}
