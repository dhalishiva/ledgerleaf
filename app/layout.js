import "./globals.css";

export const metadata = {
  title: "LedgerLeaf — Free accounting for everyone",
  description:
    "A free, web-based accounting tool. Ledgers, vouchers, GST-ready reports and inventory — no installation, works on any device.",
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="grain">{children}</body>
    </html>
  );
}
