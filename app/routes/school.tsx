import type { MetaFunction } from "react-router";
import { PageIntro } from "../components/editorial/PageIntro";
import { PageLayout } from "../components/editorial/PageLayout";

export const meta: MetaFunction = () => [
  { title: "École et parcours — Kahyl Salhi" },
  {
    name: "description",
    content:
      "Kahyl Salhi, étudiant en deuxième année de BTS SIO option SISR au CFA INSTA.",
  },
];

export default function School() {
  return (
    <PageLayout>
      <main className="page-content" id="contenu">
        <PageIntro
          index="04"
          title="Mon école et ma formation."
          description="Je prépare un BTS SIO option SISR au CFA INSTA, où je suis actuellement en deuxième année."
        />
        <section className="school-identity" aria-labelledby="school-title">
          <img
            alt="Logo du CFA INSTA"
            className="school-identity__logo"
            height="388"
            src="/assets/images/school/cfa-insta-logo.png"
            width="597"
          />
          <div>
            <p className="eyebrow">Établissement actuel</p>
            <h2 id="school-title">CFA INSTA</h2>
            <p>
              J’y suis actuellement en deuxième année de BTS Services
              Informatiques aux Organisations, option SISR — Solutions
              d’infrastructure, systèmes et réseaux. Je recherche une alternance
              en informatique, notamment en systèmes, réseaux ou support
              informatique.
            </p>
          </div>
        </section>
      </main>
    </PageLayout>
  );
}
