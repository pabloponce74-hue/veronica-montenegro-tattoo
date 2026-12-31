import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import {
  Volume2, VolumeX, SkipForward, RotateCcw, SlidersHorizontal, X, CalendarCheck,
  Images, PencilRuler, Users, HeartPulse, MapPin, MessageCircle, ChevronDown,
  Flame, Check, Sun, Feather, Moon, Eye, Maximize, Minimize, ArrowUp,
} from "lucide-react";
import retratoUrl from "container:///mnt/data/src/assets/2e4d2dc15c290ef7-photo1828736857725581181.jpeg";
import parqueUrl from "container:///mnt/data/src/assets/9e8bd2043402584b-photo8155084176808572013.jpeg";
import manosUrl from "container:///mnt/data/src/assets/3b5e7e40ba55421f-image_405beef9d773.webp";
import rutaUrl from "container:///mnt/data/src/assets/c7b4872c90755576-image_96449a496d32.webp";
import espaldaUrl from "container:///mnt/data/src/assets/3dc4cf0f4a9efdc7-image_8c5bd1438870.webp";

type Config = { nombre: string; anio: string; ciudad: string; whatsapp: string; anos: string; historia: string };
const DEFAULTS: Config = {
  nombre: "Verónica Montenegro",
  anio: "2027",
  ciudad: "Mendoza",
  whatsapp: "",
  anos: "15",
  historia:
    "Soy tatuadora hace 15 años en Mendoza. Empecé dibujando en cuadernos y terminé con la máquina en la mano, pasando por casas de tatuaje conocidas de la ciudad, aprendiendo de cada piel y de cada historia que se sentó en mi camilla.\nHoy tengo mi propio emprendimiento, mi casa de tatuajes, donde trabajo blackwork y línea fina, piezas pensadas para cada cuerpo. Porque para mí cada tatuaje es una historia: la tuya.",
};
const COLLECTION = "personalizacion";

async function api(action: string, args: Record<string, unknown>) {
  const res = await fetch("actions", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ action, args }),
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json || json.error) throw new Error(json?.error || "No se pudo conectar");
  return json.data;
}

const TRABAJOS = [
  { id: "manos", img: manosUrl, titulo: "Línea fina en proceso", detalle: "Pulso firme, aguja precisa.", pos: "center" },
  { id: "ruta", img: rutaUrl, titulo: "Inspiración ruta", detalle: "El atardecer que se vuelve diseño.", pos: "center" },
];
const DISENOS = [
  { id: "d1", Icono: Sun, nombre: "Ruta al atardecer", medida: "10 × 7 cm" },
  { id: "d2", Icono: Feather, nombre: "Alas / ornamental", medida: "15 × 12 cm" },
  { id: "d3", Icono: Eye, nombre: "Ojo protector", medida: "8 × 8 cm" },
  { id: "d4", Icono: Moon, nombre: "Luna dark", medida: "12 × 9 cm" },
];
const FRASES = ["SIN MIEDO.", "SIN EXCUSAS.", "TU PIEL.\nTU HISTORIA."];
const FLASHES = [retratoUrl, rutaUrl, manosUrl, espaldaUrl];
/* Intro como fuga: el mismo recurso entra, se repite y se suma en otra voz.
   0 ella dentro de las letras manuscritas · 1 flashes cortados ·
   2 luz que gira fusionada · 3 franjas en escalera que componen la foto ·
   4-6 frases sobre el ruido · 7 año enorme · 8 ella completa */
const DURACIONES = [2100, 1600, 2000, 1900, 700, 700, 900, 1000];
const FINAL = DURACIONES.length;
const FRANJAS = 14;

/* Ancho aprox. de Caveat: ~0.4em por letra */
function fontFirmaVw(texto: string, cap: number) {
  const len = Math.max(texto.replace(/\s/g, "").length, 1);
  return `min(${(96 / (0.4 * len)).toFixed(1)}vw, ${cap}rem)`;
}
function fontVw(texto: string, cap: number) {
  const len = Math.max(texto.replace(/\s/g, "").length, 1);
  return `min(${(92 / (0.56 * len)).toFixed(1)}vw, ${cap}rem)`;
}

/* Detecta cuándo un bloque entra en pantalla (efecto escalera).
   Sin "once": al salir se reinicia y al volver a entrar —subiendo o
   bajando la página— el movimiento se dispara otra vez, siempre. */
function useEnVista<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [enVista, setEnVista] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) setEnVista(e.isIntersecting);
      },
      { threshold: 0.15, rootMargin: "0px 0px -6% 0px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return { ref, enVista };
}

/* Título de sección: las letras suben en escalera al entrar */
function TituloEscalera({ texto, children }: { texto: string; children?: ReactNode }) {
  const { ref, enVista } = useEnVista<HTMLHeadingElement>();
  return (
    <h2 ref={ref} aria-label={texto}
      className={`font-display flex flex-wrap items-center gap-x-3 text-[clamp(2.2rem,8vw,4rem)] leading-none text-[var(--ink)] ${enVista ? "en-vista" : ""}`}>
      {children}
      <span aria-hidden className="flex flex-wrap">
        {texto.split(" ").map((palabra, p) => (
          <span key={p} className="mr-[0.28em] flex last:mr-0">
            {palabra.split("").map((letra, i) => (
              <span key={i} className="titulo-letra" style={{ transitionDelay: `${(p * 6 + i) * 38}ms` }}>
                {letra}
              </span>
            ))}
          </span>
        ))}
        <span className="titulo-letra text-[var(--coral)]" style={{ transitionDelay: `${texto.length * 38}ms` }}>.</span>
      </span>
    </h2>
  );
}

/* Foto compuesta por franjas que se acomodan en escalera al entrar */
function FotoEscalera({ src, alt, pos = "center 22%" }: { src: string; alt: string; pos?: string }) {
  const { ref, enVista } = useEnVista<HTMLDivElement>();
  const N = 10;
  return (
    <div ref={ref} role="img" aria-label={alt}
      className={`perspectiva relative flex aspect-[4/5] w-full overflow-hidden bg-[var(--aqua-soft)] ${enVista ? "en-vista" : ""}`}>
      {Array.from({ length: N }, (_, i) => (
        <div key={i} className="escalera-item relative flex-1 overflow-hidden" aria-hidden
          style={{
            "--esc": i % 2 === 0 ? "-46px" : "46px",
            "--esc-x": i % 2 === 0 ? "-96px" : "96px",
            "--esc-ry": i % 2 === 0 ? "-58deg" : "58deg",
            transitionDelay: `${i * 70}ms`,
          } as CSSProperties}>
          <img src={src} alt="" className="absolute top-0 h-full max-w-none object-cover"
            style={{ width: `${N * 100}%`, left: `${-i * 100}%`, objectPosition: pos }} />
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const [cfg, setCfg] = useState<Config>(DEFAULTS);
  const [recordId, setRecordId] = useState<string | null>(null);
  const [etapa, setEtapa] = useState(0);
  const [flash, setFlash] = useState(0);
  const [panel, setPanel] = useState(false);
  const [guardado, setGuardado] = useState<"idle" | "guardando" | "ok" | "error">("idle");
  const [lightbox, setLightbox] = useState<(typeof TRABAJOS)[number] | null>(null);
  const [sonido, setSonido] = useState(false);
  const [pantallaCompleta, setPantallaCompleta] = useState(false);
  const [cuidadoAbierto, setCuidadoAbierto] = useState(0);
  const [turno, setTurno] = useState({ nombre: "", idea: "", zona: "", tamano: "Mediano (10–15 cm)" });
  const audioRef = useRef<{ ctx: AudioContext; timer: number } | null>(null);
  const galeria = useEnVista<HTMLDivElement>();
  const dibujos = useEnVista<HTMLDivElement>();
  const clientes = useEnVista<HTMLDivElement>();

  const partes = cfg.nombre.trim().split(/\s+/).filter(Boolean);
  const nombreFirma1 = partes[0] || "Verónica";
  const nombreFirma2 = partes.slice(1).join(" ") || "Tattoo";
  const nombre1 = nombreFirma1.toUpperCase();
  const nombre2 = nombreFirma2.toUpperCase();
  const waNumero = cfg.whatsapp.replace(/[^\d]/g, "");

  // Cargar personalización guardada
  useEffect(() => {
    api("records.list", { collection: COLLECTION, limit: 10 })
      .then((data) => {
        const recs = data?.records ?? [];
        if (recs.length) {
          const last = recs[recs.length - 1];
          setRecordId(last.id);
          setCfg({ ...DEFAULTS, ...last.value });
        }
      })
      .catch(() => { /* vista previa sin backend: quedan los valores por defecto */ });
  }, []);

  // Secuencia de apertura
  useEffect(() => {
    if (etapa >= FINAL) return;
    const t = setTimeout(() => setEtapa((e) => e + 1), DURACIONES[etapa]);
    return () => clearTimeout(t);
  }, [etapa]);

  // Flashes: las imágenes cortadas prenden y apagan rápido
  useEffect(() => {
    if (etapa !== 1 && !(etapa >= 4 && etapa <= 6)) return;
    const t = window.setInterval(() => setFlash((f) => f + 1), 135);
    return () => window.clearInterval(t);
  }, [etapa]);

  useEffect(() => () => detenerSonido(), []);

  // El latido acompaña la apertura: al llegar a la foto final se apaga solo
  useEffect(() => {
    if (etapa >= FINAL && sonido) { detenerSonido(); setSonido(false); }
  }, [etapa, sonido]);

  useEffect(() => {
    const alCambiar = () => setPantallaCompleta(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", alCambiar);
    return () => document.removeEventListener("fullscreenchange", alCambiar);
  }, []);

  function togglePantallaCompleta() {
    try {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      } else {
        const p = document.documentElement.requestFullscreen();
        if (p) p.catch(() => {});
      }
    } catch { /* el navegador no lo permite en este contexto */ }
  }

  function detenerSonido() {
    if (audioRef.current) {
      window.clearInterval(audioRef.current.timer);
      audioRef.current.ctx.close().catch(() => {});
      audioRef.current = null;
    }
  }
  function toggleSonido() {
    if (sonido) { detenerSonido(); setSonido(false); return; }
    try {
      const ctx = new AudioContext();
      const golpe = () => {
        const o = ctx.createOscillator(); const g = ctx.createGain();
        o.type = "sine";
        o.frequency.setValueAtTime(58, ctx.currentTime);
        o.frequency.exponentialRampToValueAtTime(34, ctx.currentTime + 0.45);
        g.gain.setValueAtTime(0.5, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
        o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.55);
      };
      golpe();
      let pulsos = 1;
      const timer = window.setInterval(() => {
        pulsos += 1;
        if (pulsos > 8) { detenerSonido(); setSonido(false); return; }
        golpe();
      }, 950);
      audioRef.current = { ctx, timer };
      setSonido(true);
    } catch { setSonido(false); }
  }

  async function guardar() {
    setGuardado("guardando");
    try {
      if (recordId) {
        await api("records.replace", { collection: COLLECTION, id: recordId, value: cfg });
      } else {
        const rec = await api("records.create", { collection: COLLECTION, value: cfg });
        if (rec?.id) setRecordId(rec.id);
      }
      setGuardado("ok");
    } catch { setGuardado("error"); }
  }

  const mensajeWa = useMemo(() => {
    const lineas = [
      `Hola ${partes[0] || ""}, quiero pedir un turno.`,
      turno.nombre && `Soy ${turno.nombre}.`,
      turno.idea && `Idea: ${turno.idea}`,
      turno.zona && `Zona del cuerpo: ${turno.zona}`,
      `Tamaño aprox.: ${turno.tamano}`,
    ].filter(Boolean);
    return encodeURIComponent(lineas.join("\n"));
  }, [turno, partes]);

  const irA = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  const irArriba = () => window.scrollTo({ top: 0, behavior: "smooth" });
  const repetir = () => { setEtapa(0); irArriba(); };

  /* Bandas horizontales cortadas que titilan: cada banda muestra otra imagen
     (la misma voz en otra altura) y cada tanto un frame se apaga. */
  const bandasFlash = (blancoYNegro: boolean) => (
    <div className="absolute inset-0 flex flex-col" aria-hidden>
      {[0, 1, 2, 3].map((banda) => {
        const img = FLASHES[(flash + banda) % FLASHES.length];
        const apagada = (flash + banda * 2) % 9 === 7;
        return (
          <div key={banda} className="relative flex-1 overflow-hidden">
            <img src={img} alt=""
              className="absolute left-0 w-full max-w-none object-cover object-[center_22%]"
              style={{
                height: "calc(100svh - var(--safe-area-inset-top))",
                top: `calc(${-banda} * (100svh - var(--safe-area-inset-top)) / 4)`,
                transform: `translateX(${((flash + banda) % 2 === 0 ? 1 : -1) * (banda % 2 === 0 ? 10 : 22)}px) scale(1.06)`,
                filter: blancoYNegro
                  ? "grayscale(1) contrast(1.2) brightness(1.12)"
                  : banda % 2 === 0 ? "saturate(1.35) contrast(1.05)" : "grayscale(.45) contrast(1.1) brightness(1.05)",
                opacity: apagada ? 0.1 : 1,
              }} />
          </div>
        );
      })}
    </div>
  );

  const inputCls = "w-full rounded-none border border-[var(--line)] bg-white px-3 py-2.5 text-[15px] text-[var(--ink)] placeholder:text-[#7ba3a6]";
  const labelCls = "mb-1 block text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--aqua-deep)]";
  const botonFlotante = "flex h-11 w-11 items-center justify-center rounded-full border border-[var(--aqua-deep)]/40 bg-white/70 text-[var(--ink)] backdrop-blur-sm transition hover:border-[var(--coral)] hover:text-[var(--coral-dark)]";
  const botonCoral = "inline-flex items-center justify-center gap-2 bg-[var(--coral)] px-6 py-3.5 font-display text-lg tracking-wider text-[#43150f] transition hover:bg-[var(--coral-dark)] hover:text-white";

  return (
    <div data-safe-area-inset-root className="min-h-screen overflow-x-clip bg-[var(--bg)] text-[var(--ink)]"
      style={{ boxSizing: "border-box", paddingTop: "var(--safe-area-inset-top)" }}>

      {/* Controles permanentes: sonido, pantalla completa y Personalizar */}
      <div className="fixed right-3 z-40 flex gap-2 sm:right-5"
        style={{ top: "calc(var(--safe-area-inset-top) + 0.75rem)" }}>
        <button onClick={toggleSonido} aria-label={sonido ? "Apagar sonido" : "Encender sonido"} className={botonFlotante}>
          {sonido ? <Volume2 size={19} /> : <VolumeX size={19} />}
        </button>
        <button onClick={togglePantallaCompleta}
          aria-label={pantallaCompleta ? "Salir de pantalla completa" : "Pantalla completa"}
          title={pantallaCompleta ? "Salir de pantalla completa" : "Pantalla completa"}
          className={botonFlotante}>
          {pantallaCompleta ? <Minimize size={19} /> : <Maximize size={19} />}
        </button>
        <button onClick={() => setPanel(true)}
          className="inline-flex h-11 items-center gap-2 rounded-full border border-[var(--aqua-deep)]/40 bg-white/70 px-4 text-sm font-semibold text-[var(--ink)] backdrop-blur-sm transition hover:border-[var(--coral)] hover:text-[var(--coral-dark)]">
          <SlidersHorizontal size={16} /> Personalizar
        </button>
      </div>

      {/* ===== APERTURA / HERO ===== */}
      <section className="relative flex min-h-[calc(100svh-var(--safe-area-inset-top))] flex-col overflow-hidden bg-[var(--aqua-soft)]">
        {etapa === 0 && (
          <div className="relative flex-1" key="e0">
            {/* La ruta, suave detrás; protagonista: ella dentro de las letras */}
            <img src={rutaUrl} alt="" aria-hidden className="zoom-lento absolute inset-0 h-full w-full object-cover object-[center_62%] opacity-55 saturate-[1.15]" />
            <div className="absolute inset-0 bg-gradient-to-b from-[#e6f5f5]/85 via-[#8fd3d8]/35 to-[#e6f5f5]/90" aria-hidden />
            <div className="relative flex min-h-[calc(100svh-var(--safe-area-inset-top))] flex-col items-center justify-center px-3 text-center">
              <h1 className="font-firma font-bold leading-[0.85]">
                <span className="clip-text entra-voz relative block whitespace-nowrap"
                  style={{
                    fontSize: fontFirmaVw(nombreFirma1, 15),
                    backgroundImage: `url(${retratoUrl})`,
                    backgroundPosition: "68% 14%",
                    WebkitTextStroke: "1px rgba(18,59,61,.35)",
                  }}>
                  {nombreFirma1}
                </span>
                <span className="clip-text entra-voz relative block whitespace-nowrap"
                  style={{
                    fontSize: fontFirmaVw(nombreFirma2, 15),
                    backgroundImage: `url(${retratoUrl})`,
                    backgroundPosition: "68% 48%",
                    WebkitTextStroke: "1px rgba(18,59,61,.35)",
                    animationDelay: ".22s",
                  }}>
                  {nombreFirma2}
                </span>
              </h1>
              <p className="entra-voz mt-4 text-[clamp(0.9rem,4vw,1.25rem)] font-semibold lowercase tracking-[0.28em] text-[var(--ink)]" style={{ animationDelay: ".45s" }}>
                tatuadora · {cfg.ciudad.toLowerCase()}
              </p>
            </div>
          </div>
        )}

        {etapa === 1 && (
          <div className="relative flex-1 bg-[var(--aqua-soft)]" key="e1">
            {bandasFlash(false)}
            <div className="absolute inset-0 bg-[#8fd3d8]/20 mix-blend-multiply" aria-hidden />
            <div className="grano absolute inset-0 opacity-50" aria-hidden />
            <div className="scanlines absolute inset-0" aria-hidden />
          </div>
        )}

        {etapa === 2 && (
          <div className="relative flex-1 overflow-hidden bg-[var(--aqua-soft)]" key="e2">
            <img src={retratoUrl} alt="" aria-hidden
              className="absolute inset-0 h-full w-full object-cover object-[72%_26%] brightness-[1.18] saturate-[.35] opacity-60" />
            <div className="absolute inset-0 bg-[#8fd3d8]/55 mix-blend-multiply" aria-hidden />
            {/* Luz que gira y revela su cara, fundida en degradé, sin línea dura */}
            <div className="haz absolute left-1/2 top-1/2 h-[52svh] w-[170vmax] overflow-hidden" aria-hidden>
              <img src={retratoUrl} alt=""
                className="haz-foto absolute left-1/2 top-1/2 w-[100vw] max-w-none object-cover object-[72%_26%] brightness-110 saturate-[1.25]"
                style={{ height: "calc(100svh - var(--safe-area-inset-top))" }} />
              <div className="absolute inset-0 bg-gradient-to-b from-[#8fd3d8]/45 via-transparent to-[#ff6f61]/30" />
            </div>
            <div className="grano absolute inset-0 opacity-30" aria-hidden />
          </div>
        )}

        {etapa === 3 && (
          <div className="relative flex-1 overflow-hidden bg-[var(--aqua-soft)]" key="e3">
            <img src={rutaUrl} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover opacity-40 saturate-150" />
            <div className="absolute inset-0 bg-[#e6f5f5]/35" aria-hidden />
            <div className="absolute inset-0 flex" aria-hidden>
              {Array.from({ length: FRANJAS }, (_, i) => (
                <div key={i} className="franja relative flex-1 overflow-hidden"
                  style={{ "--dir": i % 2 === 0 ? "-72px" : "72px", animationDelay: `${i * 72}ms` } as CSSProperties}>
                  <img src={retratoUrl} alt=""
                    className="absolute top-0 h-full w-[100vw] max-w-none object-cover object-[72%_26%]"
                    style={{ left: `calc(${-i} * 100vw / ${FRANJAS})` }} />
                </div>
              ))}
            </div>
            <div className="grano absolute inset-0 opacity-25" aria-hidden />
          </div>
        )}

        {etapa >= 4 && etapa <= 6 && (
          <div className="relative flex-1 bg-[#eefafa]" key={`f${etapa}`}>
            {bandasFlash(true)}
            <div className="absolute inset-0 bg-[#e6f5f5]/45" aria-hidden />
            <div className="grano absolute inset-0" style={{ opacity: 0.25 + (etapa - 4) * 0.2 }} aria-hidden />
            <div className="scanlines absolute inset-0" aria-hidden />
            <div className="relative flex min-h-[calc(100svh-var(--safe-area-inset-top))] items-center justify-center px-4">
              <p className="titila golpe bg-white/85 px-5 py-3 text-center font-display leading-[1.02] text-[var(--ink)] shadow-[0_18px_50px_rgba(46,127,134,.35)]"
                style={{ fontSize: "clamp(2.6rem,13vw,8rem)" }}>
                {FRASES[etapa - 4].split("\n").map((l, i) => (
                  <span key={l} className={`block whitespace-nowrap ${i === 1 ? "text-[var(--coral-dark)]" : ""}`}>{l}</span>
                ))}
              </p>
            </div>
          </div>
        )}

        {etapa === 7 && (
          <div className="relative flex-1" key="e7">
            <img src={rutaUrl} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover object-[center_55%] opacity-80" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#e6f5f5]/95 via-[#8fd3d8]/20 to-[#e6f5f5]/60" aria-hidden />
            <div className="relative flex min-h-[calc(100svh-var(--safe-area-inset-top))] flex-col items-center justify-center px-3 text-center">
              <p className="golpe font-display leading-none">
                <span className="clip-text block whitespace-nowrap"
                  style={{ fontSize: fontVw(cfg.anio || "2027", 17), backgroundImage: `url(${manosUrl})`, backgroundPosition: "center 35%" }}>
                  {cfg.anio || "2027"}
                </span>
              </p>
              <p className="entra-voz mt-3 text-[clamp(0.95rem,4.5vw,1.5rem)] font-semibold lowercase tracking-[0.22em] text-[var(--ink)]"
                style={{ animationDelay: ".2s" }}>
                te acompaña con tu tatuaje
              </p>
            </div>
          </div>
        )}

        {etapa >= FINAL && (
          <div className="portada relative flex-1 overflow-hidden bg-[#0a0c0b]" key="reveal">
            {/* Portada estudio: ella a la derecha, cara y manos enteras.
                El costado izquierdo oscuro de la foto es el espacio del
                nombre y los botones, y se funde con la página sin borde. */}
            <div aria-hidden className="absolute inset-0 bg-[radial-gradient(62%_55%_at_16%_64%,rgba(143,211,216,.30),transparent_70%),radial-gradient(45%_40%_at_90%_14%,rgba(255,111,97,.18),transparent_70%)]" />
            <img src={retratoUrl} alt={`Retrato de ${cfg.nombre}, tatuadora`}
              className="foto-portada aparece-foto absolute inset-0 h-full w-full" />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#0a0c0b]/90 via-[#0a0c0b]/30 to-transparent lg:bg-gradient-to-r lg:from-[#0a0c0b]/95 lg:via-[#0a0c0b]/35 lg:to-transparent" />
            <div className="grano absolute inset-0 opacity-20" aria-hidden />
            <div className="portada-texto relative flex min-h-[calc(100svh-var(--safe-area-inset-top))] flex-col justify-end px-5 pb-24 sm:px-10 lg:max-w-[56%] lg:justify-center lg:pb-16">
              <p className="sube font-display text-[clamp(0.9rem,4vw,1.4rem)] tracking-[0.4em] text-[var(--coral)]" style={{ animationDelay: ".15s" }}>
                {cfg.anio} · {cfg.ciudad.toUpperCase()}
              </p>
              <h1 className="sube font-firma font-bold leading-[0.9] text-[#f2fbfb] [overflow-wrap:anywhere]"
                style={{ fontSize: "clamp(3.2rem,13vw,6.5rem)", animationDelay: ".3s", textShadow: "0 2px 28px rgba(0,0,0,.85)" }}>
                {cfg.nombre}
              </h1>
              <p className="sube mt-1 text-[clamp(0.95rem,4vw,1.25rem)] font-medium tracking-wide text-[var(--aqua-soft)]" style={{ animationDelay: ".45s" }}>
                Tatuadora hace {cfg.anos} años · Blackwork y línea fina · {cfg.ciudad}
              </p>
              <div className="sube mt-6 flex flex-wrap gap-3" style={{ animationDelay: ".6s" }}>
                <button onClick={() => irA("turnos")} className={`pulso-coral ${botonCoral}`}>
                  <CalendarCheck size={20} /> PEDIR TURNO
                </button>
                <button onClick={() => irA("trabajos")}
                  className="inline-flex items-center gap-2 border-2 border-[var(--aqua)] bg-white/10 px-6 py-3.5 font-display text-lg tracking-wider text-[#f2fbfb] backdrop-blur-sm transition hover:border-[var(--coral)] hover:text-[var(--coral)]">
                  <Images size={20} /> VER TRABAJOS
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Saltar / Repetir, abajo a la derecha sin tapar los botones principales */}
        <div className="absolute bottom-4 right-3 z-20 sm:right-5">
          {etapa < FINAL ? (
            <button onClick={() => setEtapa(FINAL)}
              className="inline-flex items-center gap-1.5 border border-[var(--aqua-deep)]/50 bg-white/70 px-4 py-2.5 font-display tracking-wider text-[var(--ink)] backdrop-blur-sm transition hover:border-[var(--coral)] hover:text-[var(--coral-dark)]">
              SALTAR <SkipForward size={16} />
            </button>
          ) : (
            <button onClick={repetir}
              className="inline-flex items-center gap-1.5 border border-[var(--aqua-deep)]/50 bg-white/70 px-4 py-2.5 font-display tracking-wider text-[var(--ink)] backdrop-blur-sm transition hover:border-[var(--coral)] hover:text-[var(--coral-dark)]">
              <RotateCcw size={16} /> REPETIR
            </button>
          )}
        </div>
      </section>

      {/* ===== BARRA DE SECCIONES ===== */}
      <header data-safe-area-sticky-top className="sticky z-30 border-y border-[var(--line)] bg-[#f4fbfb]/95 backdrop-blur"
        style={{ top: "var(--safe-area-inset-top)" }}>
        <nav className="mx-auto flex max-w-6xl items-center gap-1 overflow-x-auto px-3 py-2 pr-56 [scrollbar-width:none] sm:pr-64 [&::-webkit-scrollbar]:hidden">
          <button onClick={irArriba} aria-label="Volver al principio"
            className="font-firma mr-2 flex shrink-0 items-center gap-1 text-3xl font-bold leading-none text-[var(--aqua-deep)] transition hover:text-[var(--coral-dark)]">
            {nombreFirma1} <ArrowUp size={16} className="text-[var(--coral)]" />
          </button>
          {[["Quién soy", "quien-soy"], ["Trabajos", "trabajos"], ["Dibujos", "dibujos"], ["Turnos", "turnos"], ["Contacto", "contacto"]].map(([t, id]) => (
            <button key={id} onClick={() => irA(id)}
              className="shrink-0 px-3 py-2 font-display text-[15px] tracking-wider text-[var(--muted)] transition hover:text-[var(--coral-dark)]">
              {t.toUpperCase()}
            </button>
          ))}
        </nav>
      </header>

      <main>
        {/* ===== QUIÉN SOY ===== */}
        <section id="quien-soy" className="bg-[var(--bg-soft)]">
          <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-14 sm:px-6 md:grid-cols-2">
            <FotoEscalera src={parqueUrl} alt={`${cfg.nombre} en el parque, de perfil entre flores rosas`} pos="56% 28%" />
            <div>
              <h2 className="font-firma text-[clamp(3rem,10vw,5.5rem)] font-bold leading-[0.9] text-[var(--ink)] [overflow-wrap:anywhere]">
                Soy <span className="text-[var(--coral-dark)]">{nombreFirma1}</span>
              </h2>
              <p className="mt-2 font-display tracking-[0.25em] text-[var(--aqua-deep)]">
                TATUADORA HACE {cfg.anos} AÑOS · {cfg.ciudad.toUpperCase()}
              </p>
              {cfg.historia.split(/\n+/).filter(Boolean).map((parrafo, i) => (
                <p key={i} className="mt-4 text-[17px] leading-relaxed text-[#274f52] [overflow-wrap:anywhere]">{parrafo}</p>
              ))}
              <div className="mt-6 flex flex-wrap gap-2">
                {[`${cfg.anos} años tatuando`, "Blackwork", "Línea fina", `Su casa de tatuajes en ${cfg.ciudad}`].map((chip) => (
                  <span key={chip} className="border border-[var(--aqua)] bg-[var(--aqua-soft)] px-3 py-1.5 text-sm font-semibold text-[var(--ink)] [overflow-wrap:anywhere]">
                    {chip}
                  </span>
                ))}
              </div>
              <button onClick={() => irA("turnos")} className={`mt-7 ${botonCoral}`}>
                <CalendarCheck size={19} /> QUIERO MI TATUAJE
              </button>
            </div>
          </div>
        </section>

        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          {/* ===== TRABAJOS ===== */}
          <section id="trabajos" className="py-14">
            <TituloEscalera texto="TRABAJOS" />
            <p className="mt-2 max-w-xl text-[var(--muted)]">Negro pleno, línea fina y piezas que se mueven con el cuerpo. Tocá una foto para ampliarla.</p>
            <div ref={galeria.ref} className={`perspectiva mt-7 grid grid-cols-2 gap-3 lg:grid-cols-4 ${galeria.enVista ? "en-vista" : ""}`}>
              {TRABAJOS.map((t, i) => (
                <button key={t.id} onClick={() => setLightbox(t)}
                  className="escalera-item group relative aspect-[4/5] overflow-hidden text-left lg:row-span-2 lg:aspect-auto lg:min-h-[34rem]"
                  style={{
                    "--esc": i % 2 === 0 ? "-52px" : "52px",
                    "--esc-x": i % 2 === 0 ? "-72px" : "72px",
                    "--esc-ry": i % 2 === 0 ? "-24deg" : "24deg",
                    transitionDelay: `${i * 130}ms`,
                  } as CSSProperties}>
                  <img src={t.img} alt={t.titulo} style={{ objectPosition: t.pos }}
                    className="absolute inset-0 h-full w-full object-cover grayscale-[25%] transition duration-500 group-hover:scale-105 group-hover:grayscale-0" />
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#e6f5f5]/97 to-transparent p-3 pt-10">
                    <span className="font-display block text-base tracking-wide text-[var(--ink)] sm:text-lg">{t.titulo.toUpperCase()}</span>
                    <span className="hidden text-[13px] font-medium text-[#274f52] sm:block">{t.detalle}</span>
                  </span>
                </button>
              ))}
              <div className="escalera-item col-span-2 flex flex-col justify-center bg-gradient-to-br from-[var(--coral)] to-[#ff8a7a] p-6 lg:col-span-2"
                style={{ "--esc": "52px", "--esc-x": "72px", "--esc-ry": "18deg", transitionDelay: "260ms" } as CSSProperties}>
                <p className="font-display text-[clamp(1.8rem,6vw,3.2rem)] leading-[1.02] text-[#43150f]">TU PIEL.<br />TU HISTORIA.</p>
                <p className="mt-2 font-medium text-[#5c211a]">Blackwork y línea fina, dibujado a medida para cada cuerpo.</p>
              </div>
              <button onClick={() => irA("dibujos")}
                className="escalera-item col-span-2 flex items-center justify-between gap-3 border border-[var(--line)] bg-[var(--surface)] p-6 text-left transition hover:border-[var(--aqua-deep)] lg:col-span-2"
                style={{ "--esc": "-52px", "--esc-x": "-72px", "--esc-ry": "-18deg", transitionDelay: "390ms" } as CSSProperties}>
                <span>
                  <span className="font-display block text-[clamp(1.4rem,5vw,2.2rem)] leading-tight">¿SIN IDEA TODAVÍA?</span>
                  <span className="text-[var(--muted)]">Mirá los dibujos disponibles, únicos e irrepetibles.</span>
                </span>
                <PencilRuler className="shrink-0 text-[var(--aqua-deep)]" size={34} />
              </button>
            </div>
          </section>

          {/* ===== DIBUJOS DISPONIBLES ===== */}
          <section id="dibujos" className="border-t border-[var(--line)] py-14">
            <TituloEscalera texto="DIBUJOS DISPONIBLES">
              <PencilRuler className="shrink-0 text-[var(--aqua-deep)]" size={38} />
            </TituloEscalera>
            <p className="mt-2 max-w-xl text-[var(--muted)]">Diseños únicos, se tatúan una sola vez. Si uno es para vos, reservalo y queda apartado con seña.</p>
            <div ref={dibujos.ref} className={`perspectiva mt-7 grid grid-cols-2 gap-3 lg:grid-cols-4 ${dibujos.enVista ? "en-vista" : ""}`}>
              {DISENOS.map((d, i) => (
                <article key={d.id} className="escalera-item border border-[var(--line)] bg-[var(--surface)]"
                  style={{
                    "--esc": i % 2 === 0 ? "-48px" : "48px",
                    "--esc-x": i % 2 === 0 ? "-64px" : "64px",
                    "--esc-ry": i % 2 === 0 ? "-26deg" : "26deg",
                    transitionDelay: `${i * 120}ms`,
                  } as CSSProperties}>
                  <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden bg-[#fdf3e3]">
                    <span aria-hidden className="font-display absolute right-2 top-1 text-5xl text-[#123b3d]/10">{d.id.replace("d", "0")}</span>
                    <d.Icono size={92} strokeWidth={1.1} className="text-[#123b3d]" aria-hidden />
                    <span aria-hidden className="absolute bottom-2 left-3 font-display text-xs tracking-[0.3em] text-[var(--coral-dark)]">FLASH · ÚNICO</span>
                  </div>
                  <div className="p-3">
                    <h3 className="font-display tracking-wide [overflow-wrap:anywhere]">{d.nombre.toUpperCase()}</h3>
                    <p className="text-sm text-[var(--muted)]">{d.medida} · único</p>
                    <button onClick={() => { setTurno((s) => ({ ...s, idea: `Quiero reservar el diseño "${d.nombre}" (${d.medida})` })); irA("turnos"); }}
                      className="mt-3 w-full border-2 border-[var(--coral)] px-3 py-2 font-display tracking-wider text-[var(--coral-dark)] transition hover:bg-[var(--coral)] hover:text-[#43150f]">
                      RESERVAR
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* ===== CLIENTES ===== */}
          <section id="clientes" className="border-t border-[var(--line)] py-14">
            <TituloEscalera texto="CLIENTES">
              <Users className="shrink-0 text-[var(--aqua-deep)]" size={38} />
            </TituloEscalera>
            <div ref={clientes.ref} className={`perspectiva mt-7 grid items-stretch gap-3 md:grid-cols-5 ${clientes.enVista ? "en-vista" : ""}`}>
              <img src={espaldaUrl} alt="Espalda tatuada de una clienta"
                className="escalera-item h-80 w-full object-cover object-[center_25%] md:col-span-3 md:h-full"
                style={{ "--esc": "44px", "--esc-x": "-80px", "--esc-ry": "-16deg" } as CSSProperties} />
              <div className="escalera-item flex flex-col justify-center border border-[var(--line)] bg-[var(--surface)] p-6 md:col-span-2"
                style={{ "--esc": "-44px", "--esc-x": "80px", "--esc-ry": "16deg", transitionDelay: "140ms" } as CSSProperties}>
                <Flame className="text-[var(--coral)]" size={30} />
                <p className="mt-3 text-xl leading-snug">Piezas grandes, sesiones tranquilas y diseño pensado para tu cuerpo, no copiado de internet.</p>
                <p className="mt-3 text-[var(--muted)]">Cada trabajo se dibuja a medida. Traé tu idea, una referencia o solo una frase: lo convertimos en tatuaje.</p>
                <button onClick={() => irA("turnos")} className={`mt-5 self-start ${botonCoral}`}>
                  QUIERO EL MÍO
                </button>
              </div>
            </div>
          </section>

          {/* ===== TURNOS ===== */}
          <section id="turnos" className="border-t border-[var(--line)] py-14">
            <TituloEscalera texto="TURNOS">
              <CalendarCheck className="shrink-0 text-[var(--aqua-deep)]" size={38} />
            </TituloEscalera>
            <div className="mt-7 grid gap-6 md:grid-cols-5">
              <div className="relative overflow-hidden border border-[var(--aqua)] bg-[var(--aqua-soft)] p-6 md:col-span-2">
                <p className="font-firma text-4xl font-bold leading-tight [overflow-wrap:anywhere]">{cfg.nombre}</p>
                <ol className="mt-5 space-y-4">
                  {["Contame tu idea en el formulario.", "Te respondo por WhatsApp con precio y fechas.", "Reservás con seña y nos vemos en el estudio."].map((paso, i) => (
                    <li key={paso} className="flex gap-3">
                      <span className="font-display text-2xl leading-none text-[var(--coral-dark)]">{i + 1}</span>
                      <span className="font-medium text-[#274f52]">{paso}</span>
                    </li>
                  ))}
                </ol>
              </div>
              <form className="space-y-4 md:col-span-3" onSubmit={(e) => e.preventDefault()}>
                <div>
                  <label className={labelCls} htmlFor="t-nombre">Tu nombre</label>
                  <input id="t-nombre" className={inputCls} placeholder="Ej.: Juli" value={turno.nombre}
                    onChange={(e) => setTurno({ ...turno, nombre: e.target.value })} />
                </div>
                <div>
                  <label className={labelCls} htmlFor="t-idea">Tu idea</label>
                  <textarea id="t-idea" rows={3} className={inputCls} placeholder="Qué te querés tatuar, estilo, referencias…"
                    value={turno.idea} onChange={(e) => setTurno({ ...turno, idea: e.target.value })} />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className={labelCls} htmlFor="t-zona">Zona del cuerpo</label>
                    <input id="t-zona" className={inputCls} placeholder="Ej.: antebrazo" value={turno.zona}
                      onChange={(e) => setTurno({ ...turno, zona: e.target.value })} />
                  </div>
                  <div>
                    <label className={labelCls} htmlFor="t-tamano">Tamaño aprox.</label>
                    <select id="t-tamano" className={inputCls} value={turno.tamano}
                      onChange={(e) => setTurno({ ...turno, tamano: e.target.value })}>
                      <option>Chico (hasta 8 cm)</option>
                      <option>Mediano (10–15 cm)</option>
                      <option>Grande (20 cm o más)</option>
                      <option>Pieza completa / manga / espalda</option>
                    </select>
                  </div>
                </div>
                {waNumero ? (
                  <a href={`https://wa.me/${waNumero}?text=${mensajeWa}`} target="_blank" rel="noopener"
                    className={`w-full sm:w-auto ${botonCoral} px-6 py-4`}>
                    <MessageCircle size={20} /> PEDIR TURNO POR WHATSAPP
                  </a>
                ) : (
                  <div className="border border-dashed border-[var(--coral)] bg-[var(--coral-soft)] p-4 text-[15px] font-medium text-[#7a2a22]">
                    Falta cargar el número de WhatsApp. Abrí <button type="button" onClick={() => setPanel(true)} className="font-bold underline">Personalizar</button> y
                    completalo para activar el botón de turnos.
                  </div>
                )}
                <p className="text-sm text-[var(--muted)]">Turno con seña. Solo con cita previa, en {cfg.ciudad}.</p>
              </form>
            </div>
          </section>

          {/* ===== CUIDADOS ===== */}
          <section id="cuidados" className="border-t border-[var(--line)] py-14">
            <TituloEscalera texto="CUIDADOS">
              <HeartPulse className="shrink-0 text-[var(--aqua-deep)]" size={38} />
            </TituloEscalera>
            <div className="mt-7 divide-y divide-[var(--line)] border border-[var(--line)] bg-[var(--surface)]">
              {[
                ["Antes de venir", "Dormí bien, comé antes de la sesión y no tomes alcohol la noche anterior. Piel hidratada, sin sol fuerte ni quemaduras en la zona."],
                ["Las primeras 48 horas", "Dejá el film el tiempo indicado, lavá con agua tibia y jabón neutro, secá con papel sin frotar y aplicá una capa fina de crema."],
                ["Primera semana", "Nada de pileta, mar ni sauna. No te rasques ni arranques cascaritas. Ropa suelta sobre la zona y cero sol directo."],
                ["Retoque", "A los 30 días revisamos cómo curó. El primer retoque de líneas está incluido si seguiste los cuidados."],
              ].map(([titulo, texto], i) => (
                <div key={titulo}>
                  <button onClick={() => setCuidadoAbierto(cuidadoAbierto === i ? -1 : i)} aria-expanded={cuidadoAbierto === i}
                    className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left">
                    <span className="font-display text-lg tracking-wide">{titulo.toUpperCase()}</span>
                    <ChevronDown size={20} className={`shrink-0 text-[var(--coral-dark)] transition-transform ${cuidadoAbierto === i ? "rotate-180" : ""}`} />
                  </button>
                  {cuidadoAbierto === i && <p className="px-5 pb-5 leading-relaxed text-[#274f52]">{texto}</p>}
                </div>
              ))}
            </div>
          </section>

          {/* ===== CONTACTO ===== */}
          <section id="contacto" className="relative overflow-hidden border-t border-[var(--line)] py-14">
            <span aria-hidden className="font-display pointer-events-none absolute -right-2 top-2 select-none leading-none text-transparent"
              style={{ fontSize: "clamp(6rem,22vw,15rem)", WebkitTextStroke: "2px rgba(255,111,97,.55)" }}>{cfg.anio}</span>
            <div className="relative">
              <TituloEscalera texto="CONTACTO" />
              <p className="font-firma mt-4 text-5xl font-bold [overflow-wrap:anywhere]">{cfg.nombre}</p>
              <p className="mt-2 flex items-center gap-2 text-lg font-medium text-[#274f52]">
                <MapPin size={19} className="shrink-0 text-[var(--coral-dark)]" /> {cfg.ciudad} · Solo con turno previo
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                {waNumero ? (
                  <a href={`https://wa.me/${waNumero}?text=${encodeURIComponent(`Hola ${partes[0] || ""}, quiero consultar por un tatuaje.`)}`}
                    target="_blank" rel="noopener" className={botonCoral}>
                    <MessageCircle size={20} /> WHATSAPP
                  </a>
                ) : (
                  <button onClick={() => setPanel(true)}
                    className="inline-flex items-center gap-2 border-2 border-dashed border-[var(--coral)] bg-white/60 px-6 py-3.5 font-display text-lg tracking-wider text-[var(--coral-dark)]">
                    CARGAR WHATSAPP
                  </button>
                )}
                <button onClick={repetir}
                  className="inline-flex items-center gap-2 border-2 border-[var(--aqua-deep)] bg-white/60 px-6 py-3.5 font-display text-lg tracking-wider transition hover:border-[var(--coral)] hover:text-[var(--coral-dark)]">
                  <RotateCcw size={18} /> VER APERTURA
                </button>
              </div>
            </div>
          </section>
        </div>
      </main>

      <footer className="border-t border-[var(--line)] bg-[var(--aqua-soft)] px-4 py-8 text-center">
        <button onClick={irArriba} className="font-firma text-3xl font-bold text-[var(--ink)] transition hover:text-[var(--coral-dark)]">
          {cfg.nombre}
        </button>
        <p className="font-display mt-1 tracking-[0.25em] text-[var(--muted)]">{nombre1} {nombre2} · {cfg.anio}</p>
        <p className="mt-2 text-sm text-[var(--muted)]">Desarrollado por Journal Capital Project</p>
      </footer>

      {/* ===== PANEL PERSONALIZAR ===== */}
      {panel && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-[#123b3d]/45 pt-[max(1rem,var(--safe-area-inset-top))] pb-6 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Personalizar">
          <div className="flex min-h-full items-end justify-center px-3 sm:items-center">
            <div className="w-full max-w-md border border-[var(--line)] bg-[var(--bg-soft)] p-6 shadow-2xl">
              <div className="flex items-start justify-between gap-3">
                <h2 className="font-display text-2xl tracking-wide">PERSONALIZAR</h2>
                <button onClick={() => setPanel(false)} aria-label="Cerrar" className="p-1 text-[var(--muted)] hover:text-[var(--ink)]"><X size={22} /></button>
              </div>
              <p className="mt-1 text-sm text-[var(--muted)]">Cambiá estos datos y toda la página se actualiza al instante.</p>
              <div className="mt-5 space-y-4">
                <div>
                  <label className={labelCls} htmlFor="p-nombre">Nombre</label>
                  <input id="p-nombre" className={inputCls} value={cfg.nombre}
                    onChange={(e) => { setCfg({ ...cfg, nombre: e.target.value }); setGuardado("idle"); }} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls} htmlFor="p-anio">Año</label>
                    <input id="p-anio" className={inputCls} inputMode="numeric" value={cfg.anio}
                      onChange={(e) => { setCfg({ ...cfg, anio: e.target.value }); setGuardado("idle"); }} />
                  </div>
                  <div>
                    <label className={labelCls} htmlFor="p-ciudad">Ciudad</label>
                    <input id="p-ciudad" className={inputCls} value={cfg.ciudad}
                      onChange={(e) => { setCfg({ ...cfg, ciudad: e.target.value }); setGuardado("idle"); }} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls} htmlFor="p-anos">Años de experiencia</label>
                    <input id="p-anos" className={inputCls} inputMode="numeric" value={cfg.anos}
                      onChange={(e) => { setCfg({ ...cfg, anos: e.target.value }); setGuardado("idle"); }} />
                  </div>
                  <div>
                    <label className={labelCls} htmlFor="p-wa">WhatsApp (cód. país)</label>
                    <input id="p-wa" className={inputCls} inputMode="tel" placeholder="Ej.: 5492615551234" value={cfg.whatsapp}
                      onChange={(e) => { setCfg({ ...cfg, whatsapp: e.target.value }); setGuardado("idle"); }} />
                  </div>
                </div>
                <div>
                  <label className={labelCls} htmlFor="p-historia">Tu historia (Quién soy)</label>
                  <textarea id="p-historia" rows={6} className={inputCls} value={cfg.historia}
                    onChange={(e) => { setCfg({ ...cfg, historia: e.target.value }); setGuardado("idle"); }} />
                  <p className="mt-1 text-xs text-[var(--muted)]">Enter para separar párrafos.</p>
                </div>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <button onClick={guardar} disabled={guardado === "guardando"}
                  className="inline-flex items-center gap-2 bg-[var(--coral)] px-5 py-3 font-display tracking-wider text-[#43150f] transition hover:bg-[var(--coral-dark)] hover:text-white disabled:opacity-60">
                  {guardado === "ok" ? <Check size={18} /> : null}
                  {guardado === "guardando" ? "GUARDANDO…" : guardado === "ok" ? "GUARDADO" : "GUARDAR"}
                </button>
                <button onClick={() => { setCfg(DEFAULTS); setGuardado("idle"); }}
                  className="border border-[var(--line)] bg-white px-5 py-3 font-display tracking-wider text-[var(--muted)] transition hover:text-[var(--ink)]">
                  RESTABLECER
                </button>
                <button onClick={() => { setPanel(false); repetir(); }}
                  className="inline-flex items-center gap-2 border border-[var(--line)] bg-white px-5 py-3 font-display tracking-wider transition hover:border-[var(--aqua-deep)]">
                  <RotateCcw size={16} /> VER APERTURA
                </button>
              </div>
              {guardado === "error" && (
                <p className="mt-3 text-sm font-medium text-[#7a2a22]">No se pudo guardar ahora; los cambios se ven en esta pantalla pero pueden no quedar para la próxima visita.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ===== LIGHTBOX ===== */}
      {lightbox && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-[#e6f5f5]/97 pt-[max(1rem,var(--safe-area-inset-top))] pb-6" role="dialog" aria-modal="true" aria-label={lightbox.titulo}>
          <div className="flex min-h-full flex-col items-center justify-center px-4">
            <img src={lightbox.img} alt={lightbox.titulo}
              className="max-h-[calc(100dvh-var(--safe-area-inset-top)-9rem)] w-auto max-w-full object-contain shadow-[0_24px_60px_rgba(46,127,134,.4)]" />
            <p className="font-display mt-4 text-2xl tracking-wide">{lightbox.titulo.toUpperCase()}</p>
            <p className="text-[var(--muted)]">{lightbox.detalle}</p>
            <button onClick={() => setLightbox(null)}
              className="mt-5 inline-flex items-center gap-2 border-2 border-[var(--aqua-deep)] bg-white/70 px-5 py-2.5 font-display tracking-wider transition hover:border-[var(--coral)] hover:text-[var(--coral-dark)]">
              <X size={17} /> CERRAR
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
