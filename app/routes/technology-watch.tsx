import type { MetaFunction } from "react-router";
import { PageLayout } from "../components/editorial/PageLayout";
import { PasskeyFlow } from "../components/editorial/PasskeyFlow";
import { Reveal } from "../components/editorial/Reveal";
import { passkeyNews, passkeySources } from "../data/technology-watch";

export const meta: MetaFunction = () => [
  { title: "Veille technologique — Passkeys — Kahyl Salhi" },
  {
    name: "description",
    content:
      "Les Passkeys : fonctionnement, actualités datées, avantages et limites d’une connexion sans mot de passe.",
  },
];

const risks = [
  {
    title: "Réutilisés",
    text: "Le même mot de passe sur plusieurs sites : une seule fuite peut ouvrir plusieurs comptes.",
  },
  {
    title: "Hameçonnés",
    text: "Une fausse page de connexion suffit à faire saisir le secret à un attaquant.",
  },
  {
    title: "Attaqués en masse",
    text: "Les mots de passe courts ou courants sont testés automatiquement.",
  },
];

const balance = [
  {
    title: "Avantages",
    points: [
      "Résistantes à l’hameçonnage : une Passkey ne sert que sur le service pour lequel elle a été créée.",
      "Aucun mot de passe à retenir, à saisir ou à réutiliser.",
      "Le serveur ne conserve qu’une clé publique, qui ne permet pas de se connecter.",
    ],
  },
  {
    title: "Limites",
    points: [
      "Un appareil infecté ou une session volée après la connexion restent des risques.",
      "La perte d’un appareil impose de prévoir une méthode de récupération.",
      "Un mot de passe ou un SMS laissé en secours reste une porte d’entrée.",
      "Tous les services et appareils ne sont pas encore compatibles.",
    ],
  },
];

function Cite({ ids }: { ids: readonly string[] }) {
  return (
    <span className="watch-cite">
      {ids.map((id) => {
        const index = passkeySources.findIndex((source) => source.id === id);

        return (
          <a
            aria-label={`Source ${index + 1} : ${passkeySources[index].title}`}
            href={`#source-${id}`}
            key={id}
          >
            [{index + 1}]
          </a>
        );
      })}
    </span>
  );
}

export default function TechnologyWatch() {
  return (
    <PageLayout>
      <main className="watch-page watch-page--brief" id="contenu">
        <header className="watch-hero">
          <div className="watch-hero__topline">
            <span>Veille technologique / BTS SIO SISR</span>
            <span className="mono">CYBERSÉCURITÉ — AUTHENTIFICATION</span>
          </div>
          <div className="watch-hero__body">
            <div>
              <p className="watch-hero__eyebrow">Se connecter autrement</p>
              <h1 id="watch-title">
                PASSKEYS<span>.</span>
              </h1>
              <p className="watch-hero__subtitle">
                Vers la fin des mots de passe&nbsp;?
              </p>
            </div>
            <p className="watch-hero__aside">
              Se connecter avec le déverrouillage de son appareil, sans mot de
              passe à saisir.
            </p>
          </div>
          <a className="watch-hero__scroll" href="#probleme">
            <span className="mono">DÉFILER POUR EXPLORER</span>
            <span aria-hidden="true">↓</span>
          </a>
        </header>

        <div className="watch-content">
          <Reveal>
            <section
              className="watch-section"
              id="probleme"
              aria-labelledby="watch-problem-title"
            >
              <div className="watch-section__marker">
                <p className="eyebrow">01 / Le problème</p>
              </div>
              <div className="watch-section__content">
                <h2 id="watch-problem-title">
                  Un mot de passe est un secret qui circule.
                </h2>
                <ul className="passkey-risks">
                  {risks.map((risk) => (
                    <li key={risk.title}>
                      <strong>{risk.title}</strong>
                      <span>{risk.text}</span>
                    </li>
                  ))}
                </ul>
                <p>
                  En mai 2025, Microsoft déclarait avoir observé l’année
                  précédente 7&nbsp;000 attaques par mot de passe par seconde.{" "}
                  <Cite ids={["microsoft-2025"]} />
                </p>
              </div>
            </section>
          </Reveal>

          <Reveal>
            <section
              className="watch-section"
              aria-labelledby="watch-definition-title"
            >
              <div className="watch-section__marker">
                <p className="eyebrow">02 / La définition</p>
                <span className="watch-section__symbol" aria-hidden="true">
                  PK
                </span>
              </div>
              <div className="watch-section__content">
                <h2 id="watch-definition-title">
                  Qu’est-ce qu’une Passkey&nbsp;?
                </h2>
                <p className="watch-lead">
                  Un identifiant de connexion fondé sur les standards FIDO, qui
                  remplace le mot de passe. <Cite ids={["fido-passkeys"]} />
                </p>
                <p>
                  Elle repose sur une paire de clés : le site enregistre la clé
                  publique, la clé privée reste du côté de l’utilisateur.{" "}
                  <Cite ids={["passkeys-dev"]} />
                </p>
              </div>
            </section>
          </Reveal>

          <Reveal>
            <section className="watch-section" aria-labelledby="watch-demo-title">
              <div className="watch-section__marker">
                <p className="eyebrow">03 / Le fonctionnement</p>
                <span className="mono">INTERACTIF — 3 ÉTAPES</span>
              </div>
              <div className="watch-section__content">
                <h2 id="watch-demo-title">Une connexion en trois étapes.</h2>
                <PasskeyFlow />
                <p>
                  La biométrie reste sur l’appareil : elle n’est jamais envoyée
                  au serveur. <Cite ids={["fido-passkeys"]} /> La clé privée
                  peut être synchronisée entre les appareils d’une même personne
                  (Passkey synchronisée) ou rester liée à un seul, par exemple
                  une clé de sécurité. <Cite ids={["fido-passkeys"]} />
                </p>
              </div>
            </section>
          </Reveal>

          <Reveal>
            <section className="watch-section" aria-labelledby="watch-news-title">
              <div className="watch-section__marker">
                <p className="eyebrow">04 / Les actualités</p>
                <span className="mono">2025 — 2026</span>
              </div>
              <div className="watch-section__content">
                <h2 id="watch-news-title">Quatre dates à retenir.</h2>
                <ol className="passkey-news">
                  {passkeyNews.map((news) => (
                    <li key={news.publishedOn}>
                      <article className="watch-reference">
                        <time className="mono" dateTime={news.publishedOn}>
                          {news.publishedAt}
                        </time>
                        <p className="watch-reference__organization mono">
                          {news.organization}
                        </p>
                        <h3>{news.title}</h3>
                        <p>
                          {news.summary} <Cite ids={[news.sourceId]} />
                        </p>
                      </article>
                    </li>
                  ))}
                </ol>
              </div>
            </section>
          </Reveal>

          <Reveal>
            <section
              className="watch-section"
              aria-labelledby="watch-balance-title"
            >
              <div className="watch-section__marker">
                <p className="eyebrow">05 / Prendre du recul</p>
                <span className="mono">AVANTAGES & LIMITES</span>
              </div>
              <div className="watch-section__content">
                <h2 id="watch-balance-title">Un progrès, pas un bouclier.</h2>
                <div className="watch-balance__grid">
                  {balance.map((group) => (
                    <article className="watch-balance__card" key={group.title}>
                      <h3>{group.title}</h3>
                      <ul>
                        {group.points.map((point) => (
                          <li key={point}>{point}</li>
                        ))}
                      </ul>
                    </article>
                  ))}
                </div>
                <p className="watch-note">
                  Les Passkeys ne protègent pas contre toutes les cyberattaques :
                  elles sécurisent l’étape de la connexion.
                </p>
              </div>
            </section>
          </Reveal>

          <Reveal>
            <section
              className="watch-reflection"
              aria-labelledby="watch-reflection-title"
            >
              <p className="eyebrow">06 / BTS SIO SISR</p>
              <h2 id="watch-reflection-title">Mon analyse.</h2>
              <p>
                Pour moi, les Passkeys ne marquent pas encore la fin des mots de
                passe, mais le début de leur recul. En tant que futur technicien
                systèmes et réseaux, l’enjeu est surtout le déploiement :
                accompagner les utilisateurs pour l’enregistrement, prévoir la
                perte d’un appareil et encadrer les méthodes de secours. Elles
                renforcent l’authentification, mais ne remplacent ni les mises à
                jour, ni la gestion des droits, ni la supervision.
              </p>
            </section>
          </Reveal>

          <Reveal>
            <section
              className="watch-sources"
              aria-labelledby="watch-sources-title"
            >
              <div className="watch-sources__heading">
                <p className="eyebrow">07 / Documentation</p>
                <h2 id="watch-sources-title">Sources officielles.</h2>
              </div>
              <ol className="passkey-sources">
                {passkeySources.map((source, index) => (
                  <li id={`source-${source.id}`} key={source.id}>
                    <span className="mono" aria-hidden="true">
                      [{index + 1}]
                    </span>
                    <div>
                      <h3>{source.title}</h3>
                      <p>
                        {source.organization} · {source.date}
                      </p>
                      <a href={source.url} rel="noreferrer" target="_blank">
                        {source.url}
                      </a>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          </Reveal>
        </div>
      </main>
    </PageLayout>
  );
}
