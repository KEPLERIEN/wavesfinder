// frontend/src/app/layout.tsx — Mise en page racine : langue, polices et métadonnées du site
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "WavesFinder",
  description: "Le son original derrière n'importe quel edit, même accéléré.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className="h-full antialiased">
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
