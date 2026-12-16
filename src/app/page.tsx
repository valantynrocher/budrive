import {
  ArrowDown,
  ArrowDownRight,
  ArrowUpRight,
  ChartNoAxesColumn,
  CircleCheck,
  Layers3,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { Calculator } from "@/features/vehicle-cost/presentation/calculator";

const benefits = [
  {
    icon: ChartNoAxesColumn,
    heading: "Un coût lisible",
    detail: "Vos dépenses ramenées au mois et à l’année.",
  },
  {
    icon: Layers3,
    heading: "Le détail par poste",
    detail: "Dépréciation, assurance, entretien et autres frais.",
  },
  {
    icon: ShieldCheck,
    heading: "Vos données restent ici",
    detail: "Gratuit, sans compte et calculé dans votre navigateur.",
  },
];

function Wordmark() {
  return (
    <span className="wordmark">
      <span className="brand-mark">
        <ChartNoAxesColumn size={18} strokeWidth={3} aria-hidden="true" />
      </span>
      Budrive
    </span>
  );
}

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#contenu">
        Aller au contenu
      </a>
      <header className="site-header">
        <nav
          className="site-container header-inner"
          aria-label="Navigation principale"
        >
          <a href="#contenu" aria-label="Budrive, accueil">
            <Wordmark />
          </a>
          <div className="header-links">
            <a className="header-method" href="#methode">
              Méthode
            </a>
            <a className="button button-outline" href="#calculateur">
              Calculateur <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>
        </nav>
      </header>
      <main id="contenu">
        <section
          className="hero site-container"
          aria-labelledby="titre-accueil"
        >
          <div>
            <p className="hero-label">Coûts de possession et d’entretien</p>
            <h1 id="titre-accueil">
              Combien vous coûte <em>votre voiture&nbsp;?</em>
            </h1>
            <p className="hero-copy">
              De l’achat à aujourd’hui, estimez ce que vous coûte votre voiture
              et voyez où va votre budget.
            </p>
            <div className="hero-actions">
              <a className="button button-primary" href="#calculateur">
                Estimer mon coût <ArrowDown size={18} aria-hidden="true" />
              </a>
              <a className="text-link" href="#methode">
                Comprendre le calcul
              </a>
            </div>
          </div>
          <div className="hero-visual">
            <div className="visual-top">
              <span>
                <ChartNoAxesColumn size={16} aria-hidden="true" /> Coût mensuel
                moyen
              </span>
              <span className="example-tag">Exemple</span>
            </div>
            <p className="example-price">
              161,67 <span>€</span>
            </p>
            <p className="example-period">Sur 60 mois de possession</p>
            <div className="example-chart" aria-hidden="true">
              <span />
              <span />
            </div>
            <dl className="example-breakdown">
              <div>
                <dt>
                  <span className="chart-key" /> Dépréciation
                </dt>
                <dd>7&nbsp;000&nbsp;€</dd>
              </div>
              <div>
                <dt>
                  <span className="chart-key chart-key-secondary" /> Assurance
                </dt>
                <dd>2&nbsp;700&nbsp;€</dd>
              </div>
            </dl>
          </div>
        </section>

        <div className="site-container benefits">
          {benefits.map(({ icon: Icon, heading, detail }) => (
            <div className="benefit" key={heading}>
              <Icon size={22} aria-hidden="true" />
              <div>
                <h2>{heading}</h2>
                <p>{detail}</p>
              </div>
            </div>
          ))}
        </div>

        <Calculator />

        <section
          id="methode"
          className="site-container method"
          aria-labelledby="titre-methode"
        >
          <div className="method-intro">
            <h2 id="titre-methode">Comment le coût est calculé</h2>
            <p>
              Le calcul part du jour de l’achat. Il additionne la perte de
              valeur du véhicule et les dépenses que vous avez renseignées.
            </p>
          </div>
          <div className="method-grid">
            <div>
              <span className="section-icon">
                <CircleCheck size={19} aria-hidden="true" />
              </span>
              <h3>Ce qui entre dans le calcul</h3>
              <p>
                Prix d’achat moins valeur actuelle, frais d’acquisition et
                d’immatriculation, assurance, entretien, réparations, contrôle
                technique et, à crédit, intérêts et frais déjà encourus.
              </p>
              <p>
                Si la voiture a pris de la valeur, cette appréciation réduit le
                coût calculé.
              </p>
            </div>
            <div>
              <span className="section-icon">
                <ArrowDownRight size={19} aria-hidden="true" />
              </span>
              <h3>Ce qui reste hors calcul</h3>
              <p>
                Carburant, recharge, péages, stationnement, autres frais de
                déplacement et capital du crédit. La LOA, la LLD et les dépenses
                futures ne sont pas couvertes.
              </p>
            </div>
            <div>
              <span className="section-icon">
                <Layers3 size={19} aria-hidden="true" />
              </span>
              <h3>Comment lire les moyennes</h3>
              <p>
                Le cumul est divisé par le nombre de mois depuis l’achat. Un
                mois entamé est calculé au prorata des jours entre deux
                anniversaires d’achat. La moyenne annuelle vaut douze fois la
                moyenne mensuelle avant arrondi.
              </p>
              <p>
                Les données inconnues laissent le résultat partiel. Si vos
                dépenses varient fortement, utilisez le cumul réellement payé
                depuis l’achat.
              </p>
            </div>
          </div>
        </section>
      </main>
      <footer className="site-footer">
        <div className="site-container footer-inner">
          <a href="#contenu" aria-label="Budrive, retour à l’accueil">
            <Wordmark />
          </a>
          <Link href="/confidentialite/">
            Confidentialité et informations légales
          </Link>
        </div>
      </footer>
    </>
  );
}
