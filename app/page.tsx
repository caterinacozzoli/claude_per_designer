import type { ReactNode } from "react";
import { Inter, Orbit } from "next/font/google";
import approfondimenti from "@/data/approfondimenti.json";
import Deck, { type Approfondimento, type Slide } from "./Deck";
import s from "./deck.module.css";

const orbit = Orbit({ variable: "--font-orbit", subsets: ["latin"], weight: "400" });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

type Id = keyof typeof approfondimenti;

// La lampadina accanto al testo: Deck apre il pannello leggendo data-piu
function Piu({ id, children }: { id: Id; children: ReactNode }) {
  return (
    <button type="button" className={s.piu} data-piu={id} aria-haspopup="dialog">
      {children}
      <span className={s.segno} aria-hidden="true">
        <svg viewBox="0 0 24 24">
          <path d="M12 2a7 7 0 0 0-4 12.7V17a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1v-2.3A7 7 0 0 0 12 2ZM9 20h6v.5a1.5 1.5 0 0 1-1.5 1.5h-3A1.5 1.5 0 0 1 9 20.5Z" />
        </svg>
      </span>
      <span className="sr-only">, approfondimento</span>
    </button>
  );
}

function Voce({ etichetta, titolo, piu, children }: { etichetta?: string; titolo: ReactNode; piu?: Id; children?: ReactNode }) {
  // Nel sorgente il titolo viene prima dell'etichetta (ordine di lettura); il CSS la riporta sopra
  return (
    <div className={`${s.voce} ${etichetta ? s.conEtichetta : ""}`}>
      <h3 className={s.voceTitolo}>{piu ? <Piu id={piu}>{titolo}</Piu> : titolo}</h3>
      {etichetta && <p className={s.etichetta}>{etichetta}</p>}
      {children && <p className={s.descrizione}>{children}</p>}
    </div>
  );
}

// Riquadro a margine: la metafora o il concetto della slide
function Riquadro({ titolo, piu, children }: { titolo: string; piu?: Id; children: ReactNode }) {
  return (
    <div className={s.perche}>
      <h3 className={s.etichetta}>{piu ? <Piu id={piu}>{titolo}</Piu> : titolo}</h3>
      <p>{children}</p>
    </div>
  );
}

function Altro({ id }: { id: Id }) {
  return (
    <p className={s.dettaglio}>
      <Piu id={id}>{approfondimenti[id].titolo}</Piu>
    </p>
  );
}

// Tabella di skill: il nome apre la lampadina (esempio, installazione, fonte), l'ultima colonna è il comando
function Catalogo({ categoria, voci }: { categoria: string; voci: [id: Id, serve: string, comando?: string][] }) {
  return (
    <table className={`${s.tabella} ${s.catalogo}`}>
      <caption className="sr-only">{`Skill per ${categoria}: a cosa servono e come si chiamano`}</caption>
      <thead>
        <tr>
          <th scope="col">Skill</th>
          <th scope="col">A cosa serve</th>
          <th scope="col">Come si chiama</th>
        </tr>
      </thead>
      <tbody>
        {voci.map(([id, serve, comando]) => (
          <tr key={id}>
            <th scope="row"><Piu id={id}>{id}</Piu></th>
            <td>{serve}</td>
            <td><code>{comando ?? `/${id}`}</code></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const PARTE = (n: number, nome: string) => `Parte ${n} · ${nome}`;

const SLIDES: Slide[] = [
  {
    titolo: "Claude, per chi fa design",
    fase: "Guida per iniziare",
    sintesi: "Dove usarlo, quale modello scegliere, quali skill provare.",
    layout: s.copertina,
    corpo: (
      <ul role="list" className={s.istruzioni} aria-label="Come si legge">
        <li>
          <span className={s.tasto} aria-hidden="true">← →</span> Frecce, swipe o i bottoni in basso a destra per cambiare slide (dal telefono si scorre)
        </li>
        <li>
          <span className={`${s.segno} ${s.segnoFinto}`} aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M12 2a7 7 0 0 0-4 12.7V17a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1v-2.3A7 7 0 0 0 12 2ZM9 20h6v.5a1.5 1.5 0 0 1-1.5 1.5h-3A1.5 1.5 0 0 1 9 20.5Z" />
            </svg>
          </span>
          La lampadina apre un approfondimento, con esempi da copiare e link
        </li>
      </ul>
    ),
  },
  { titolo: "Indice", fase: "Da dove partire", sintesi: "Cinque parti. Ogni titolo porta alla sua slide.", layout: s.indice },

  // ── Parte 1 ──
  {
    titolo: "Quale Claude apro?",
    fase: PARTE(1, "Dove usarlo"),
    sintesi: "Lo stesso Claude, in quattro posti. Scegli in base a cosa vuoi ottenere.",
    layout: s.piena,
    corpo: (
      <>
        <table className={`${s.tabella} ${s.catalogo}`}>
          <caption className="sr-only">Le quattro piattaforme di Claude, quando usarle e con quale piano</caption>
          <thead>
            <tr>
              <th scope="col">Dove</th>
              <th scope="col">Quando</th>
              <th scope="col">Piano</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Chat</th>
              <td>Pensare: brief, idee, domande, testi da rivedere</td>
              <td>Anche gratuito</td>
            </tr>
            <tr>
              <th scope="row">Claude Design</th>
              <td>Vedere: schermate, prototipi e slide su una tela</td>
              <td>Anche gratuito</td>
            </tr>
            <tr>
              <th scope="row">Cowork</th>
              <td>Delegare: ordinare file, preparare documenti, ricerche</td>
              <td>Da Pro in su</td>
            </tr>
            <tr>
              <th scope="row">Claude Code</th>
              <td>Costruire: siti, prototipi veri, piccoli strumenti</td>
              <td>Da Pro in su</td>
            </tr>
          </tbody>
        </table>
        <Altro id="luoghi" />
      </>
    ),
  },
  {
    titolo: "Dall'idea al sito",
    fase: PARTE(1, "Dove usarlo"),
    sintesi: "Un percorso semplice: ogni posto fa il suo pezzo.",
    layout: s.tre,
    corpo: (
      <>
        <div className={s.colonne}>
          <Voce etichetta="Passo 1 · Chat" titolo="Chiarisci">
            «Fammi dieci domande sul mio portfolio, una alla volta. Poi scrivi il brief.»
          </Voce>
          <Voce etichetta="Passo 2 · Claude Design" titolo="Disegna">
            «Da questo brief, tre direzioni diverse per la home.» Ne scegli una e la ritocchi.
          </Voce>
          <Voce etichetta="Passo 3 · Claude Code" titolo="Costruisci">
            «Trasforma questo design in un sito.» Lavora nella tua cartella, con file veri.
          </Voce>
        </div>
        <Riquadro titolo="Il Terminale non ti piace?" piu="terminale">
          Claude Code ha anche una scheda nell&apos;app desktop, con pulsanti e anteprima.
        </Riquadro>
      </>
    ),
  },

  // ── Parte 2 ──
  {
    titolo: "Le parole da sapere",
    fase: PARTE(2, "I mattoni"),
    sintesi: "Immagina uno studio di design.",
    layout: s.quattro,
    corpo: (
      <>
        <div className={s.colonne}>
          <Voce etichetta="Skill" titolo="La ricetta">Spiega come fare un lavoro. Claude la apre solo quando serve</Voce>
          <Voce etichetta="Subagent" titolo="Il collega">Fa una commissione a parte e torna con il risultato</Voce>
          <Voce etichetta="Connettore" titolo="Il badge">Fa entrare Claude in altri programmi, come Figma</Voce>
          <Voce etichetta="Plugin" titolo="La scatola">Contiene più cose insieme e si installa in una volta</Voce>
        </div>
        <Riquadro titolo="Quale mi serve?" piu="mattoni">
          Se rispieghi sempre la stessa cosa, ti serve una skill. È il mattone da cui partire.
        </Riquadro>
      </>
    ),
  },
  {
    titolo: "Skill o subagent?",
    fase: PARTE(2, "I mattoni"),
    sintesi: "Una sola domanda: ti interessa vedere il lavoro in mezzo?",
    layout: s.duo,
    corpo: (
      <>
        <div className={s.righe}>
          <Voce etichetta="Sì, voglio seguirlo" titolo="Skill">
            Lavora nella tua conversazione. Per esempio: rivedere una schermata insieme a te.
          </Voce>
          <Voce etichetta="No, mi basta il risultato" titolo="Subagent">
            Lavora per conto suo. Per esempio: guardare 20 siti e riportarti i 5 migliori.
          </Voce>
        </div>
        <div className={s.pila}>
          <Riquadro titolo="Attenzione" piu="subagent">
            Il subagent non ha letto la vostra conversazione. Dagli tutto: file, obiettivo e forma della risposta.
          </Riquadro>
          <Riquadro titolo="Per iniziare">
            Non devi creare niente. Scrivi «usa un subagent per questa ricerca» e Claude fa il resto.
          </Riquadro>
        </div>
      </>
    ),
  },
  {
    titolo: "I file, uno per uno",
    fase: PARTE(2, "I mattoni"),
    sintesi: "Sono file di testo. Cambia chi li legge, e quando.",
    layout: s.piena,
    corpo: (
      <>
        <table className={`${s.tabella} ${s.catalogo}`}>
          <caption className="sr-only">I file di un progetto con Claude: chi li legge e cosa contengono</caption>
          <thead>
            <tr>
              <th scope="col">File</th>
              <th scope="col">Cosa ci scrivi</th>
              <th scope="col">Chi lo legge</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row"><Piu id="readme">README.md</Piu></th>
              <td>Cos&apos;è il progetto e come si apre</td>
              <td>Le persone</td>
            </tr>
            <tr>
              <th scope="row"><Piu id="claude-md">CLAUDE.md</Piu></th>
              <td>Le regole che valgono sempre</td>
              <td>Claude, a ogni sessione</td>
            </tr>
            <tr>
              <th scope="row"><Piu id="design-md">DESIGN.md</Piu></th>
              <td>Colori, font, spazi, componenti</td>
              <td>Claude, se glielo indichi</td>
            </tr>
            <tr>
              <th scope="row"><Piu id="skill-md">SKILL.md</Piu></th>
              <td>I passi di un lavoro che ripeti</td>
              <td>Claude, quando serve</td>
            </tr>
          </tbody>
        </table>
        <Altro id="cartella" />
      </>
    ),
  },

  // ── Parte 3 ──
  {
    titolo: "Quale modello per cosa",
    fase: PARTE(3, "I modelli"),
    sintesi: "Non sai scegliere? Parti da Opus.",
    layout: s.piena,
    corpo: (
      <>
        <table className={`${s.tabella} ${s.catalogo}`}>
          <caption className="sr-only">Quale modello di Claude usare per ogni tipo di lavoro</caption>
          <thead>
            <tr>
              <th scope="col">Modello</th>
              <th scope="col">Per quali lavori</th>
              <th scope="col">Esempio</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Haiku</th>
              <td>Piccoli, semplici, ripetuti</td>
              <td>Rinominare 200 immagini</td>
            </tr>
            <tr>
              <th scope="row">Sonnet</th>
              <td>Chiari e delimitati</td>
              <td>Cambiare i testi di una pagina</td>
            </tr>
            <tr>
              <th scope="row">Opus</th>
              <td>Complessi, con scelte da fare</td>
              <td>Costruire il tuo portfolio</td>
            </tr>
            <tr>
              <th scope="row">Fable</th>
              <td>Molto difficili, che durano ore</td>
              <td>Rifare un intero design system</td>
            </tr>
          </tbody>
        </table>
        <div className={s.pila}>
          <Altro id="modelli" />
          <Altro id="prompt" />
        </div>
      </>
    ),
  },

  // ── Parte 4 ──
  {
    titolo: "Come si usa una skill",
    fase: PARTE(4, "Le skill"),
    sintesi: "Tre modi, dal più facile.",
    layout: s.tre,
    corpo: (
      <>
        <div className={s.colonne}>
          <Voce etichetta="Modo 1" titolo="Parla normale">
            «Rivedi questa schermata.» Se c&apos;è una skill adatta, Claude di solito la apre da solo.
          </Voce>
          <Voce etichetta="Modo 2" titolo="Chiamala per nome">
            «Usa la skill ux-copy per questo errore.»
          </Voce>
          <Voce etichetta="Modo 3" titolo="Scrivi /">
            <code>/ux-copy</code> e poi la richiesta. Se scrivi solo <code>/</code> vedi la lista.
          </Voce>
        </div>
        <Riquadro titolo="Prima si installano" piu="installare">
          Nelle prossime slide ogni lampadina ha un esempio e le righe per installarla. Comincia con due o tre, non con tutte.
        </Riquadro>
      </>
    ),
  },
  {
    titolo: "Usage boost",
    fase: PARTE(4, "Le skill"),
    sintesi: "Per far durare di più il tuo piano.",
    layout: s.piena,
    corpo: (
      <>
        <Catalogo
          categoria="consumare meno"
          voci={[
            ["caveman", "Risposte cortissime"],
            ["ponytail", "La soluzione più semplice, meno codice"],
            ["mem-search", "Ritrova cosa avete fatto nelle sessioni passate"],
            ["claude-md-improver", "Accorcia e migliora il tuo CLAUDE.md"],
            ["doctor", "Controlla il setup. Già inclusa"],
          ]}
        />
        <Altro id="inclusi" />
      </>
    ),
  },
  {
    titolo: "Design: creare",
    fase: PARTE(4, "Le skill"),
    sintesi: "Per partire da un'idea e arrivare a qualcosa da guardare.",
    layout: s.piena,
    corpo: (
      <Catalogo
        categoria="creare design"
        voci={[
          ["design", "Schermate e flussi su una tela. Già inclusa"],
          ["frontend-design", "Pagine con una direzione visiva precisa"],
          ["impeccable", "Rifinire: font, spazi, colore, dettagli"],
          ["ui-ux-pro-max", "Esplorare stili, palette e coppie di font"],
          ["playground", "Provare valori con cursori e anteprima"],
        ]}
      />
    ),
  },
  {
    titolo: "Design: controllare e consegnare",
    fase: PARTE(4, "Le skill"),
    sintesi: "Per avere un secondo parere, e passare da Figma al codice.",
    layout: s.piena,
    corpo: (
      <Catalogo
        categoria="controllare e consegnare design"
        voci={[
          ["design-critique", "Un parere su gerarchia e usabilità"],
          ["accessibility-review", "Contrasto, tastiera, screen reader"],
          ["ux-copy", "Bottoni, errori, stati vuoti"],
          ["design-handoff", "La scheda per chi sviluppa"],
          ["figma-design-to-code", "Da un frame di Figma al codice"],
          ["figma-generate-design", "Da una pagina a Figma"],
        ]}
      />
    ),
  },
  {
    titolo: "Marketing",
    fase: PARTE(4, "Le skill"),
    sintesi: "Per raccontare il lavoro, tuo o di un cliente.",
    layout: s.piena,
    corpo: (
      <Catalogo
        categoria="il marketing"
        voci={[
          ["campaign-plan", "Un piano con canali e calendario"],
          ["brand-review", "Controllare il tono di voce"],
          ["copywriting", "I testi di una pagina"],
          ["social", "Post, caroselli e calendari"],
          ["marketing-psychology", "Capire perché le persone scelgono"],
          ["last30days", "Cosa si dice di un tema, adesso"],
        ]}
      />
    ),
  },
  {
    titolo: "Orchestrare",
    fase: PARTE(4, "Le skill"),
    sintesi: "Per i lavori grandi: capire, pianificare, dividere.",
    layout: s.piena,
    corpo: (
      <Catalogo
        categoria="orchestrare lavori grandi"
        voci={[
          ["brainstorming", "Chiarire l'idea prima di costruire"],
          ["writing-plans", "Un piano a piccoli passi"],
          ["subagent-driven-development", "Un subagent per ogni passo del piano"],
          ["dispatching-parallel-agents", "Più subagent nello stesso momento"],
          ["deep-research", "Una ricerca con fonti. Già inclusa"],
          ["loop", "Ripetere un controllo. Già inclusa"],
        ]}
      />
    ),
  },
  {
    titolo: "La tua prima skill",
    fase: PARTE(4, "Le skill"),
    sintesi: "Non la scrivi: la fai scrivere a Claude.",
    layout: s.duo,
    corpo: (
      <>
        <figure className={s.citazione}>
          <blockquote>
            <p>«Trasforma quello che abbiamo appena fatto in una skill. Chiamala revisione-ui.»</p>
          </blockquote>
          <figcaption className={s.etichetta}>Da dire dopo un lavoro venuto bene</figcaption>
        </figure>
        <div className={s.pila}>
          <Riquadro titolo="Quando farla" piu="prima-skill">
            Quando hai spiegato la stessa cosa tre volte.
          </Riquadro>
          <Riquadro titolo="Come darle il nome">
            Corto, minuscolo, con i trattini. Deve dire cosa fa: <code>revisione-ui</code>, non <code>skill-nuova-2</code>.
          </Riquadro>
        </div>
      </>
    ),
  },

  // ── Parte 5 ──
  {
    titolo: "Quattro abitudini",
    fase: PARTE(5, "Usarlo bene"),
    sintesi: "Valgono più di qualsiasi skill.",
    layout: s.duo,
    corpo: (
      <>
        <div className={s.righe}>
          <Voce titolo="Il perché">Spiega l&apos;obiettivo, non solo il compito</Voce>
          <Voce titolo="Il piano">Chiedilo prima. Correggere un piano costa poco</Voce>
          <Voce titolo="Il controllo">Può sbagliare con tono sicuro. Guarda, prova, verifica</Voce>
          <Voce titolo="La pulizia">Lavoro nuovo, conversazione nuova: <code>/clear</code></Voce>
        </div>
        <div className={s.pila}>
          <Riquadro titolo="Il gusto resta tuo" piu="ruoli">
            Decidi prima cosa fa l&apos;AI e cosa fai tu. Dalle i tuoi riferimenti, o avrai un risultato come tanti.
          </Riquadro>
          <Riquadro titolo="Lavorare tranquilli" piu="sicurezza">
            Una cartella dedicata, copie dei file, niente dati dei clienti senza permesso.
          </Riquadro>
        </div>
      </>
    ),
  },
  {
    titolo: "La tua prima settimana",
    fase: "Per partire",
    sintesi: "Mezz'ora al giorno, cinque giorni.",
    layout: s.chiusura,
    corpo: (
      <>
        <ol className={s.passi}>
          <li className={s.descrizione}><strong>Lunedì</strong> · in chat, fatti intervistare e scrivi il brief di un progetto</li>
          <li className={s.descrizione}><strong>Martedì</strong> · in Claude Design, tre direzioni per una schermata</li>
          <li className={s.descrizione}><strong>Mercoledì</strong> · apri Claude Code su una cartella di prova</li>
          <li className={s.descrizione}><strong>Giovedì</strong> · installa due skill: frontend-design e design-critique</li>
          <li className={s.descrizione}><strong>Venerdì</strong> · crea la tua prima skill</li>
          <li className={s.descrizione}><strong>Poi</strong> · <Piu id="corsi">i corsi di Claude Academy</Piu></li>
        </ol>
        <p className={s.messaggio}>Parti piccolo. Aggiungi solo quello che ti serve.</p>
      </>
    ),
  },
];

// L'indice si costruisce dalle slide: le "Parte N" diventano gruppi, ogni titolo un link
function Indice() {
  const parti: { nome: string; voci: [number, string][] }[] = [];
  SLIDES.forEach((sl, k) => {
    if (!sl.fase?.startsWith("Parte") && sl.fase !== "Per partire") return;
    const nome = sl.fase;
    if (parti.at(-1)?.nome !== nome) parti.push({ nome, voci: [] });
    parti.at(-1)!.voci.push([k + 1, sl.titolo]);
  });
  return (
    <ol role="list" className={s.parti}>
      {parti.map((p) => (
        <li key={p.nome}>
          <h3 className={s.etichetta}>{p.nome}</h3>
          <ol role="list">
            {p.voci.map(([n, t]) => (
              <li key={n}>
                <a href={`#${n}`}>
                  <span className={s.numero}>{n}</span>{t}
                </a>
              </li>
            ))}
          </ol>
        </li>
      ))}
    </ol>
  );
}
SLIDES[1].corpo = <Indice />;

export default function Presentazione() {
  return (
    <Deck
      slides={SLIDES}
      approfondimenti={approfondimenti as Record<string, Approfondimento>}
      className={`${orbit.variable} ${inter.variable}`}
    />
  );
}
