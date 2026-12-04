// @ts-nocheck
import { customTicker, customTimers } from "../customGuard.ts";
const __mk = customTicker("CalcoloTariffaPalestra");
const { setTimeout, setInterval, clearTimeout, clearInterval } = customTimers("CalcoloTariffaPalestra");
import { useEffect } from "react";
import { Card, useTable } from "../floware";

function minutiTariffa(testo, fine) {__mk();
  const parti = testo.trim().split(":");
  if (parti.length !== 2 || parti[0].length !== 2 || parti[1].length !== 2) return -1;
  const cifre = "0123456789";
  if (!parti.every(p => (__mk(), p.split("").every(c => (__mk(), cifre.includes(c)))))) return -1;
  const ore = Number(parti[0]);
  const minuti = Number(parti[1]);
  if (fine && ore === 24 && minuti === 0) return 1440;
  if (ore > 23 || minuti > 59) return -1;
  return ore * 60 + minuti;
}

function durataTariffa(testo) {__mk();
  const parti = (testo || "").replaceAll("–", "-").replaceAll("—", "-").split("-");
  if (parti.length !== 2) return null;
  const inizio = minutiTariffa(parti[0], false);
  const fine = minutiTariffa(parti[1], true);
  return inizio >= 0 && fine > inizio ? fine - inizio : null;
}

export default function CalcoloTariffaPalestra(props) {__mk();
  const table = useTable(props.pageId);
  useEffect(() => {__mk();
    if (!table) return;
    const iOra = table.column("Ora");
    const iTariffa = table.column("Tariffa da pagare");
    if (iOra < 0 || iTariffa < 0) return;
    const euro = new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR" });
    table.rows.forEach((riga, indice) => {__mk();
      const durata = durataTariffa(riga[iOra]);
      const importo = durata === null ? "—" : euro.format(Math.round(durata * 10 / 60 * 100) / 100);
      if (riga[iTariffa] !== importo) table.setCell(indice, "Tariffa da pagare", importo);
    });
  }, [table]);
  if (!table) return null;
  const iOra = table.column("Ora");
  const iTariffa = table.column("Tariffa da pagare");
  if (iOra < 0 || iTariffa < 0) return <p>Per il calcolo servono le colonne Ora e Tariffa da pagare.</p>;
  const nonValide = table.rows.map((riga, indice) => ((__mk(), { indice, durata: durataTariffa(riga[iOra]) }))).filter(r => (__mk(), r.durata === null));
  return <Card title="Tariffa automatica: 10 €/ora">
    <p className="text-sm text-(--mk-muted)">Durata × 10 €/ora, con frazioni proporzionali e arrotondamento ai centesimi. La colonna Tariffa da pagare viene aggiornata automaticamente e sostituisce eventuali importi manuali. Dati mantenuti solo in memoria.</p>
    <p className="text-sm text-(--mk-muted)">Usa una fascia nello stesso giorno, per esempio 17:00–19:00: 20,00 €. È ammessa la fine alle 24:00.</p>
    {nonValide.length > 0 && <p className="text-sm text-(--mk-danger)">Orario mancante o non valido nelle righe {nonValide.map(r => (__mk(), r.indice + 1)).join(", ")}. Indica una fine successiva all'inizio; la tariffa resta — finché l'orario non è corretto.</p>}
  </Card>;
}
