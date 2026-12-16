import type { MouseEvent } from "react";
import type { GalleryItem } from "../../data/galleries";
import type { DevelopedSkill } from "../../data/project-skills";

interface DevelopedSkillsProps {
  skills: DevelopedSkill[];
  items: GalleryItem[];
  onShowSource: (index: number, opener: HTMLElement) => void;
}

const pad = (value: number) => String(value).padStart(2, "0");

/** Skills read as a numbered list on the thread, each one pointing at its captures. */
export function DevelopedSkills({ skills, items, onShowSource }: DevelopedSkillsProps) {
  const showSource = (index: number) => (event: MouseEvent<HTMLButtonElement>) =>
    onShowSource(index, event.currentTarget);

  return (
    <section
      aria-labelledby="case-skills"
      className="case-thread__section case-thread__section--skills"
    >
      <span aria-hidden="true" className="case-thread__node" />
      <h2 id="case-skills">Compétences développées</h2>
      <ol className="skills">
        {skills.map((skill, position) => {
          const proofs = items.filter((item) => skill.proof.includes(item.id));

          return (
            <li className="skills__item" key={skill.title}>
              <span aria-hidden="true" className="skills__number">
                {pad(position + 1)}
              </span>
              <h3>{skill.title}</h3>
              <p>{skill.how}</p>
              {skill.fix ? (
                <p className="skills__fix">
                  <strong>Appris en corrigeant :</strong> {skill.fix}
                </p>
              ) : null}
              {proofs.length ? (
                <p className="skills__proof">
                  <span>{proofs.length > 1 ? "Preuves" : "Preuve"}</span>
                  {proofs.map((item) => (
                    <button
                      aria-label={`Voir la capture ${pad(item.index + 1)} : ${item.alt}`}
                      className="addressing__source"
                      key={item.id}
                      onClick={showSource(item.index)}
                      type="button"
                    >
                      capture {pad(item.index + 1)}
                    </button>
                  ))}
                </p>
              ) : null}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
