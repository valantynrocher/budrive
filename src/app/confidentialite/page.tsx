import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Confidentialité et informations légales",
  description: "Comment Budrive traite les données du calculateur.",
};

export default function Privacy() {
  return (
    <main className="site-container privacy">
      <Link href="/" className="text-link">
        <ArrowLeft size={18} aria-hidden="true" /> Accueil
      </Link>
      <h1>Confidentialité et informations légales</h1>
      <h2>Données du calculateur</h2>
      <p>
        Les montants et informations sur le véhicule sont utilisés pour
        actualiser l’estimation dans votre navigateur. Ils ne sont ni envoyés à
        Budrive, ni sauvegardés par le calculateur. Un rechargement de la page
        efface la saisie.
      </p>
      <h2>Mesure d’audience</h2>
      <p>
        Cette version de Budrive n’intègre aucun service de mesure d’audience.
        L’hébergeur peut traiter des informations techniques liées à l’accès au
        site.
      </p>
      <h2>Éditeur et hébergement</h2>
      <p>
        Les informations sur l’éditeur, son contact et l’hébergeur sont à
        compléter avant la publication publique.
      </p>
    </main>
  );
}
