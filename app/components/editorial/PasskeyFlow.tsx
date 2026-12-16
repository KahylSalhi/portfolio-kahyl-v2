import { useEffect, useState } from "react";

const methods = [
  { label: "Empreinte", result: "Empreinte vérifiée sur l’appareil." },
  { label: "Visage", result: "Visage vérifié sur l’appareil." },
  { label: "PIN", result: "PIN vérifié sur l’appareil." },
] as const;

const stages = [
  {
    label: "Défi",
    travel: "Le serveur envoie un défi",
    arrow: "←",
    title: "Le site envoie un défi.",
    description:
      "Le serveur génère une valeur aléatoire, différente à chaque connexion, et demande à l’appareil de la signer.",
  },
  {
    label: "Déverrouillage",
    travel: "Rien ne circule",
    arrow: "•",
    title: "La personne déverrouille sa clé.",
    description:
      "Le déverrouillage habituel de l’appareil autorise l’usage de la clé privée. Choisir une méthode :",
  },
  {
    label: "Signature",
    travel: "L’appareil renvoie la signature",
    arrow: "→",
    title: "Le serveur vérifie la signature.",
    description:
      "La clé privée signe le défi. Le serveur contrôle cette signature avec la clé publique qu’il a enregistrée.",
  },
] as const;

export function PasskeyFlow() {
  const [activeStage, setActiveStage] = useState(0);
  const [method, setMethod] = useState(0);
  const [ready, setReady] = useState(false);
  const stage = stages[activeStage];

  useEffect(() => setReady(true), []);

  return (
    <div
      aria-label="Schéma d’une connexion avec une Passkey"
      className="watch-flow"
      data-interactive={ready ? "true" : undefined}
      role="group"
    >
      <div className="passkey-diagram">
        <div
          className={`passkey-node${activeStage > 0 ? " passkey-node--active" : ""}`}
        >
          <span className="mono">VOTRE APPAREIL</span>
          <strong>Clé privée</strong>
          <span>Jamais envoyée au site</span>
        </div>
        <div className="passkey-link">
          <span aria-hidden="true" className="passkey-link__arrow">
            {stage.arrow}
          </span>
          <span className="mono">{stage.travel}</span>
        </div>
        <div
          className={`passkey-node${activeStage !== 1 ? " passkey-node--active" : ""}`}
        >
          <span className="mono">SERVEUR DU SITE</span>
          <strong>Clé publique</strong>
          <span>Enregistrée à la création</span>
        </div>
      </div>

      <ol className="watch-flow__steps passkey-steps" aria-label="Étapes de la connexion">
        {stages.map((item, index) => (
          <li key={item.label}>
            <button
              aria-current={activeStage === index ? "step" : undefined}
              className={
                activeStage === index
                  ? "watch-flow__step watch-flow__step--active"
                  : "watch-flow__step"
              }
              onClick={() => setActiveStage(index)}
              type="button"
            >
              <span className="watch-flow__step-index mono">0{index + 1}</span>
              <span>{item.label}</span>
            </button>
          </li>
        ))}
      </ol>

      <div className="watch-flow__detail" aria-live="polite" aria-atomic="true">
        <div>
          <h3>{stage.title}</h3>
          <p>{stage.description}</p>
          {activeStage === 1 ? (
            <>
              <div className="passkey-methods">
                {methods.map((item, index) => (
                  <button
                    aria-pressed={method === index}
                    key={item.label}
                    onClick={() => setMethod(index)}
                    type="button"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <p>{methods[method].result}</p>
            </>
          ) : null}
          {activeStage === 2 ? (
            <p className="watch-flow__decision watch-flow__decision--autorisé">
              <span className="mono">RÉSULTAT</span>
              <strong>Accès autorisé</strong>
              <span>Signature valide, sans aucun mot de passe transmis.</span>
            </p>
          ) : null}
        </div>
      </div>

      <div className="watch-flow__controls">
        <button
          disabled={activeStage === 0}
          onClick={() => setActiveStage((current) => current - 1)}
          type="button"
        >
          Étape précédente
        </button>
        <span className="mono">0{activeStage + 1} / 03</span>
        <button
          disabled={activeStage === stages.length - 1}
          onClick={() => setActiveStage((current) => current + 1)}
          type="button"
        >
          Étape suivante
        </button>
      </div>
    </div>
  );
}
