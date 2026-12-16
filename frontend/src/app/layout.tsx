// frontend/src/app/layout.tsx — Mise en page racine : langue, polices (Geist, Bricolage) et métadonnées
import type { Metadata, Viewport } from "next";
import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import { Bricolage_Grotesque } from "next/font/google";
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
      <body className="flex min-h-full flex-col bg-bg text-fg">{children}</body>
    </html>
  );
}
