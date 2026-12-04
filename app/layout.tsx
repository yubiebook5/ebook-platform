import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EBook — Share what you learn",
  description: "A student-powered library for notes, books, and engineering study material.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}