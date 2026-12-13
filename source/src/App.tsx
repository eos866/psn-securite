import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  ShieldCheck, Clock, Phone, Mail, MapPin, Menu, X, Building2, Store,
  HardHat, Warehouse, Home, Landmark, PartyPopper, Users, Footprints, KeyRound, Construction,
  ChevronDown, ArrowRight, Check, Zap, UserCheck, Handshake,
  MessageCircle, Briefcase, Map, Siren, ArrowUp, ArrowLeft, CalendarDays,
} from "lucide-react";
import logo from "@/assets/logo.png";
import { SITE, ZONES, whatsappLink } from "@/config/site";
import Legal, { type LegalKind } from "@/Legal";
import ZoneMap from "@/ZoneMap";

/* ------------------------------------------------------------------ données */

const SERVICES = [
  { id: "intervention", icon: Siren, title: "Intervention sur alarme", short: "Intervention", desc: "Un agent se rend sur votre site dès le déclenchement de l'alarme pour lever le doute et sécuriser les lieux.", pts: ["Levée de doute et mise en sécurité", "Rapport d'intervention détaillé"], for: "Entreprises, commerces, particuliers" },
  { id: "gardiennage", icon: ShieldCheck, title: "Gardiennage", short: "Gardiennage", desc: "Des agents qualifiés présents sur votre site pour prévenir intrusions, vols et dégradations.", pts: ["Poste fixe de jour ou de nuit", "Main courante et consignes sur mesure"], for: "Bureaux, entrepôts, résidences" },
  { id: "evenementiel", icon: PartyPopper, title: "Sécurité événementielle", short: "Événementiel", desc: "Encadrement de vos salons, soirées, manifestations sportives ou culturelles.", pts: ["Filtrage et palpation", "Gestion des flux du public"], for: "Organisateurs, associations, mairies" },
  { id: "rondes", icon: Footprints, title: "Rondes de surveillance", short: "Rondes", desc: "Passages réguliers ou aléatoires pour vérifier l'intégrité de vos locaux.", pts: ["Contrôle des accès et fermetures", "Compte rendu après chaque ronde"], for: "Sites fermés la nuit, zones d'activité" },
  { id: "acces", icon: KeyRound, title: "Contrôle d'accès", short: "Contrôle d'accès", desc: "Filtrage des entrées, accueil des visiteurs et gestion des badges selon vos procédures.", pts: ["Accueil et orientation", "Gestion des registres d'entrée"], for: "Sièges sociaux, ERP, sites sensibles" },
  { id: "chantier", icon: Construction, title: "Surveillance de chantier", short: "Chantier", desc: "Protection de vos matériaux, engins et installations contre le vol et le vandalisme.", pts: ["Surveillance nuit et week-end", "Adaptée aux phases du chantier"], for: "Entreprises du BTP, promoteurs" },
];
const SECTORS = [
  [Building2, "Bureaux et entreprises"], [Store, "Commerces"], [HardHat, "Chantiers BTP"], [Warehouse, "Entrepôts et logistique"],
  [Home, "Résidences et copropriétés"], [Landmark, "Collectivités"], [PartyPopper, "Événements"], [Users, "Établissements recevant du public"],
] as const;
const HOURS = ["Nuit", "Jour", "24 h/24", "Week-end", "Ponctuel"];
const FAQ = [
  ["Vos agents sont-ils habilités ?", "Oui. Tous nos agents sont titulaires d'une carte professionnelle délivrée par le CNAPS (Conseil national des activités privées de sécurité), condition obligatoire pour exercer une activité de sécurité privée en France."],
  ["Quel est votre délai d'intervention ?", "Nous répondons à toute demande de devis sous 24 h. Pour un besoin urgent, appelez-nous directement : nous étudions avec vous la mise en place d'un agent dans les meilleurs délais."],
  ["Comment est calculé le tarif ?", "Le tarif dépend du nombre d'agents, du volume horaire, des créneaux (nuit, week-end, jours fériés) et des spécificités du site. Après analyse de votre besoin, nous vous remettons une proposition détaillée et gratuite."],
  ["Dans quelle zone intervenez-vous ?", "Nous intervenons dans les Yvelines (siège au Vésinet), en Eure-et-Loir (Dreux, Champhol) et dans toute l'Île-de-France. Contactez-nous pour vérifier la faisabilité sur votre site."],
  ["Que contient le compte rendu ?", "Après chaque vacation, vous recevez un rapport précisant les horaires de présence, les rondes effectuées, les événements constatés et les actions menées par l'agent."],
];
const STEPS = ["Votre besoin", "Votre site", "Vos coordonnées"];
const NAV = [["Prestations", "prestations"], ["Méthode", "methode"], ["Zones", "zones"], ["FAQ", "faq"], ["Recrutement", "recrutement"]] as const;

type Form = { services: string[]; hours: string[]; city: string; start: string; message: string; name: string; company: string; phone: string; email: string; consent: boolean };
const empty: Form = { services: [], hours: [], city: "", start: "", message: "", name: "", company: "", phone: "", email: "", consent: false };

/* -------------------------------------------------------------- composants */

function Logo({ light = false, compact = false }: { light?: boolean; compact?: boolean }) {
  return (
    <a href="#top" className="flex min-w-0 items-center gap-3" aria-label={`${SITE.name}, retour en haut de page`}>
      <img src={logo} alt="Logo PSN Sécurité" width={64} height={64}
        className={`w-auto shrink-0 transition-all duration-300 ${light ? "h-20" : compact ? "h-11" : "h-14 lg:h-16"}`} />
      <span className="min-w-0 leading-tight">
        <span className={`block truncate font-display text-lg font-extrabold uppercase tracking-wide ${light ? "text-primary-foreground" : "text-navy-deep"}`}>PSN <span className={light ? "text-periwinkle" : "text-navy"}>Sécurité</span></span>
        <span className="mt-1 flex items-center gap-2 whitespace-nowrap text-xs">
          <span className="tricolore inline-block h-1.5 w-7 shrink-0 rounded-full ring-1 ring-black/15" aria-hidden />
          <span className={`italic ${light ? "text-mist" : "text-muted-foreground"}`}>{SITE.tagline}</span>
        </span>
      </span>
    </a>
  );
}

function Eyebrow({ children, light }: { children: ReactNode; light?: boolean }) {
  return <p className={`flex items-center gap-3 font-display text-sm font-bold uppercase tracking-widest ${light ? "text-periwinkle" : "text-signal"}`}>
    <span className="tricolore inline-block h-1 w-8 rounded-full ring-1 ring-black/10" aria-hidden />{children}
  </p>;
}

function SectionHead({ k, t, d, light, center = true }: { k: string; t: string; d?: string; light?: boolean; center?: boolean }) {
  return (
    <div className={`mb-12 max-w-2xl ${center ? "mx-auto text-center [&>p:first-child]:justify-center" : ""}`}>
      <Eyebrow light={light}>{k}</Eyebrow>
      <h2 className={`mt-3 text-3xl font-extrabold md:text-4xl ${light ? "text-primary-foreground" : "text-navy"}`}>{t}</h2>
      {d && <p className={`mt-4 text-lg ${light ? "text-mist" : "text-muted-foreground"}`}>{d}</p>}
    </div>
  );
}

/* --------------------------------------------------------------------- page */

export default function App() {
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("");
  const [legal, setLegal] = useState<LegalKind | null>(null);

  const [form, setForm] = useState<Form>(empty);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({});
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const [via, setVia] = useState<"api" | "mail">("api");
  const formTop = useRef<HTMLDivElement>(null);

  // En-tête compact et bouton « haut de page » au défilement
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Section active dans le menu
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("main section[id]"));
    if (!("IntersectionObserver" in window) || !els.length) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); });
    }, { rootMargin: "-45% 0px -50% 0px" });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // Mentions légales / confidentialité : ouvertes par lien (#mentions-legales, #confidentialite)
  useEffect(() => {
    const read = () => {
      const h = window.location.hash.slice(1);
      setLegal(h === "mentions-legales" || h === "confidentialite" ? h : null);
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  const closeLegal = useCallback(() => {
    setLegal(null);
    history.replaceState(null, "", window.location.pathname + window.location.search);
  }, []);

  /* ------------------------------------------------------------ formulaire */
  const toggle = (k: "services" | "hours", v: string) => {
    setForm((f) => ({ ...f, [k]: f[k].includes(v) ? f[k].filter((x) => x !== v) : [...f[k], v] }));
    if (k === "services" && errors.services) setErrors((e) => ({ ...e, services: undefined }));
  };
  const set = (k: keyof Form, v: string | boolean) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };
  const goForm = () => document.getElementById("devis")?.scrollIntoView({ behavior: "smooth" });
  const start = (id: string) => {
    setForm((f) => ({ ...f, services: f.services.includes(id) ? f.services : [...f.services, id] }));
    setSent(false);
    setStep(0);
    goForm();
  };

  const validateStep = (s: number, f: Form) => {
    const e: Partial<Record<keyof Form, string>> = {};
    if (s === 0 && !f.services.length) e.services = "Choisissez au moins une prestation.";
    if (s === 1 && f.message.length > 1000) e.message = "1000 caractères maximum.";
    if (s === 2) {
      if (!f.name.trim()) e.name = "Indiquez votre nom.";
      if (!/^(?:\+33\s?|0)[1-9](?:[\s.-]?\d{2}){4}$/.test(f.phone.trim())) e.phone = "Saisissez un numéro de téléphone valide (ex. 06 12 34 56 78).";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = "Saisissez une adresse e-mail valide.";
      if (!f.consent) e.consent = "Cochez la case pour que nous puissions traiter votre demande.";
    }
    return e;
  };
  const focusFirstError = (e: object) => {
    const k = Object.keys(e)[0];
    if (k) setTimeout(() => document.getElementById(`f-${k}`)?.focus(), 0);
  };
  const next = () => {
    const e = validateStep(step, form);
    setErrors(e);
    if (Object.keys(e).length) return focusFirstError(e);
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
    formTop.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const back = () => { setErrors({}); setStep((s) => Math.max(0, s - 1)); };

  const titles = form.services.map((id) => SERVICES.find((x) => x.id === id)?.title).filter(Boolean).join(", ");
  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    if (step < STEPS.length - 1) return next();
    const e = validateStep(2, form);
    setErrors(e);
    if (Object.keys(e).length) return focusFirstError(e);
    const body = [
      `Nom : ${form.name}`, `Société : ${form.company || "-"}`, `Téléphone : ${form.phone}`, `E-mail : ${form.email}`,
      `Prestations : ${titles}`, `Horaires : ${form.hours.join(", ") || "À préciser"}`, `Ville du site : ${form.city || "-"}`,
      `Début souhaité : ${form.start || "-"}`, "", form.message || "",
    ].join("\n");
    setSendError("");
    if (SITE.formEndpoint) {
      setSending(true);
      try {
        const r = await fetch(SITE.formEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ _subject: `Demande de devis – ${form.name}`, ...form, services: titles, hours: form.hours.join(", ") }),
        });
        if (!r.ok) throw new Error(String(r.status));
        setVia("api");
        setSent(true);
      } catch {
        setSendError(`L'envoi n'a pas abouti. Réessayez, ou appelez-nous au ${SITE.phone}.`);
      } finally {
        setSending(false);
      }
    } else {
      window.location.href = `mailto:${SITE.email}?subject=${encodeURIComponent(`Demande de devis – ${form.name}`)}&body=${encodeURIComponent(body)}`;
      setVia("mail");
      setSent(true);
    }
  };

  const input = "w-full rounded-lg border border-input bg-background px-4 py-3 text-foreground placeholder:text-muted-foreground/70 focus:border-navy focus:outline-none focus:ring-2 focus:ring-periwinkle/50";
  const chip = (on: boolean) => `inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition ${on ? "border-navy bg-navy text-primary-foreground" : "border-input bg-background text-navy hover:border-navy"}`;
  const err = (k: keyof Form) => errors[k] && <p id={`e-${k}`} className="mt-1.5 text-sm font-semibold text-destructive">{errors[k]}</p>;

  return (
    <div id="top" className="pb-20 lg:pb-0">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-background focus:p-3">Aller au contenu</a>

      {/* Bandeau supérieur */}
      <div className="bg-navy-deep text-sm text-mist">
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-x-6 gap-y-1 px-4 py-2 md:justify-between">
          <span className="flex items-center gap-2"><Clock className="h-4 w-4 text-periwinkle" aria-hidden />Agents disponibles 24 h/24, 7 j/7</span>
          <span className="hidden items-center gap-2 md:flex"><MapPin className="h-4 w-4 text-periwinkle" aria-hidden />{SITE.zone}</span>
          <a href="#recrutement" className="hidden font-semibold hover:text-primary-foreground lg:inline">Nous recrutons des agents →</a>
        </div>
      </div>

      {/* En-tête */}
      <header className={`sticky top-0 z-40 border-b bg-background/95 backdrop-blur transition-shadow ${scrolled ? "shadow-card" : ""}`}>
        <div className={`mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 transition-all ${scrolled ? "py-2" : "py-3"}`}>
          <Logo compact={scrolled} />
          <nav aria-label="Navigation principale" className="hidden lg:block">
            <ul className="flex gap-1 font-display text-sm font-semibold">
              {NAV.map(([l, id]) => (
                <li key={id}><a href={`#${id}`} aria-current={active === id ? "true" : undefined}
                  className={`rounded-full px-3.5 py-2 transition ${active === id ? "bg-mist-2 text-navy" : "text-navy/80 hover:text-navy"}`}>{l}</a></li>
              ))}
            </ul>
          </nav>
          <div className="hidden items-center gap-3 lg:flex">
            <a href={SITE.phoneHref} className="flex items-center gap-2 rounded-lg px-3 py-2 font-display font-bold text-navy hover:bg-mist-2" aria-label={`Appeler le ${SITE.phone}`}>
              <Phone className="h-5 w-5 text-signal" aria-hidden /><span className="hidden xl:inline">{SITE.phone}</span>
            </a>
            <a href="#devis" className="rounded-lg bg-navy px-5 py-3 font-display text-sm font-bold text-primary-foreground hover:bg-navy-deep">Devis gratuit</a>
          </div>
          <button className="rounded-lg p-2 text-navy lg:hidden" aria-expanded={menu} aria-controls="mnav" aria-label={menu ? "Fermer le menu" : "Ouvrir le menu"} onClick={() => setMenu(!menu)}>
            {menu ? <X /> : <Menu />}
          </button>
        </div>
        {menu && (
          <nav id="mnav" aria-label="Navigation mobile" className="border-t bg-background px-4 pb-4 lg:hidden">
            <ul className="flex flex-col font-display font-semibold text-navy">
              {NAV.map(([l, id]) => <li key={id}><a href={`#${id}`} onClick={() => setMenu(false)} className="block border-b py-3">{l}</a></li>)}
            </ul>
            <a href="#devis" onClick={() => setMenu(false)} className="mt-4 block rounded-lg bg-navy py-3 text-center font-display font-bold text-primary-foreground">Devis gratuit</a>
          </nav>
        )}
      </header>

      <main id="main">
        {/* Hero : promesse + point d'entrée unique vers le devis */}
        <section className="relative isolate overflow-hidden bg-navy-deep text-primary-foreground">
          <div className="hero-grid absolute inset-0 -z-10" aria-hidden />
          <div className="absolute -right-40 -top-40 -z-10 h-[640px] w-[640px] rounded-full bg-flag-blue/40 blur-3xl" aria-hidden />
          <div className="absolute -bottom-56 left-1/4 -z-10 h-[420px] w-[420px] rounded-full bg-periwinkle/10 blur-3xl" aria-hidden />
          <img src={logo} alt="" aria-hidden className="pointer-events-none absolute -left-24 top-1/2 -z-10 hidden w-[520px] -translate-y-1/2 opacity-[0.05] grayscale lg:block" />
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 pb-16 pt-14 md:pb-20 md:pt-20 lg:grid-cols-[1.15fr_1fr] xl:gap-16 xl:pt-24">
            <div className="fade-up">
              <p className="inline-flex items-center gap-3 font-display text-sm font-bold uppercase tracking-[0.2em] text-periwinkle">
                <span className="tricolore inline-block h-1 w-10 rounded-full" aria-hidden />Sécurité privée depuis {SITE.founded}
              </p>
              <h1 className="mt-6 text-[2.6rem] font-extrabold leading-[1.02] tracking-tight md:text-6xl xl:text-7xl">
                Votre sécurité,<br /><span className="relative inline-block text-periwinkle">notre métier<span className="absolute -bottom-2 left-0 h-1.5 w-full rounded-full bg-periwinkle/40" aria-hidden /></span>
              </h1>
              <p className="mt-8 max-w-xl text-lg leading-relaxed text-mist md:text-xl">
                Intervention sur alarme, gardiennage et sécurité événementielle dans les Yvelines, l'Eure-et-Loir et en Île-de-France. Des agents qualifiés, mobilisables de jour comme de nuit.
              </p>
              <div className="mt-10 flex flex-col gap-3 sm:flex-row">
                <a href="#devis" className="group inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full bg-periwinkle px-7 py-4 font-display font-bold text-navy-deep shadow-[0_12px_30px_-10px_rgba(227,163,59,0.7)] transition hover:brightness-105">Demander un devis gratuit <ArrowRight className="h-5 w-5 transition group-hover:translate-x-1" aria-hidden /></a>
                <a href={SITE.phoneHref} className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full border border-primary-foreground/25 bg-primary-foreground/5 px-7 py-4 font-display font-bold backdrop-blur hover:bg-primary-foreground/10"><Phone className="h-5 w-5 text-periwinkle" aria-hidden />{SITE.phone}</a>
              </div>
              <ul className="mt-10 flex flex-wrap gap-x-7 gap-y-3 text-sm font-semibold text-mist">
                {["Agents carte pro CNAPS", "Devis gratuit sous 24 h", "Disponibles 24 h/24, 7 j/7"].map((t) => (
                  <li key={t} className="flex items-center gap-2"><span className="grid h-5 w-5 place-items-center rounded-full bg-periwinkle/15"><Check className="h-3.5 w-3.5 text-periwinkle" aria-hidden /></span>{t}</li>
                ))}
              </ul>
            </div>

            {/* Choix rapide de la prestation */}
            <div className="fade-up rounded-3xl border border-primary-foreground/10 bg-primary-foreground/[0.06] p-5 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.6)] backdrop-blur-md md:p-7">
              <p className="font-display text-xs font-bold uppercase tracking-[0.2em] text-periwinkle">Devis en 2 minutes</p>
              <h2 className="mt-2 text-2xl font-extrabold">De quoi avez-vous besoin ?</h2>
              <ul className="mt-5 grid grid-cols-2 gap-3">
                {SERVICES.map((s) => (
                  <li key={s.id}>
                    <button onClick={() => start(s.id)} className="group flex h-full w-full flex-col items-start gap-3 rounded-2xl border border-primary-foreground/10 bg-navy-deep/40 p-4 text-left transition hover:-translate-y-0.5 hover:border-periwinkle/60 hover:bg-navy/60">
                      <span className="grid h-10 w-10 place-items-center rounded-xl bg-periwinkle/15 text-periwinkle transition group-hover:bg-periwinkle group-hover:text-navy-deep"><s.icon className="h-5 w-5" aria-hidden /></span>
                      <span className="font-display text-sm font-bold leading-tight">{s.short}</span>
                    </button>
                  </li>
                ))}
              </ul>
              <a href={SITE.phoneHref} className="mt-4 flex items-center justify-center gap-2 rounded-2xl bg-signal/90 py-3 text-sm font-semibold text-primary-foreground hover:bg-signal">
                <Siren className="h-4 w-4" aria-hidden />Urgence : appelez le <span className="font-display font-bold">{SITE.phone}</span>
              </a>
            </div>
          </div>

          {/* Chiffres clés (données réelles) */}
          <div className="border-t border-primary-foreground/10 bg-navy-deep/60">
            <dl className="mx-auto grid max-w-7xl grid-cols-2 px-4 lg:grid-cols-4">
              {[[SITE.founded, "Année de création", "Société de sécurité privée"], ["3", "Implantations", "Le Vésinet · Dreux · Champhol"], ["24/7", "Disponibilité", "Nuits, week-ends, jours fériés"], ["24 h", "Délai de réponse", "Pour tout devis, gratuit"]].map(([n, t, d], i) => (
                <div key={t} className={`px-4 py-8 ${i % 2 ? "border-l" : ""} ${i > 1 ? "border-t lg:border-t-0" : ""} ${i === 2 ? "lg:border-l" : ""} border-primary-foreground/10`}>
                  <dd className="font-display text-4xl font-extrabold text-periwinkle md:text-5xl">{n}</dd>
                  <dt className="mt-2 font-display text-sm font-bold uppercase tracking-wider">{t}</dt>
                  <dd className="mt-1 text-sm text-mist">{d}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="tricolore h-1" aria-hidden />
        </section>

        {/* Prestations : grille éditoriale */}
        <section id="prestations" className="scroll-mt-24 bg-background">
          <div className="mx-auto max-w-7xl px-4 py-20 md:py-28">
            <div className="mb-12 grid gap-6 lg:grid-cols-2 lg:items-end">
              <div>
                <Eyebrow>Nos expertises</Eyebrow>
                <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-navy md:text-5xl">Une réponse adaptée à chaque risque</h2>
              </div>
              <p className="text-lg text-muted-foreground lg:pb-2">Ponctuel ou permanent, nous mettons en place le dispositif adapté à votre site, à vos horaires et à votre niveau de risque.</p>
            </div>
            <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {SERVICES.map((s, i) => {
                const featured = i === 0;
                return (
                  <li key={s.id} className={featured ? "md:col-span-2" : ""}>
                    <button onClick={() => start(s.id)} className={`group relative flex h-full w-full flex-col overflow-hidden rounded-3xl p-7 text-left transition hover:-translate-y-1 md:p-8 ${featured ? "bg-navy text-primary-foreground hover:shadow-card" : "border bg-card hover:border-navy/20 hover:shadow-card"}`}>
                      <span className={`absolute right-6 top-4 font-display text-6xl font-extrabold ${featured ? "text-primary-foreground/10" : "text-navy/[0.06]"}`} aria-hidden>{String(i + 1).padStart(2, "0")}</span>
                      <span className={`absolute inset-x-0 top-0 h-1 origin-left scale-x-0 transition-transform duration-300 group-hover:scale-x-100 ${featured ? "bg-periwinkle" : "tricolore"}`} aria-hidden />
                      <span className={`grid h-14 w-14 place-items-center rounded-2xl ${featured ? "bg-periwinkle text-navy-deep" : "bg-mist-2 text-navy group-hover:bg-navy group-hover:text-primary-foreground"} transition`}><s.icon className="h-7 w-7" aria-hidden /></span>
                      {featured && <span className="mt-6 inline-flex w-fit items-center gap-2 rounded-full bg-signal px-3 py-1 text-xs font-bold uppercase tracking-wider">Intervention rapide</span>}
                      <h3 className={`mt-5 font-extrabold ${featured ? "text-3xl" : "text-xl text-navy"}`}>{s.title}</h3>
                      <p className={`mt-3 ${featured ? "text-lg text-mist" : "text-muted-foreground"}`}>{s.desc}</p>
                      <ul className="mt-5 space-y-2 text-sm">
                        {s.pts.map((p) => <li key={p} className="flex gap-2"><Check className={`mt-0.5 h-4 w-4 shrink-0 ${featured ? "text-periwinkle" : "text-signal"}`} aria-hidden />{p}</li>)}
                      </ul>
                      <p className={`mt-5 text-xs font-semibold uppercase tracking-wide ${featured ? "text-mist" : "text-muted-foreground"}`}>Idéal pour : <span className={`normal-case tracking-normal ${featured ? "text-primary-foreground" : "text-navy"}`}>{s.for}</span></p>
                      <span className={`mt-auto inline-flex items-center gap-2 pt-7 font-display text-sm font-bold ${featured ? "text-periwinkle" : "text-navy group-hover:text-signal"}`}>
                        Demander un devis <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden />
                      </span>
                    </button>
                  </li>
                );
              })}
              <li className="lg:col-span-2">
                <div className="relative flex h-full flex-col justify-between gap-6 overflow-hidden rounded-3xl bg-mist-2 p-7 md:p-8">
                  <span className="tricolore absolute inset-x-0 top-0 h-1" aria-hidden />
                  <div>
                    <h3 className="text-2xl font-extrabold text-navy">Un besoin spécifique ?</h3>
                    <p className="mt-3 max-w-lg text-muted-foreground">Site sensible, événement exceptionnel, mission de courte durée : nous construisons un dispositif sur mesure après analyse de votre site.</p>
                  </div>
                  <div className="flex flex-col gap-3 lg:flex-row">
                    <a href="#devis" className="inline-flex whitespace-nowrap items-center justify-center gap-2 rounded-full bg-navy px-6 py-3 font-display font-bold text-primary-foreground hover:bg-navy-deep">Décrire mon besoin <ArrowRight className="h-4 w-4" aria-hidden /></a>
                    <a href={SITE.phoneHref} className="inline-flex items-center justify-center gap-2 rounded-full border border-navy/20 whitespace-nowrap px-6 py-3 font-display font-bold text-navy hover:bg-background"><Phone className="h-4 w-4" aria-hidden />Parler à un responsable</a>
                  </div>
                </div>
              </li>
            </ul>
          </div>
        </section>

        {/* Méthode : section sombre, frise dorée + engagements */}
        <section id="methode" className="scroll-mt-24 relative overflow-hidden bg-navy text-primary-foreground">
          <div className="absolute -left-32 bottom-0 h-96 w-96 rounded-full bg-flag-blue/40 blur-3xl" aria-hidden />
          <div className="relative mx-auto max-w-7xl px-4 py-20 md:py-28">
            <SectionHead light k="Notre méthode" t="De votre demande à la prise de poste" d="Une démarche claire, avec un interlocuteur unique du premier appel au compte rendu." />
            <ol className="relative grid gap-10 md:grid-cols-4 md:gap-6">
              <div className="absolute left-[12.5%] right-[12.5%] top-7 hidden h-px bg-gradient-to-r from-periwinkle/0 via-periwinkle to-periwinkle/0 md:block" aria-hidden />
              {[["Analyse du site", "Échange sur vos besoins et visite si nécessaire pour évaluer les risques."],
                ["Proposition sur mesure", "Un devis détaillé sous 24 h : nombre d'agents, horaires, consignes."],
                ["Mise en place", "Affectation des agents et transmission des consignes de poste."],
                ["Suivi et reporting", "Comptes rendus après chaque vacation et points réguliers."]].map(([t, d], i) => (
                <li key={t} className="relative flex gap-5 md:flex-col md:items-center md:text-center">
                  <span className="relative grid h-14 w-14 shrink-0 place-items-center rounded-full border border-periwinkle/60 bg-navy-deep font-display text-lg font-extrabold text-periwinkle">{String(i + 1).padStart(2, "0")}</span>
                  <span><span className="block font-display text-lg font-bold">{t}</span><span className="mt-1 block text-mist">{d}</span></span>
                </li>
              ))}
            </ol>

            <ul className="mt-16 grid gap-px overflow-hidden rounded-3xl border border-primary-foreground/10 bg-primary-foreground/10 sm:grid-cols-2 lg:grid-cols-4">
              {[[UserCheck, "Agents qualifiés et déclarés", "Titulaires de la carte professionnelle CNAPS, formés et employés dans le respect de la réglementation."],
                [Zap, "Réactivité", "Réponse sous 24 h et mise en place rapide du dispositif, même en urgence."],
                [Handshake, "Interlocuteur unique", "Un responsable dédié suit votre dossier, de l'analyse jusqu'au reporting."],
                [MapPin, "Proximité", `Implantés au Vésinet depuis ${SITE.founded}, avec des établissements à Dreux et à Champhol.`]].map(([I, t, d]) => {
                const Icon = I as typeof Zap;
                return (
                  <li key={t as string} className="bg-navy p-7">
                    <Icon className="h-7 w-7 text-periwinkle" aria-hidden />
                    <h3 className="mt-4 text-lg font-bold">{t as string}</h3>
                    <p className="mt-1 text-sm text-mist">{d as string}</p>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* Urgence */}
        <section className="relative overflow-hidden bg-periwinkle">
          <div className="diag-br absolute inset-y-0 right-0 w-2/3 bg-navy" aria-hidden />
          <div className="relative mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-12 md:flex-row md:items-center">
            <div>
              <h2 className="text-2xl font-extrabold text-navy-deep md:text-3xl">Besoin d'un agent rapidement ?</h2>
              <p className="mt-1 font-semibold text-navy-deep">Appelez-nous, nous étudions votre demande sans attendre.</p>
            </div>
            <a href={SITE.phoneHref} className="inline-flex items-center gap-3 whitespace-nowrap rounded-lg bg-background px-6 py-4 font-display text-lg font-bold text-navy hover:bg-mist-2"><Phone className="h-5 w-5" aria-hidden />{SITE.phone}</a>
          </div>
        </section>

        {/* Secteurs */}
        <section id="secteurs" className="scroll-mt-24 bg-mist py-20 md:py-24">
          <div className="mx-auto max-w-7xl px-4">
            <SectionHead k="Secteurs" t="Nous protégeons tous types de sites" />
            <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {SECTORS.map(([Icon, t]) => (
                <li key={t} className="flex items-center gap-4 rounded-2xl bg-card p-5">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-mist-2 text-navy"><Icon className="h-6 w-6" aria-hidden /></span>
                  <span className="font-display text-sm font-bold text-navy md:text-base">{t}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Zones : carte des implantations */}
        {ZONES.length > 0 && <section id="zones" className="scroll-mt-24 relative overflow-hidden bg-navy-deep py-20 text-primary-foreground md:py-28">
          <div className="relative mx-auto grid max-w-7xl gap-12 px-4 lg:grid-cols-[1fr_1.25fr] lg:items-center">
            <div>
              <Eyebrow light>Zones d'intervention</Eyebrow>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight md:text-5xl">À l'ouest de Paris, au plus près de vos sites</h2>
              <p className="mt-5 text-lg text-mist">Trois implantations pour intervenir vite dans les Yvelines, l'Eure-et-Loir et toute l'Île-de-France.</p>
              <ul className="mt-8 space-y-3">
                {SITE.agencies.map((a) => (
                  <li key={a} className="flex items-center gap-3 rounded-2xl border border-primary-foreground/10 bg-primary-foreground/5 px-4 py-3"><span className="grid h-9 w-9 place-items-center rounded-full bg-periwinkle text-navy-deep"><MapPin className="h-4 w-4" aria-hidden /></span><span className="font-display font-bold">{a}</span></li>
                ))}
              </ul>
              <p className="mt-8 text-sm text-mist">Communes desservies régulièrement :</p>
              <ul className="mt-3 flex flex-wrap gap-2" aria-label="Communes desservies">
                {ZONES.map((z) => <li key={z} className="rounded-full border border-primary-foreground/15 px-3 py-1.5 text-sm">{z}</li>)}
                <li className="rounded-full bg-periwinkle px-3 py-1.5 text-sm font-bold text-navy-deep">et toute l'Île-de-France sur demande</li>
              </ul>
              {SITE.mapsUrl && <a href={SITE.mapsUrl} target="_blank" rel="noopener noreferrer" className="mt-8 inline-flex items-center gap-2 font-display font-bold text-periwinkle hover:text-primary-foreground"><Map className="h-5 w-5" aria-hidden />Voir le siège sur Google Maps</a>}
            </div>
            <ZoneMap />
          </div>
        </section>}

        {/* Devis en 3 étapes */}
        <section id="devis" className="scroll-mt-24 bg-mist-2 py-20 md:py-28">
          <div className="mx-auto max-w-7xl px-4">
            <SectionHead k="Devis gratuit" t="Votre devis en 3 étapes" d="Moins de 2 minutes. Réponse sous 24 h, sans engagement." />
            <div className="grid gap-8 lg:grid-cols-[1.7fr_1fr]">
              <div ref={formTop} className="scroll-mt-28 rounded-2xl bg-card p-6 shadow-card md:p-10">
                {sent ? (
                  <div role="status" className="py-10 text-center">
                    <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-navy text-primary-foreground"><Check className="h-8 w-8" aria-hidden /></span>
                    <h3 className="mt-6 text-2xl font-extrabold text-navy">{via === "api" ? "Merci, votre demande a bien été envoyée" : "Votre demande est prête"}</h3>
                    <p className="mx-auto mt-3 max-w-md text-muted-foreground">{via === "api"
                      ? `Nous revenons vers vous sous 24 h. Pour une urgence, appelez le ${SITE.phone}.`
                      : `Votre messagerie s'est ouverte avec la demande pré-remplie : il ne reste qu'à l'envoyer. Elle ne s'est pas ouverte ? Écrivez-nous à ${SITE.email} ou appelez le ${SITE.phone}.`}</p>
                    <div className="mt-6 flex flex-col items-center gap-3">
                      {SITE.whatsapp && <a href={whatsappLink(`Bonjour, je souhaite un devis de sécurité (${form.name || "demande depuis le site"}).`)} className="inline-flex items-center gap-2 rounded-lg border-2 border-navy px-5 py-3 font-display font-bold text-navy hover:bg-mist-2"><MessageCircle className="h-5 w-5" aria-hidden />Continuer sur WhatsApp</a>}
                      <button onClick={() => { setSent(false); setForm(empty); setStep(0); }} className="font-display font-bold text-navy underline">Nouvelle demande</button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={submit} noValidate>
                    {/* Progression */}
                    <ol className="mb-8 grid grid-cols-3 gap-2" aria-label="Étapes du devis">
                      {STEPS.map((s, i) => (
                        <li key={s} aria-current={i === step ? "step" : undefined}>
                          <span className={`block h-1.5 rounded-full ${i <= step ? "bg-navy" : "bg-mist"}`} />
                          <span className={`mt-2 block text-xs font-bold uppercase tracking-wide md:text-sm ${i === step ? "text-navy" : "text-muted-foreground"}`}>
                            <span className="mr-1">{i < step ? "✓" : `${i + 1}.`}</span>{s}
                          </span>
                        </li>
                      ))}
                    </ol>

                    {step === 0 && (
                      <div className="space-y-7">
                        <fieldset>
                          <legend className="font-display text-lg font-bold text-navy">Quelles prestations vous intéressent ?</legend>
                          <p className="text-sm text-muted-foreground">Plusieurs choix possibles.</p>
                          <div id="f-services" tabIndex={-1} className="mt-4 grid gap-3 sm:grid-cols-2" aria-describedby={errors.services ? "e-services" : undefined}>
                            {SERVICES.map((s) => {
                              const on = form.services.includes(s.id);
                              return (
                                <button type="button" key={s.id} aria-pressed={on} onClick={() => toggle("services", s.id)}
                                  className={`flex items-center gap-3 rounded-xl border-2 p-3 text-left transition ${on ? "border-navy bg-mist-2" : "border-input hover:border-navy/40"}`}>
                                  <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg ${on ? "bg-navy text-primary-foreground" : "bg-mist-2 text-navy"}`}>{on ? <Check className="h-5 w-5" aria-hidden /> : <s.icon className="h-5 w-5" aria-hidden />}</span>
                                  <span className="font-display text-sm font-bold text-navy">{s.title}</span>
                                </button>
                              );
                            })}
                          </div>
                          {err("services")}
                        </fieldset>
                        <fieldset>
                          <legend className="font-display text-lg font-bold text-navy">Sur quels horaires ?</legend>
                          <div className="mt-3 flex flex-wrap gap-2">
                            {HOURS.map((h) => <button type="button" key={h} aria-pressed={form.hours.includes(h)} onClick={() => toggle("hours", h)} className={chip(form.hours.includes(h))}>{form.hours.includes(h) && <Check className="h-4 w-4" aria-hidden />}{h}</button>)}
                          </div>
                        </fieldset>
                      </div>
                    )}

                    {step === 1 && (
                      <div className="space-y-5">
                        <p className="font-display text-lg font-bold text-navy">Parlez-nous de votre site</p>
                        <div className="grid gap-5 md:grid-cols-2">
                          <div>
                            <label htmlFor="f-city" className="block text-sm font-semibold text-navy">Ville du site</label>
                            <input id="f-city" autoComplete="address-level2" maxLength={100} className={`${input} mt-2`} placeholder="Ex. Le Vésinet" value={form.city} onChange={(e) => set("city", e.target.value)} />
                          </div>
                          <div>
                            <label htmlFor="f-start" className="block text-sm font-semibold text-navy">Début souhaité</label>
                            <div className="relative mt-2">
                              <CalendarDays className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" aria-hidden />
                              <input id="f-start" type="date" className={`${input} pl-11`} value={form.start} onChange={(e) => set("start", e.target.value)} />
                            </div>
                          </div>
                        </div>
                        <div>
                          <label htmlFor="f-message" className="block text-sm font-semibold text-navy">Votre besoin en quelques mots <span className="font-normal text-muted-foreground">(facultatif)</span></label>
                          <textarea id="f-message" rows={5} maxLength={1000} className={`${input} mt-2`} placeholder="Type de site, surface, nombre d'agents, dates, contraintes particulières…" value={form.message} onChange={(e) => set("message", e.target.value)} aria-invalid={!!errors.message} aria-describedby={errors.message ? "e-message" : undefined} />
                          <p className="mt-1 text-right text-xs text-muted-foreground">{form.message.length}/1000</p>
                          {err("message")}
                        </div>
                      </div>
                    )}

                    {step === 2 && (
                      <div className="space-y-5">
                        <p className="font-display text-lg font-bold text-navy">Comment vous recontacter ?</p>
                        <div className="rounded-xl bg-mist-2 p-4 text-sm text-navy">
                          <span className="font-semibold">Votre demande :</span> {titles}{form.hours.length ? ` · ${form.hours.join(", ")}` : ""}{form.city ? ` · ${form.city}` : ""}
                          <button type="button" onClick={() => setStep(0)} className="ml-2 font-semibold underline">Modifier</button>
                        </div>
                        <div className="grid gap-5 md:grid-cols-2">
                          {([["name", "Nom et prénom", true, "text", "name", "Marie Dupont"], ["company", "Société", false, "text", "organization", "Facultatif"], ["phone", "Téléphone", true, "tel", "tel", "06 12 34 56 78"], ["email", "E-mail", true, "email", "email", "vous@exemple.fr"]] as const).map(([k, l, req, type, ac, ph]) => (
                            <div key={k}>
                              <label htmlFor={`f-${k}`} className="block text-sm font-semibold text-navy">{l}{req && <span className="text-destructive" aria-hidden> *</span>}</label>
                              <input id={`f-${k}`} type={type} autoComplete={ac} inputMode={k === "phone" ? "tel" : undefined} maxLength={k === "email" ? 255 : 100} required={req} placeholder={ph}
                                aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `e-${k}` : undefined}
                                className={`${input} mt-2 ${errors[k] ? "border-destructive" : ""}`} value={form[k]} onChange={(e) => set(k, e.target.value)} />
                              {err(k)}
                            </div>
                          ))}
                        </div>
                        <div>
                          <label className="flex items-start gap-3 text-sm text-foreground">
                            <input id="f-consent" type="checkbox" className="mt-1 h-4 w-4 shrink-0 accent-[#0B2A57]" checked={form.consent} aria-invalid={!!errors.consent} aria-describedby={errors.consent ? "e-consent" : undefined}
                              onChange={(e) => set("consent", e.target.checked)} />
                            <span>J'accepte que mes données soient utilisées pour traiter ma demande, conformément à la <a href="#confidentialite" className="font-semibold text-navy underline">politique de confidentialité</a>.<span className="text-destructive" aria-hidden> *</span></span>
                          </label>
                          {err("consent")}
                        </div>
                        {sendError && <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm font-semibold text-destructive">{sendError}</p>}
                      </div>
                    )}

                    {/* Navigation entre étapes */}
                    <div className="mt-8 flex flex-col-reverse gap-3 border-t pt-6 sm:flex-row sm:items-center sm:justify-between">
                      {step > 0
                        ? <button type="button" onClick={back} className="inline-flex items-center justify-center gap-2 rounded-lg px-4 py-3 font-display font-bold text-navy hover:bg-mist-2"><ArrowLeft className="h-5 w-5" aria-hidden />Retour</button>
                        : <span className="text-sm text-muted-foreground">Étape 1 sur 3</span>}
                      <button type="submit" disabled={sending} className="inline-flex items-center justify-center gap-2 rounded-lg bg-navy px-8 py-4 font-display font-bold text-primary-foreground hover:bg-navy-deep disabled:opacity-60">
                        {step < STEPS.length - 1 ? "Continuer" : sending ? "Envoi en cours…" : "Envoyer ma demande"} <ArrowRight className="h-5 w-5" aria-hidden />
                      </button>
                    </div>
                  </form>
                )}
              </div>

              <aside className="space-y-4" aria-label="Nous contacter directement">
                <div className="rounded-2xl bg-navy p-6 text-primary-foreground">
                  <p className="font-display text-lg font-bold">Vous préférez nous parler ?</p>
                  <p className="mt-1 text-sm text-mist">Agents disponibles 24 h/24, 7 j/7. Pour une urgence, privilégiez l'appel.</p>
                  <a href={SITE.phoneHref} className="mt-4 flex items-center justify-center gap-2 rounded-lg bg-periwinkle py-3 font-display font-bold text-navy-deep"><Phone className="h-5 w-5" aria-hidden />{SITE.phone}</a>
                  {SITE.whatsapp && <a href={whatsappLink("Bonjour, je souhaite un devis de sécurité.")} className="mt-3 flex items-center justify-center gap-2 rounded-lg border-2 border-primary-foreground/30 py-3 font-display font-bold"><MessageCircle className="h-5 w-5" aria-hidden />WhatsApp</a>}
                </div>
                <ul className="space-y-3">
                  {[[Mail, "E-mail", SITE.email, `mailto:${SITE.email}`], [MapPin, "Siège", `${SITE.address}, ${SITE.city}`, SITE.mapsUrl]].map(([I, t, v, h]) => {
                    const Icon = I as typeof Phone;
                    const inner = <><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-mist-2 text-navy"><Icon className="h-5 w-5" aria-hidden /></span><span className="min-w-0"><span className="block text-sm text-muted-foreground">{t as string}</span><span className="block break-words font-display font-bold text-navy">{v as string}</span></span></>;
                    return <li key={t as string}>{h ? <a href={h as string} className="flex items-center gap-4 rounded-2xl bg-card p-4 hover:shadow-card">{inner}</a> : <div className="flex items-center gap-4 rounded-2xl bg-card p-4">{inner}</div>}</li>;
                  })}
                </ul>
                <p className="px-1 text-xs text-muted-foreground">Autorisation d'exercice CNAPS n° {SITE.cnaps}</p>
              </aside>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="scroll-mt-24 mx-auto max-w-3xl px-4 py-20 md:py-28">
          <SectionHead k="FAQ" t="Questions fréquentes" />
          <div className="space-y-3">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group rounded-xl border bg-card p-5 open:shadow-card">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display font-bold text-navy [&::-webkit-details-marker]:hidden">
                  {q}<ChevronDown className="h-5 w-5 shrink-0 transition group-open:rotate-180" aria-hidden />
                </summary>
                <p className="mt-3 text-muted-foreground">{a}</p>
              </details>
            ))}
          </div>
          <p className="mt-8 text-center text-muted-foreground">Une autre question ? <a href={SITE.phoneHref} className="font-display font-bold text-navy underline">Appelez-nous</a> ou <a href="#devis" className="font-display font-bold text-navy underline">écrivez-nous</a>.</p>
        </section>

        {/* Recrutement (public secondaire, en fin de page) */}
        <section id="recrutement" className="scroll-mt-24 bg-mist py-20 md:py-24">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 lg:grid-cols-[1.2fr_1fr] lg:items-center">
            <div>
              <Eyebrow>Recrutement</Eyebrow>
              <h2 className="mt-3 text-3xl font-extrabold text-navy md:text-4xl">Rejoignez nos équipes</h2>
              <p className="mt-4 text-lg text-muted-foreground">Nous recherchons régulièrement des agents sérieux et disponibles pour nos missions dans les Yvelines et en Eure-et-Loir.</p>
              <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                {["Agents de prévention et de sécurité (APS)", "Agents de sécurité événementielle", "Rondiers et agents de surveillance", "Agents de contrôle d’accès et d’accueil"].map((t) => (
                  <li key={t} className="flex gap-2"><Check className="mt-0.5 h-5 w-5 shrink-0 text-signal" aria-hidden /><span className="font-semibold text-navy">{t}</span></li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl bg-card p-6 shadow-card md:p-8">
              <Briefcase className="h-8 w-8 text-navy" aria-hidden />
              <h3 className="mt-4 text-xl font-bold text-navy">Pour postuler</h3>
              <p className="mt-2 text-muted-foreground">Carte professionnelle CNAPS en cours de validité obligatoire. Envoyez votre CV et une copie de votre carte.</p>
              <div className="mt-6 flex flex-col gap-3">
                <a href={`mailto:${SITE.email}?subject=${encodeURIComponent("Candidature – agent de sécurité")}`} className="inline-flex items-center justify-center gap-2 rounded-lg bg-navy px-6 py-3 font-display font-bold text-primary-foreground hover:bg-navy-deep"><Mail className="h-5 w-5" aria-hidden />Envoyer ma candidature</a>
                {SITE.whatsapp && <a href={whatsappLink("Bonjour, je souhaite postuler comme agent de sécurité.")} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 rounded-lg border-2 border-navy px-6 py-3 font-display font-bold text-navy hover:bg-mist-2"><MessageCircle className="h-5 w-5" aria-hidden />Postuler par WhatsApp</a>}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Pied de page */}
      <footer className="relative overflow-hidden bg-navy-deep text-mist">
        <div className="tricolore h-1.5" aria-hidden />
        <div className="diag-br absolute bottom-0 right-0 h-48 w-48 bg-flag-blue/40" aria-hidden />
        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-16 md:grid-cols-3">
          <div>
            <Logo light />
            <p className="mt-4 max-w-xs text-sm">Société de sécurité privée depuis {SITE.founded} : intervention, gardiennage et sécurité événementielle dans les Yvelines et en Eure-et-Loir.</p>
          </div>
          <nav aria-label="Liens du pied de page">
            <h2 className="font-display font-bold text-primary-foreground">Navigation</h2>
            <ul className="mt-4 space-y-2 text-sm">
              {[...NAV.map(([l, id]) => [l, `#${id}`]), ["Devis gratuit", "#devis"], ["Mentions légales", "#mentions-legales"], ["Politique de confidentialité", "#confidentialite"]].map(([l, h]) => <li key={h}><a href={h} className="hover:text-primary-foreground">{l}</a></li>)}
            </ul>
          </nav>
          <div>
            <h2 className="font-display font-bold text-primary-foreground">Contact</h2>
            <ul className="mt-4 space-y-2 text-sm">
              <li><a href={SITE.phoneHref} className="hover:text-primary-foreground">{SITE.phone}</a></li>
              {SITE.whatsapp && <li><a href={whatsappLink("Bonjour, je souhaite un devis de sécurité.")} target="_blank" rel="noopener noreferrer" className="hover:text-primary-foreground">WhatsApp</a></li>}
              <li><a href={`mailto:${SITE.email}`} className="hover:text-primary-foreground">{SITE.email}</a></li>
              <li>{SITE.address}<br />{SITE.city}</li>
              <li className="pt-2 text-xs">Établissements : Dreux · Champhol</li>
            </ul>
          </div>
        </div>
        <div className="relative border-t border-primary-foreground/10">
          <div className="mx-auto max-w-7xl space-y-2 px-4 py-6 text-xs leading-relaxed">
            <p>{SITE.legalName} · {SITE.legalForm} au capital de {SITE.capital} · {SITE.rcs} · SIRET {SITE.siret} · TVA {SITE.tva} · NAF 80.10Z</p>
            <p>Autorisation d'exercice CNAPS n° {SITE.cnaps}</p>
            <p>« L'autorisation d'exercice délivrée par le CNAPS ne confère aucune prérogative de puissance publique à l'entreprise ou aux personnes qui en bénéficient. » (article L.612-14 du Code de la sécurité intérieure)</p>
            <p>© {new Date().getFullYear()} {SITE.fullName}</p>
          </div>
        </div>
      </footer>

      {/* Retour en haut */}
      <a href="#top" aria-label="Revenir en haut de la page"
        className={`fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom))] left-4 z-40 grid h-11 w-11 place-items-center rounded-full bg-navy text-primary-foreground shadow-card transition lg:bottom-6 lg:left-auto lg:right-6 ${scrolled ? "opacity-100" : "pointer-events-none opacity-0"}`}>
        <ArrowUp className="h-5 w-5" aria-hidden />
      </a>

      {/* WhatsApp */}
      {SITE.whatsapp && <a href={whatsappLink("Bonjour, je souhaite un devis de sécurité.")} target="_blank" rel="noopener noreferrer"
        className="fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom))] right-4 z-40 flex items-center gap-2 rounded-full bg-[#1FAF54] px-4 py-3 font-display font-bold text-white shadow-card transition hover:bg-[#178F44] lg:bottom-20 lg:right-6"
        aria-label="Nous écrire sur WhatsApp">
        <MessageCircle className="h-6 w-6" aria-hidden /><span className="hidden sm:inline">WhatsApp</span>
      </a>}

      {legal && <Legal kind={legal} onClose={closeLegal} />}

      {/* Barre d'action mobile */}
      <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 gap-2 border-t bg-background p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
        <a href={SITE.phoneHref} className="flex items-center justify-center gap-2 rounded-lg border-2 border-navy py-3 font-display font-bold text-navy"><Phone className="h-5 w-5" aria-hidden />Appeler</a>
        <a href="#devis" className="flex items-center justify-center rounded-lg bg-navy py-3 font-display font-bold text-primary-foreground">Devis gratuit</a>
      </div>
    </div>
  );
}
