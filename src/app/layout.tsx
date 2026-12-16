import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/geist";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Budrive — Le coût de votre voiture",
    template: "%s | Budrive",
  },
  description:
    "Estimez vos coûts de possession et d’entretien automobile depuis l’achat. Calcul gratuit, instantané et sans compte.",
  applicationName: "Budrive",
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: "Budrive",
    title: "Budrive — Le coût de votre voiture",
    description:
      "Estimez le coût de possession et d’entretien de votre voiture depuis l’achat.",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
