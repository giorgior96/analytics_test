import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Batoo API Test",
  description: "Search and stats smoke test for the Batoo production API.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
