import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DSA Journey",
  description: "A focused LeetCode and DSA practice workspace."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body>{children}</body>
    </html>
  );
}
