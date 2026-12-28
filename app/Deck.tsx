"use client";

import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import s from "./deck.module.css";

type Blocco =
  | string
  | { sottotitolo: string }
  | { passi: string[] }
  | { codice: string }
  | { immagine: string; alt: string; w: number; h: number };
export type Approfondimento = { titolo: string; contenuto: Blocco[]; link?: { testo: string; url: string }[] };
export type Slide = { titolo: string; fase?: string; sintesi?: string; corpo?: ReactNode; layout?: string };

// Sotto i 1024 px (o 540 di altezza) niente tela 16:9: le slide si leggono una sotto l'altra e le frecce
// scorrono la pagina. Così anche lo zoom al 200% ingrandisce davvero il testo. Stessa soglia nel CSS.
const FLUSSO = "(max-width: 1023px), (max-height: 539px)";

// I `backtick` del JSON diventano <code>
const testo = (t: string) => t.split(/`([^`]+)`/).map((p, k) => (k % 2 ? <code key={k}>{p}</code> : p));

const TESTATA = "Claude per designer";

// Bottone "Copia" accanto a un comando: il testo copiato è in data-copia, mai il contenuto visibile.
// Il clic lo gestisce Deck con un solo listener.
export function BottoneCopia({ testo, cosa }: { testo: string; cosa: string }) {
  return (
    <button type="button" className={s.copia} data-copia={testo}>
      <span className={s.copiaTesto}>Copia</span>
      <span className="sr-only"> {cosa}</span>
    </button>
  );
}

// Un comando da terminale, su una riga, con il suo "Copia"
export function Comando({ children }: { children: string }) {
  return (
    <span className={s.comando}>
      <code>{children}</code>
      <BottoneCopia testo={children} cosa={`il comando ${children}`} />
    </span>
  );
}

function Contenuto({ a }: { a: Approfondimento }) {
  return (
    <>
      {a.contenuto.map((b, k) =>
        typeof b === "string" ? (
          <p key={k}>{testo(b)}</p>
        ) : "sottotitolo" in b ? (
          <h3 key={k} className={s.pannelloSotto}>{b.sottotitolo}</h3>
        ) : "passi" in b ? (
          <ol key={k}>{b.passi.map((p, j) => <li key={j}>{testo(p)}</li>)}</ol>
        ) : "immagine" in b ? (
          <img key={k} src={b.immagine} alt={b.alt} width={b.w} height={b.h} />
        ) : (
          <div key={k} className={s.blocco}>
            <pre data-scorre=""><code>{b.codice}</code></pre>
            <BottoneCopia testo={b.codice} cosa="il testo qui sopra" />
          </div>
        ),
      )}
      {a.link && a.link.length > 0 && (
        <>
          <h3 className={s.pannelloSotto}>Fonti e link</h3>
          <ul role="list" className={s.link}>
            {a.link.map((l) => (
              <li key={l.url + l.testo}>
                <a href={l.url} target="_blank" rel="noopener noreferrer">
                  {l.testo}
                  <span aria-hidden="true"> ↗</span>
                  <span className="sr-only"> (si apre in una nuova scheda)</span>
                </a>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}

export default function Deck({
  slides,
  approfondimenti,
  className,
}: {
  slides: Slide[];
  approfondimenti: Record<string, Approfondimento>;
  className: string;
}) {
  const N = slides.length;
  const [i, setI] = useState(0);
  const [annuncio, setAnnuncio] = useState("");
  // Con il pannello aperto tutto il resto è inerte: serve una regione di annuncio anche dentro
  const [annuncioPannello, setAnnuncioPannello] = useState("");
  const [aperto, setAperto] = useState<string | null>(null);
  // ?stampa: tutte le slide una per pagina e gli approfondimenti in appendice, per il PDF (scripts/esporta-pdf.mjs)
  const [stampa, setStampa] = useState(false);
  const [origini, setOrigini] = useState<Record<string, string>>({});
  const radice = useRef<HTMLDivElement>(null);
  const pannello = useRef<HTMLDialogElement>(null);
  const corrente = useRef(0);
  const spostaFocus = useRef(false);
  const timerCopia = useRef<ReturnType<typeof setTimeout>[]>([]);
  corrente.current = i;
  // Slide impilate su schermo piccolo (anche con lo zoom del browser: il testo cresce davvero)
  const flusso = () => matchMedia(FLUSSO).matches;
  const dentroSlide = () => !!document.activeElement?.closest("[aria-roledescription='slide']");

  const vai = (n: number) => {
    const j = Math.max(0, Math.min(N - 1, n));
    if (j === corrente.current) return;
    // Se il focus era dentro la slide che sparisce, passa alla nuova (che si annuncia da sola)
    spostaFocus.current = dentroSlide();
    setAnnuncio(spostaFocus.current ? "" : `Slide ${j + 1} di ${N}: ${slides[j].titolo}`);
    setI(j);
    history.replaceState(null, "", `#${j + 1}`);
  };

  useEffect(() => {
    if (!spostaFocus.current) return;
    spostaFocus.current = false;
    // Slide impilate: si scorre fino alla slide corrente; sulla tela la pagina non deve muoversi
    document.getElementById(String(i + 1))?.focus({ preventScroll: !flusso() });
  }, [i]); // eslint-disable-line react-hooks/exhaustive-deps

  // Scala della tela in JS: in Safari tan(atan2()) con vw/dvh dà 0 o valori sbagliati
  useEffect(() => {
    const scala = () => radice.current?.style.setProperty("--scala", String(Math.min(innerWidth / 1920, innerHeight / 1080)));
    scala();
    window.addEventListener("resize", scala);
    return () => window.removeEventListener("resize", scala);
  }, []);

  // Swipe orizzontale (trackpad o dito) cambia slide; lo scorrimento verticale resta agli approfondimenti
  useEffect(() => {
    let ultimo = 0;
    let x0 = 0;
    let y0 = 0;
    const libera = () => !pannello.current?.open && !flusso();
    // Un blocco di codice più largo della slide deve poter scorrere di lato
    const scorreDiLato = (t: EventTarget | null) => {
      const el = (t as Element | null)?.closest?.<HTMLElement>("[data-scorre]");
      return !!el && el.scrollWidth > el.clientWidth;
    };
    const rotella = (e: WheelEvent) => {
      if (!libera() || Math.abs(e.deltaX) <= Math.abs(e.deltaY) || scorreDiLato(e.target)) return;
      e.preventDefault(); // niente "pagina indietro" del browser
      if (Math.abs(e.deltaX) < 4) return;
      // ponytail: un gesto = una slide, finché gli eventi d'inerzia arrivano a meno di 250 ms l'uno dall'altro
      const nuovo = e.timeStamp - ultimo > 250;
      ultimo = e.timeStamp;
      if (nuovo) vai(corrente.current + Math.sign(e.deltaX));
    };
    const tocca = (e: TouchEvent) => {
      x0 = e.touches[0].clientX;
      y0 = e.touches[0].clientY;
    };
    const lascia = (e: TouchEvent) => {
      const dx = e.changedTouches[0].clientX - x0;
      if (libera() && !scorreDiLato(e.target) && Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(e.changedTouches[0].clientY - y0))
        vai(corrente.current - Math.sign(dx));
    };
    window.addEventListener("wheel", rotella, { passive: false });
    window.addEventListener("touchstart", tocca, { passive: true });
    window.addEventListener("touchend", lascia);
    return () => {
      window.removeEventListener("wheel", rotella);
      window.removeEventListener("touchstart", tocca);
      window.removeEventListener("touchend", lascia);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // #7 nell'URL apre la settima slide
  useEffect(() => {
    const leggi = () => {
      const n = Number(location.hash.slice(1));
      if (Number.isInteger(n) && n >= 1 && n <= N) {
        if (!flusso()) spostaFocus.current = dentroSlide();
        setI(n - 1);
      }
      setAnnuncio("");
    };
    leggi();
    window.addEventListener("hashchange", leggi);
    return () => window.removeEventListener("hashchange", leggi);
  }, [N]); // eslint-disable-line react-hooks/exhaustive-deps

  const schermoIntero = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.().catch(() => {});
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || pannello.current?.open || flusso()) return;
      const t = e.target as HTMLElement;
      if (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
      const k = e.key;
      if (k === "ArrowRight" || k === "PageDown") vai(corrente.current + 1);
      else if (k === "ArrowLeft" || k === "PageUp") vai(corrente.current - 1);
      else if (k === "Home") vai(0);
      else if (k === "End") vai(N - 1);
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // vai legge l'indice dal ref, quindi la prima versione basta
  }, [N]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (aperto) pannello.current?.showModal();
  }, [aperto]);

  useEffect(() => setStampa(new URLSearchParams(location.search).has("stampa")), []);

  // Nel PDF i bottoni non si cliccano: le lampadine diventano link all'appendice
  useEffect(() => {
    if (!stampa) return;
    const o: Record<string, string> = {};
    document.querySelectorAll<HTMLElement>("[data-piu]").forEach((b) => {
      const id = b.dataset.piu!;
      o[id] ??= b.closest("section")!.id;
      const l = document.createElement("a");
      l.href = `#piu-${id}`;
      l.className = b.className;
      l.append(...b.childNodes);
      b.replaceWith(l); // ponytail: DOM toccato a mano, ok perché in stampa React non ridisegna più le slide
    });
    setOrigini(o);
  }, [stampa]);

  // "Copiato" annunciato nella regione giusta; svuotata prima, così una seconda copia si riannuncia
  const annunciaCopia = (msg: string) => {
    const set = pannello.current?.open ? setAnnuncioPannello : setAnnuncio;
    set("");
    timerCopia.current.push(setTimeout(() => set(msg), 50));
  };
  const copia = async (b: HTMLElement) => {
    timerCopia.current.forEach(clearTimeout);
    timerCopia.current = [];
    document.querySelectorAll<HTMLElement>("[data-fatto]").forEach((x) => delete x.dataset.fatto);
    try {
      await navigator.clipboard.writeText(b.dataset.copia!);
      b.dataset.fatto = "";
      annunciaCopia("Copiato");
      timerCopia.current.push(setTimeout(() => delete b.dataset.fatto, 2000));
    } catch {
      annunciaCopia("Copia non riuscita: seleziona il testo e copialo a mano");
    }
  };

  // Lampadine, "Copia" e link dell'indice: un solo listener per tutti
  const clic = (e: MouseEvent) => {
    const t = e.target as Element;
    const c = t.closest<HTMLElement>("[data-copia]");
    if (c) return void copia(c);
    const b = t.closest<HTMLElement>("[data-piu]");
    if (b?.dataset.piu) return setAperto(b.dataset.piu);
    // Sulla tela il salto nativo all'ancora colpirebbe una slide ancora nascosta: ci pensa vai()
    const l = t.closest<HTMLAnchorElement>("a[href^='#']");
    const n = Number(l?.getAttribute("href")?.slice(1));
    if (l && !stampa && !flusso() && Number.isInteger(n) && n >= 1 && n <= N) {
      e.preventDefault();
      vai(n - 1);
    }
  };
  const chiudi = () => pannello.current?.close();
  const a = aperto ? approfondimenti[aperto] : null;

  return (
    <div ref={radice} className={`${s.deck} ${className}`} data-stampa={stampa || undefined} onClick={clic}>
      <main className={s.tela}>
        {/* Le slide spente sono display:none: l'h1 resta fuori, sempre presente */}
        <h1 className="sr-only">Presentazione: {slides[0].titolo}</h1>
        <p className={s.testata}>{TESTATA}</p>
        {slides.map((sl, k) => (
          <section
            key={k}
            id={String(k + 1)}
            className={`${s.slide} ${sl.layout ?? ""}`}
            data-attiva={k === i || stampa || undefined}
            role="group"
            aria-roledescription="slide"
            aria-label={`${k + 1} di ${N}: ${sl.titolo}`}
            tabIndex={-1}
          >
            <span className={s.tratto} />
            <h2 className={s.titolo}>{sl.titolo}</h2>
            {/* Dopo l'h2 nel sorgente (come le etichette delle voci): sulla tela il CSS la porta in alto a sinistra */}
            {sl.fase && <p className={s.fase}>{sl.fase}</p>}
            {sl.sintesi && <p className={s.sintesi}>{sl.sintesi}</p>}
            {sl.corpo && <div className={s.corpo}>{sl.corpo}</div>}
            {stampa && <p className={s.testata}>{TESTATA}</p>}
          </section>
        ))}
        {stampa && (
          <>
            <section className={s.approfondimento} id="approfondimenti">
              <h2 className={s.pannelloTitolo}>Approfondimenti</h2>
              <ol>
                {Object.entries(approfondimenti).map(([id, a]) => (
                  <li key={id}><a href={`#piu-${id}`}>{a.titolo}</a></li>
                ))}
              </ol>
            </section>
            {Object.entries(approfondimenti).map(([id, a]) => (
              <section key={id} className={s.approfondimento} id={`piu-${id}`}>
                <p className={s.etichetta}>
                  Approfondimento
                  {origini[id] && <> · <a href={`#${origini[id]}`}>← torna alla slide {origini[id]}</a></>}
                </p>
                <h2 className={s.pannelloTitolo}>{a.titolo}</h2>
                <Contenuto a={a} />
              </section>
            ))}
          </>
        )}
      </main>

      {/* aria-disabled e non disabled: a fine corsa il focus resta sul bottone invece di cadere sul body */}
      <nav className={s.nav} aria-label="Slide">
        <a className={s.navIndice} href="#2">Indice</a>
        <button type="button" onClick={() => vai(i - 1)} aria-disabled={i === 0} aria-label="Slide precedente">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5m6-6-6 6 6 6" /></svg>
        </button>
        <p className={s.contatore}>
          <span className="sr-only">Slide </span>
          {i + 1}
          <span aria-hidden="true"> / </span>
          <span className="sr-only"> di </span>
          {N}
        </p>
        <button type="button" onClick={() => vai(i + 1)} aria-disabled={i === N - 1} aria-label="Slide successiva">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" /></svg>
        </button>
        <button type="button" onClick={schermoIntero} aria-label="Schermo intero">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" /></svg>
        </button>
      </nav>
      <p className="sr-only" role="status" aria-atomic="true">{annuncio}</p>

      <dialog
        ref={pannello}
        className={s.pannello}
        aria-labelledby="approfondimento-titolo"
        onClose={() => setAperto(null)}
        onClick={(e) => e.target === e.currentTarget && chiudi()}
      >
        <div className={s.pannelloInterno}>
          <button type="button" className={s.chiudi} onClick={chiudi} aria-label="Chiudi approfondimento">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
          </button>
          {a && (
            <>
              <p className={s.etichetta}>Approfondimento</p>
              <h2 id="approfondimento-titolo" className={s.pannelloTitolo}>{a.titolo}</h2>
              <Contenuto a={a} />
            </>
          )}
          <p className="sr-only" role="status" aria-atomic="true">{annuncioPannello}</p>
        </div>
      </dialog>
    </div>
  );
}
