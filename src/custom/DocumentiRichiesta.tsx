// @ts-nocheck
import { customTicker, customTimers } from "../customGuard.ts";
const __mk = customTicker("DocumentiRichiesta");
const { setTimeout, setInterval, clearTimeout, clearInterval } = customTimers("DocumentiRichiesta");
import { useState } from "react";
import { Button, Dialog, TextArea, useTable } from "../floware";

function dataChiave(testo) {__mk();
  const t = (testo || "").trim();
  return t.includes("/") ? t.split("/").reverse().join("-") : t;
}
function intervallo(testo) {__mk();
  const parti = (testo || "").replaceAll("–", "-").replaceAll("—", "-").split("-");
  const tempi = parti.map(p => {__mk();
    const x = p.trim().split(":");
    const h = Number(x[0]);
    const m = Number(x[1]);
    return x.length === 2 && x[0] !== "" && x[1] !== "" && Number.isInteger(h) && Number.isInteger(m) && h >= 0 && h <= 23 && m >= 0 && m < 60 ? h * 60 + m : -1;
  });
  return tempi.length === 2 && tempi[0] >= 0 && tempi[1] > tempi[0] ? tempi : null;
}
function ora(minuti) {__mk();
  const h = Math.floor(minuti / 60);
  const m = minuti % 60;
  return (h < 10 ? "0" : "") + h + ":" + (m < 10 ? "0" : "") + m;
}

export default function DocumentiRichiesta(props) {__mk();
  const richieste = useTable(props.pageId);
  const calendario = useTable("calendario-palestra");
  const convenzioni = useTable("convenzioni");
  const [titolo, setTitolo] = useState("");
  const [testo, setTesto] = useState("");
  if (!richieste) return <span>{props.value}</span>;
  const riga = richieste.rows[props.rowIndex];
  const necessari = ["Richiedente", "Attività", "Data", "Ora", "Tipo uso", "Palestra"];
  const pronto = riga && necessari.concat(["Stato"]).every(n => (__mk(), richieste.column(n) >= 0));
  if (!pronto) return <span>{props.value} — Dati richiesta incompleti.</span>;
  const leggi = n => (__mk(), richieste.value(riga, n));
  const nome = leggi("Richiedente");
  const data = leggi("Data");
  const fascia = leggi("Ora");
  const palestra = leggi("Palestra");
  const stato = leggi("Stato");
  const tempo = intervallo(fascia);
  const calendarioPronto = calendario && necessari.concat(["Esito verifica"]).every(n => (__mk(), calendario.column(n) >= 0));
  const confrontabili = calendarioPronto ? calendario.rows.filter(r => {__mk();
    const valore = n => (__mk(), calendario.value(r, n));
    const stesso = necessari.every(n => (__mk(), n === "Data" ? dataChiave(valore(n)) === dataChiave(leggi(n)) : valore(n) === leggi(n)));
    const esito = valore("Esito verifica").toLowerCase();
    return !stesso && esito !== "non assegnata" && dataChiave(valore("Data")) === dataChiave(data) && valore("Palestra").trim() === palestra.trim();
  }) : [];
  const incompleti = !tempo || !data || !palestra || !calendarioPronto || confrontabili.some(r => (__mk(), !intervallo(calendario.value(r, "Ora"))));
  const conflitti = tempo ? confrontabili.filter(r => {__mk();
    const t = intervallo(calendario.value(r, "Ora"));
    return t && tempo[0] < t[1] && t[0] < tempo[1];
  }) : [];
  const dettagli = conflitti.map(r => {__mk();
    const t = intervallo(calendario.value(r, "Ora"));
    return "- " + calendario.value(r, "Richiedente") + ", " + calendario.value(r, "Attività") + ": " + calendario.value(r, "Ora") + " (" + calendario.value(r, "Esito verifica") + "); tratto comune " + ora(Math.max(tempo[0], t[0])) + "–" + ora(Math.min(tempo[1], t[1])) + ".";
  }).join("\n");
  const accolta = ["Accolta", "Confermata", "Accettata"].includes(stato);
  const segnalato = stato === "Sovrapposizione";
  const contesto = nome + " — " + leggi("Attività") + "\nImpianto: " + palestra + "\nData: " + data + "\nFascia richiesta: " + fascia + "\nTipo di utilizzo: " + leggi("Tipo uso");
  const avviso = "\n\nBozza dimostrativa da verificare prima dell'utilizzo. Nessun invio effettuato.";
  const apri = tipo => {__mk();
    setTitolo(tipo === "convenzione" ? "Bozza di convenzione" : "Comunicazione per " + nome);
    if (tipo === "convenzione") {
      const collegata = convenzioni && ["Richiedente", "Attività", "Data", "Periodo"].every(n => (__mk(), convenzioni.column(n) >= 0)) ? convenzioni.rows.find(r => (__mk(), convenzioni.value(r, "Richiedente") === nome && convenzioni.value(r, "Attività") === leggi("Attività") && dataChiave(convenzioni.value(r, "Data")) === dataChiave(data))) : null;
      const periodo = collegata ? convenzioni.value(collegata, "Periodo") : "Da definire";
      setTesto("BOZZA DI CONVENZIONE PER UTILIZZO PALESTRA\n\nTra il Comune e la squadra " + nome + ".\n\n" + contesto + "\nPeriodo indicativo: " + periodo + ". La fascia sopra riportata riguarda la sola data richiesta e non autorizza ricorrenze.\n\nOggetto: utilizzo dell'impianto per l'attività indicata.\nLa squadra si impegna a rispettare orari, regolamento, sicurezza e riconsegna degli spazi. Tariffe, responsabilità, coperture e condizioni definitive: da concordare con l'ufficio competente.\nStato attuale della richiesta: " + stato + ".\n" + (conflitti.length ? "Sovrapposizioni da risolvere prima della stipula:\n" + dettagli : "La bozza non costituisce autorizzazione né convenzione sottoscritta.") + (incompleti ? "\nVerifica del calendario incompleta." : "") + "\n\nData e sottoscrizioni: da definire." + avviso);
    } else {
      let corpo = "Oggetto: richiesta in istruttoria\n\nLa richiesta rimane in verifica; non si comunica ancora l'accoglimento.";
      if (conflitti.length || segnalato) corpo = "Oggetto: sovrapposizione delle fasce richieste\n\nPer la richiesta indicata risulta una sovrapposizione.\n" + (dettagli || "Il calendario non consente di ricostruire le fasce concorrenti: occorre una verifica dell'ufficio.") + "\nSi invita a concordare una fascia alternativa con l'ufficio. Questo avviso non modifica gli esiti e non assegna precedenze.";
      else if (incompleti) corpo = "Oggetto: verifica dei dati della richiesta\n\nLa verifica delle disponibilità è incompleta. Occorre controllare date, orari e calendario prima di predisporre un'accettazione.";
      else if (accolta) corpo = "Oggetto: accoglimento della richiesta di utilizzo\n\nSi comunica l'accoglimento della richiesta per la data e la fascia indicate, come da stato registrato: " + stato + ". L'utilizzo resta soggetto alle condizioni della convenzione e al regolamento dell'impianto.";
      else if (stato === "Non accolta") corpo = "Oggetto: mancato accoglimento\n\nLa richiesta risulta non accolta. Motivazione da verificare e completare con l'ufficio; non risultano fasce concorrenti nel confronto corrente.";
      setTesto("Destinatario: " + nome + "\n" + corpo + "\n\nRiferimenti della richiesta\n" + contesto + avviso);
    }
  };
  return <div className="grid gap-2"><span>{props.value}</span><div className="flex flex-wrap gap-2"><Button variant="link" onClick={() => (__mk(), apri("convenzione"))}>Bozza convenzione</Button><Button variant="link" onClick={() => (__mk(), apri("comunicazione"))}>Comunicazione</Button></div>{titolo && <Dialog title={titolo} onClose={() => (__mk(), setTitolo(""))} footer={<Button onClick={() => (__mk(), setTitolo(""))}>Chiudi</Button>}><p className="text-sm text-(--mk-muted)">Seleziona il testo nel campo e usa il comando Copia del dispositivo. Le modifiche restano solo nella finestra aperta; riaprendo si ricalcola la bozza dai dati correnti.</p><TextArea label="Testo da consultare e copiare" value={testo} onChange={setTesto} rows={18} /></Dialog>}</div>;
}
