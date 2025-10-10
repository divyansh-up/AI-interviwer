import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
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
  title: "AI Interviewer | Mock Interview Portal",
  description:
    "Practice domain-specific mock interviews with voice, instant feedback, and progress tracking.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <header className="border-b border-black/10 dark:border-white/10 bg-background sticky top-0 z-20">
          <div className="mx-auto max-w-6xl px-4 py-4 flex items-center justify-between">
            <Link href="/" className="font-semibold text-lg tracking-tight">
              AI Interviewer
            </Link>
            <nav className="flex items-center gap-4 text-sm">
              <Link className="hover:underline" href="/">Home</Link>
              <Link className="hover:underline" href="/interview">Interview</Link>
              <Link className="hover:underline" href="/dashboard">Dashboard</Link>
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-8 min-h-[calc(100vh-80px)]">
          {children}
        </main>
        <footer className="border-t border-black/10 dark:border-white/10">
          <div className="mx-auto max-w-6xl px-4 py-6 text-xs text-black/60 dark:text-white/60">
            © {new Date().getFullYear()} AI Interviewer. Practice better.
          </div>
        </footer>
      </body>
    </html>
  );
}
