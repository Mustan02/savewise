import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SaveWise — make room for what matters",
  description:
    "Understand your spending, make a realistic savings plan, and put a little more toward the life you want.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
