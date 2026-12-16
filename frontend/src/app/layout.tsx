// frontend/src/app/layout.tsx — Mise en page racine : polices, métadonnées, en-tête, contenu et pied de page
import type { Metadata, Viewport } from "next";
import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import { Bricolage_Grotesque } from "next/font/google";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { ToastProvider } from "@/components/ui/toast";
import "./globals.css";

// Geist est embarquée dans le paquet `geist` (aucun accès réseau au build) ;
// Bricolage Grotesque, réservée aux titres, est téléchargée une fois au build par next/font
// puis servie par notre propre serveur (aucune requête vers Google côté visiteur)
const bricolage = Bricolage_Grotesque({
  subsets: ["latin", "latin-ext"],
  variable: "--font-bricolage",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "WavesFinder — le son original derrière n'importe quel edit",
    template: "%s · WavesFinder",
  },
  description:
    "Colle un lien TikTok : WavesFinder retrouve le morceau original, même accéléré ou ralenti, et le garde dans ta bibliothèque.",
};

export const viewport: Viewport = {
  themeColor: "#0b0a0d",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      className={`${GeistSans.variable} ${GeistMono.variable} ${bricolage.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-bg text-fg">
        <a
          href="#contenu"
          className="sr-only z-[60] rounded-lg bg-orange px-4 py-2 font-medium text-bg focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Aller au contenu
        </a>
        {/* Toasts au-dessus de tout : un « Annuler » survit à un changement de page */}
        <ToastProvider>
          <SiteHeader />
          {/* md:pt-6 : marge sous le menu pilule fixé en haut sur grand écran */}
          <main id="contenu" className="flex flex-1 flex-col md:pt-6">
            {children}
          </main>
          <SiteFooter />
        </ToastProvider>
      </body>
    </html>
  );
}
