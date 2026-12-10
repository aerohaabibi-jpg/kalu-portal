import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "@/lib/cart";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AskKalu from "@/components/AskKalu";

export const metadata: Metadata = {
  title: "KALU — Own Your Shade",
  description: "KALU. Born in Sri Lanka. Made for the world. Premium men's and women's fashion — Anyone Can Style.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;700&family=Inter:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <CartProvider>
          <Header />
          <main className="mx-auto max-w-7xl px-4">{children}</main>
          <Footer />
          <AskKalu />
        </CartProvider>
      </body>
    </html>
  );
}
