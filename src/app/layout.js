import { Playfair_Display, Inter } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { AuthProvider } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppWidget from "@/components/WhatsAppWidget";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

export const metadata = {
  title: "BS Dressing Service | Cuisines & Dressings de Luxe sur Mesure",
  description: "BS Dressing Service est le leader de l'aménagement haut de gamme : cuisines modernes, dressings sur mesure, meubles TV, chambres et mobilier personnalisé en Afrique. Découvrez l'excellence artisanale.",
  keywords: ["meubles sur mesure", "dressings de luxe", "cuisine moderne", "meubles TV", "aménagement intérieur", "Libreville", "Gabon", "BS Dressing"],
  authors: [{ name: "BS Dressing Service" }],
  viewport: "width=device-width, initial-scale=1",
  robots: "index, follow",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="fr"
      className={`${playfair.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans bg-background text-foreground selection:bg-gold selection:text-background transition-colors duration-300">
        <AuthProvider>
          <CartProvider>
            {/* Notification Toast Container can sit here or dynamically within contexts */}
            <Navbar />
            <main className="flex-grow pt-20">{children}</main>
            <Footer />
            <WhatsAppWidget />
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
