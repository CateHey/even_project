import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "even — the AI copilot for women's financial independence",
  description:
    "even shows each woman her exact super gap, why it's there, and how to win it back. Instant, transparent, cited. Guidance, not regulated advice.",
  openGraph: {
    title: "even — Find Your Gap",
    description:
      "Australian women retire with about $50,000 less super than men. even shows you your exact gap, why it's there, and how to win it back.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
