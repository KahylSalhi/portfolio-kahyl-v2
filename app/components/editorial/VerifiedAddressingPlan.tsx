import type { MouseEvent } from "react";
import type { AddressingRow } from "../../data/cisco-rip-evidence";
import type { GalleryItem } from "../../data/galleries";

interface VerifiedAddressingPlanProps {
  rows: AddressingRow[];
  items: GalleryItem[];
  onShowSource: (index: number, opener: HTMLElement) => void;
}

const pad = (value: number) => String(value).padStart(2, "0");

/** Interface rows of one device, for the schematic. */
function interfacesOf(rows: AddressingRow[], device: AddressingRow["device"]) {
  return rows.filter((row) => row.device === device && row.kind === "interface");
}

/**
 * Direction C element for the Cisco case study: a schematic of the captured routers and a
 * reference table, each value linked to the capture that shows it. Nothing is inferred for
 * Router2, whose configuration was not captured.
 */
export function VerifiedAddressingPlan({ rows, items, onShowSource }: VerifiedAddressingPlanProps) {
  const indexOf = (id?: string) => items.find((item) => item.id === id)?.index;

  const showSource = (index: number) => (event: MouseEvent<HTMLButtonElement>) =>
    onShowSource(index, event.currentTarget);

  const routers: AddressingRow["device"][] = ["Router0", "Router3", "Router2"];

  return (
    <section aria-labelledby="addressing-title" className="addressing">
      <div className="addressing__head">
        <span aria-hidden="true" className="case-thread__node case-thread__node--plan" />
        <h2 id="addressing-title">Plan d’adressage vérifié</h2>
        <p>
          Valeurs relevées dans les captures de configuration et de test. Rien n’est déduit
          pour Router2, dont la configuration n’a pas été capturée.
        </p>
      </div>

      <div aria-hidden="true" className="addressing__schema">
        {routers.map((device, position) => {
          const interfaces = interfacesOf(rows, device);
          return (
            <div className="addressing__segment" key={device}>
              {position > 0 ? (
                <span className="addressing__link">
                  {position === 1 ? "10.0.0.0/24" : "liaison série"}
                </span>
              ) : null}
              <div
                className={`addressing__device${interfaces.length ? "" : " addressing__device--unknown"}`}
              >
                <span className="addressing__name">{device}</span>
                {interfaces.length ? (
                  <ul>
                    {interfaces.map((row) => (
                      <li key={row.label}>
                        <span>{row.label}</span> {row.value.split(",")[0]}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <span className="addressing__unknown">Configuration non capturée</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="addressing__table-wrap">
        {/* Explicit roles keep the table semantics when small screens restyle rows as blocks. */}
        <table className="addressing__table" role="table">
          <caption className="visually-hidden">
            Valeurs vérifiées de la simulation RIP et capture source de chacune
          </caption>
          <thead role="rowgroup">
            <tr role="row">
              <th role="columnheader" scope="col">Appareil</th>
              <th role="columnheader" scope="col">Interface ou test</th>
              <th role="columnheader" scope="col">Valeur relevée</th>
              <th role="columnheader" scope="col">Capture</th>
            </tr>
          </thead>
          <tbody role="rowgroup">
            {rows.map((row) => {
              const index = indexOf(row.sourceId);
              return (
                <tr
                  className={row.kind === "not-captured" ? "addressing__row--unknown" : undefined}
                  key={`${row.device}-${row.label}`}
                  role="row"
                >
                  <th className="addressing__device-cell" role="rowheader" scope="row">
                    {row.device}
                  </th>
                  <td className="addressing__code addressing__label-cell" role="cell">
                    {row.label}
                  </td>
                  <td
                    className={`addressing__value-cell${row.kind === "not-captured" ? "" : " addressing__code"}`}
                    role="cell"
                  >
                    {row.value}
                  </td>
                  <td className="addressing__source-cell" role="cell">
                    {index === undefined ? (
                      <span className="addressing__none">Aucune</span>
                    ) : (
                      <button
                        aria-label={`Voir la capture ${pad(index + 1)} : ${items[index].alt}`}
                        className="addressing__source"
                        onClick={showSource(index)}
                        type="button"
                      >
                        Capture {pad(index + 1)}
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
