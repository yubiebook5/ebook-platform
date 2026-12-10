// Shared setup for every page: browser metadata, global styles and the theme switch.
import type { Metadata } from "next";
import "./globals.css";
import ThemeProvider from "@/components/theme-provider";
import MobileNav from "@/components/mobile-nav";

export const metadata: Metadata = {
  title: "EBook — Share what you learn",
  description: "A student-powered library for notes, books, and engineering study material.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning><body><script dangerouslySetInnerHTML={{ __html: `try { document.documentElement.dataset.theme = localStorage.getItem("ebook-theme") === "dark" ? "dark" : "light"; } catch (_) { document.documentElement.dataset.theme = "light"; }` }} /><ThemeProvider>{children}<MobileNav /></ThemeProvider></body></html>;
}