import type { MetaFunction } from "react-router";
import { Link, useLoaderData } from "react-router";
import { BioVisionTopology } from "../components/editorial/BioVisionTopology";
import { DevelopedSkills } from "../components/editorial/DevelopedSkills";
import { PageLayout } from "../components/editorial/PageLayout";
import { VerifiedAddressingPlan } from "../components/editorial/VerifiedAddressingPlan";
import { ProjectGallery } from "../components/gallery/ProjectGallery";
import { useGalleryController } from "../components/gallery/useGalleryController";
import { ciscoAddressingPlan } from "../data/cisco-rip-evidence";
import { getProjectGallery } from "../data/galleries";
import { getProjectBySlug, projects } from "../data/projects";
import { projectSkills } from "../data/project-skills";
import type { ProjectStatus } from "../data/types";

export async function loader({ params }: { params: { slug?: string } }) {
  const project = getProjectBySlug(params.slug);
  return {
    project,
    gallery: project ? (getProjectGallery(project.slug) ?? null) : null,
  };
}

export const meta: MetaFunction = ({ params }) => {
  const project = getProjectBySlug(params.slug);

  return [
    {
      title: project
        ? `${project.title} — Kahyl Salhi`
        : "Projet introuvable — Kahyl Salhi",
    },
    {
      name: "description",
      content: project?.summary ?? "Cette étude de cas n’existe pas.",
    },
  ];
};

const statusMarker: Record<ProjectStatus, string> = {
  "working-demo": "filled",
  prototype: "filled",
  operational: "filled",
  simulation: "outline",
  partial: "coral",
  unverified: "coral",
};

export default function ProjectDetail() {
  const { project, gallery } = useLoaderData<typeof loader>();
  const controller = useGalleryController();

  if (!project) {
    return (
      <PageLayout>
        <main className="page-content not-found" id="contenu">
          <p className="eyebrow">Projet / Introuvable</p>
          <h1>Cette étude de cas n’existe pas.</h1>
          <Link className="text-link" to="/projets">
            Retour aux projets <span aria-hidden="true">↗</span>
          </Link>
        </main>
      </PageLayout>
    );
  }

  const position = projects.findIndex((item) => item.slug === project.slug);
  const previous = projects[position - 1];
  const next = projects[position + 1];
  const evidence = gallery?.stages ?? [];
  const showPlan = project.slug === "cisco-rip" && gallery;
  const { environment, remaining } = project.caseStudy;
  const isBioVision = project.slug === "biovision";

  return (
    <PageLayout>
      <main className="page-content case-thread" id="contenu">
        <Link className="case-thread__back" to="/projets">
          <span aria-hidden="true">←</span> Tous les projets
        </Link>

        <header className="case-thread__header">
          <span aria-hidden="true" className="case-thread__node case-thread__node--head" />
          <p className="case-thread__path">/projets/{project.slug}</p>
          <h1
            className={
              project.title.length > 55
                ? "case-thread__title case-thread__title--long"
                : "case-thread__title"
            }
          >
            {project.title}
          </h1>
          <div className="case-thread__intro">
            <p className="case-thread__summary">{project.summary}</p>
            <dl className="case-thread__facts">
              <div>
                <dt>Statut</dt>
                <dd>
                  <span
                    aria-hidden="true"
                    className={`case-thread__status case-thread__status--${statusMarker[project.status]}`}
                  />
                  {project.statusLabel}
                </dd>
              </div>
              <div>
                <dt>Outils</dt>
                <dd>
                  <ul aria-label="Technologies" className="case-thread__tools">
                    {project.technologies.map((technology) => (
                      <li key={technology}>{technology}</li>
                    ))}
                  </ul>
                </dd>
              </div>
              {!gallery ? (
                <div>
                  <dt>Preuves disponibles</dt>
                  <dd>Aucune capture publiée</dd>
                </div>
              ) : null}
              {evidence.length ? (
                <div>
                  <dt>Preuves disponibles</dt>
                  <dd>
                    <ul className="case-thread__evidence">
                      {evidence.map(({ stage, label, items }) => (
                        <li key={stage}>
                          <span>{label}</span>
                          <span>
                            {items.length} {items.length > 1 ? "captures" : "capture"}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
              ) : null}
            </dl>
          </div>
        </header>

        {gallery ? (
          <ProjectGallery controller={controller} gallery={gallery} key={gallery.slug} />
        ) : null}

        {showPlan ? (
          <VerifiedAddressingPlan
            items={gallery.items}
            onShowSource={controller.open}
            rows={ciscoAddressingPlan}
          />
        ) : null}

        <div className="case-thread__sections">
          <section aria-labelledby="case-context" className="case-thread__section">
            <span aria-hidden="true" className="case-thread__node" />
            <h2 id="case-context">Contexte</h2>
            <div className="case-thread__body">
              <p>{project.caseStudy.context}</p>
              {project.caseStudy.objectives.length ? (
                <>
                  <h3>Objectifs</h3>
                  <ul>
                    {project.caseStudy.objectives.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </>
              ) : null}
            </div>
          </section>

          {environment ? (
            <section aria-labelledby="case-environment" className="case-thread__section">
              <span aria-hidden="true" className="case-thread__node" />
              <h2 id="case-environment">Environnement technique</h2>
              <dl className="case-thread__environment">
                {environment.map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ) : null}

          <section aria-labelledby="case-work" className="case-thread__section">
            <span aria-hidden="true" className="case-thread__node" />
            <h2 id="case-work">
              {isBioVision ? "Architecture et étapes réalisées" : "Démarche"}
            </h2>
            <div className="case-thread__body">
              {isBioVision ? <BioVisionTopology /> : null}
              <ul>
                {project.caseStudy.workPerformed.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </section>

          <section aria-labelledby="case-results" className="case-thread__section">
            <span aria-hidden="true" className="case-thread__node" />
            <h2 id="case-results">
              {isBioVision ? "Tests et résultats vérifiés" : "Résultat"}
            </h2>
            <div className="case-thread__body">
              {project.caseStudy.outcome ? <p>{project.caseStudy.outcome}</p> : null}
              <ul>
                {project.results.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </section>

          <DevelopedSkills
            items={gallery?.items ?? []}
            onShowSource={controller.open}
            skills={projectSkills[project.slug]}
          />

          <section
            aria-labelledby="case-limitations"
            className="case-thread__section case-thread__section--limits"
          >
            <span aria-hidden="true" className="case-thread__node case-thread__node--limits" />
            <h2 id="case-limitations">
              {remaining ? "Difficultés et limites" : "Limites"}
            </h2>
            <div className="case-thread__body">
              <ul>
                {project.limitations.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </section>

          {remaining ? (
            <section aria-labelledby="case-remaining" className="case-thread__section">
              <span aria-hidden="true" className="case-thread__node case-thread__node--limits" />
              <h2 id="case-remaining">Travaux restant à terminer</h2>
              <div className="case-thread__body">
                <ul>
                  {remaining.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </section>
          ) : null}
        </div>

        <nav aria-label="Autres projets" className="case-thread__siblings">
          {previous ? (
            <Link rel="prev" to={`/projets/${previous.slug}`}>
              <span>Projet précédent</span>
              {previous.title}
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link rel="next" to={`/projets/${next.slug}`}>
              <span>Projet suivant</span>
              {next.title}
            </Link>
          ) : (
            <Link to="/projets">
              <span>Fin du parcours</span>
              Revenir aux huit projets
            </Link>
          )}
        </nav>
      </main>
    </PageLayout>
  );
}
