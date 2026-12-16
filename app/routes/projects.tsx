import type { MetaFunction } from "react-router";
import { Link } from "react-router";
import { PageLayout } from "../components/editorial/PageLayout";
import { Reveal } from "../components/editorial/Reveal";
import { projects } from "../data/projects";

export const meta: MetaFunction = () => [
  { title: "Projets — Kahyl Salhi" },
  {
    name: "description",
    content:
      "Huit projets de formation autour des systèmes, des réseaux et du développement.",
  },
];

export default function Projects() {
  return (
    <PageLayout>
      <main className="page-content project-index-page" id="contenu">
        <section aria-labelledby="projects-title" className="projects-hero">
          <p className="projects-hero__eyebrow mono">
            Portfolio / BTS SIO — SISR
          </p>
          <div className="projects-hero__title-wrap">
            <h1 id="projects-title">
              Des idées
              <span> mises à l’épreuve.</span>
            </h1>
            <p className="projects-hero__description">
              Études de cas de formation. Les démonstrations, simulations,
              travaux partiels et informations à confirmer sont signalés comme
              tels.
            </p>
          </div>
          <div aria-hidden="true" className="projects-hero__count">
            <span>{String(projects.length).padStart(2, "0")}</span>
            <i />
            <i />
            <i />
          </div>
          <div className="projects-hero__footer mono">
            <span>01 — {String(projects.length).padStart(2, "0")} / Études de cas</span>
            <span>Systèmes · Réseaux · Développement</span>
          </div>
        </section>
        <div className="project-index__intro mono">
          <span>Index des projets</span>
          <span>Ouvrir une étude ↘</span>
        </div>
        <ol aria-label="Huit projets" className="project-index">
          {projects.map((project, index) => (
            <li className="project-index__item" key={project.slug}>
              <Reveal>
                <Link
                  className={`project-card${project.media?.[0] ? " project-card--has-preview" : ""}`}
                  to={`/projets/${project.slug}`}
                >
                  <span aria-hidden="true" className="project-card__number mono">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="project-card__body">
                    <span className="project-card__eyebrow mono">
                      {project.statusLabel}
                    </span>
                    <span className="project-card__title">{project.title}</span>
                    <span className="project-card__summary">
                      {project.summary}
                    </span>
                    <span className="project-card__technologies">
                      <span className="visually-hidden">Technologies :</span>
                      {project.technologies.map((technology) => (
                        <span
                          className="project-card__technology mono"
                          key={technology}
                        >
                          {technology}
                        </span>
                      ))}
                    </span>
                  </span>
                  {project.media?.[0] ? (
                    <span
                      aria-hidden="true"
                      className="project-card__preview"
                    >
                      <img
                        alt=""
                        decoding="async"
                        loading="lazy"
                        src={project.media[0].src}
                      />
                    </span>
                  ) : (
                    <span aria-hidden="true" className="project-card__art">
                      <i />
                      <i />
                      <i />
                    </span>
                  )}
                  <span aria-hidden="true" className="project-card__arrow">
                    Ouvrir <span>↗</span>
                  </span>
                </Link>
              </Reveal>
            </li>
          ))}
        </ol>
        <p className="editorial-note project-index-page__note">
          Les informations sont limitées aux éléments recensés. Les dates, rôles
          individuels et résultats non vérifiés ne sont pas extrapolés.
        </p>
      </main>
    </PageLayout>
  );
}
