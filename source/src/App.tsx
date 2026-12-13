import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  ShieldCheck, Clock, FileText, BadgeCheck, Phone, Mail, MapPin, Menu, X, Building2, Store,
  HardHat, Warehouse, Home, Landmark, PartyPopper, Users, Eye, Footprints, KeyRound, Construction,
  ShoppingBag, ChevronDown, ArrowRight, Check, Zap, UserCheck, Handshake,
  MessageCircle, Briefcase, Map, Siren,
} from "lucide-react";
import logo from "@/assets/logo.png";
import { SITE, ZONES, whatsappLink } from "@/config/site";
import Legal, { type LegalKind } from "@/Legal";

const SERVICES = [
  { id: "intervention", icon: Siren, title: "Intervention sur alarme", desc: "Déplacement rapide d'un agent sur votre site en cas de déclenchement d'alarme, pour lever le doute et sécuriser les lieux.", pts: ["Levée de doute et mise en sécurité", "Rapport d'intervention détaillé"] },
  { id: "gardiennage", icon: ShieldCheck, title: "Gardiennage", desc: "Présence d'agents de sécurité qualifiés sur votre site pour prévenir intrusions, vols et dégradations.", pts: ["Poste fixe de jour ou de nuit", "Main courante et consignes sur mesure"] },
  { id: "evenementiel", icon: PartyPopper, title: "Sécurité événementielle", desc: "Encadrement de vos salons, soirées, manifestations sportives ou culturelles.", pts: ["Filtrage et palpation", "Gestion des flux du public"] },
  { id: "rondes", icon: Footprints, title: "Rondes de surveillance", desc: "Passages réguliers ou aléatoires d'agents pour vérifier l'intégrité de vos locaux.", pts: ["Contrôle des accès et fermetures", "Compte rendu après chaque ronde"] },
  { id: "acces", icon: KeyRound, title: "Contrôle d'accès", desc: "Filtrage des entrées, accueil des visiteurs et gestion des badges selon vos procédures.", pts: ["Accueil et orientation", "Gestion des registres d'entrée"] },
  { id: "chantier", icon: Construction, title: "Surveillance de chantier", desc: "Protection de vos matériaux, engins et installations contre le vol et le vandalisme.", pts: ["Surveillance nuit et week-end", "Adaptée aux phases du chantier"] },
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

type Form = { services: string[]; name: string; company: string; phone: string; email: string; city: string; hours: string[]; message: string; consent: boolean };
const empty: Form = { services: [], name: "", company: "", phone: "", email: "", city: "", hours: [], message: "", consent: false };

function Logo({ light = false }: { light?: boolean }) {
  return (
    <a href="#top" className="flex min-w-0 items-center gap-3" aria-label={`${SITE.name}, retour en haut de page`}>
      <img src={logo} alt="Logo PSN Sécurité" width={64} height={64} className={`w-auto shrink-0 ${light ? "h-20" : "h-14 lg:h-16"}`} />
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

function SectionHead({ k, t, d, light }: { k: string; t: string; d?: string; light?: boolean }) {
  return (
    <div className="mx-auto mb-12 max-w-2xl text-center">
      <p className={`font-display text-sm font-bold uppercase tracking-widest ${light ? "text-periwinkle" : "text-signal"}`}>{k}</p>
      <h2 className={`mt-3 text-3xl font-extrabold md:text-4xl ${light ? "text-primary-foreground" : "text-navy"}`}>{t}</h2>
      {d && <p className={`mt-4 text-lg ${light ? "text-mist" : "text-muted-foreground"}`}>{d}</p>}
    </div>
  );
}

export default function App() {
  const [menu, setMenu] = useState(false);
  const [form, setForm] = useState<Form>(empty);
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({});
  const [sent, setSent] = useState(false);
  const [quick, setQuick] = useState({ service: "", city: "" });
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const [via, setVia] = useState<"api" | "mail">("api");
  const [legal, setLegal] = useState<LegalKind | null>(null);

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

  const toggle = (k: "services" | "hours", v: string) =>
    setForm((f) => ({ ...f, [k]: f[k].includes(v) ? f[k].filter((x) => x !== v) : [...f[k], v] }));
  const goForm = () => document.getElementById("devis")?.scrollIntoView();
  const pick = (id: string) => {
    setForm((f) => ({ ...f, services: f.services.includes(id) ? f.services : [...f.services, id] }));
    goForm();
  };

  const validate = (f: Form) => {
    const e: typeof errors = {};
    if (!f.name.trim()) e.name = "Veuillez indiquer votre nom.";
    else if (f.name.length > 100) e.name = "100 caractères maximum.";
    if (!/^(?:\+33\s?|0)[1-9](?:[\s.-]?\d{2}){4}$/.test(f.phone.trim())) e.phone = "Veuillez saisir un numéro de téléphone valide.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim()) || f.email.length > 255) e.email = "Veuillez saisir une adresse e-mail valide.";
    if (f.message.length > 1000) e.message = "1000 caractères maximum.";
    if (!f.consent) e.consent = "Merci d'accepter l'utilisation de vos données pour traiter la demande.";
    return e;
  };
  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    const e = validate(form);
    setErrors(e);
    if (Object.keys(e).length) {
      document.getElementById(`f-${Object.keys(e)[0]}`)?.focus();
      return;
    }
    const titles = form.services.map((id) => SERVICES.find((x) => x.id === id)?.title).filter(Boolean).join(", ") || "À préciser";
    const body = [
      `Nom : ${form.name}`, `Société : ${form.company || "-"}`, `Téléphone : ${form.phone}`, `E-mail : ${form.email}`,
      `Ville du site : ${form.city || "-"}`, `Prestations : ${titles}`, `Horaires : ${form.hours.join(", ") || "À préciser"}`, "", form.message || "",
    ].join("\n");
    setSendError("");
    if (SITE.formEndpoint) {
      setSending(true);
      try {
        const r = await fetch(SITE.formEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ _subject: `Demande de devis – ${form.name}`, name: form.name, company: form.company, phone: form.phone, email: form.email, city: form.city, services: titles, hours: form.hours.join(", "), message: form.message }),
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

  const nav = [["Prestations", "#prestations"], ["Secteurs", "#secteurs"], ["Notre méthode", "#methode"], ["Recrutement", "#recrutement"], ["FAQ", "#faq"]];
  const input = "w-full rounded-lg border border-input bg-background px-4 py-3 text-foreground focus:border-periwinkle focus:outline-none focus:ring-2 focus:ring-periwinkle/40";
  const chip = (on: boolean) => `rounded-full border px-4 py-2 text-sm font-semibold transition ${on ? "border-navy bg-navy text-primary-foreground" : "border-input bg-background text-navy hover:border-periwinkle"}`;

  return (
    <div id="top" className="pb-20 lg:pb-0">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-background focus:p-3">Aller au contenu</a>

      {/* Top bar */}
      <div className="bg-navy-deep text-sm text-mist">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-6 gap-y-1 px-4 py-2 md:justify-between">
          <span className="flex items-center gap-2"><MapPin className="h-4 w-4 text-periwinkle" aria-hidden />{SITE.zone}</span>
          <span className="hidden items-center gap-2 sm:flex"><Clock className="h-4 w-4 text-periwinkle" aria-hidden />Agents disponibles 24 h/24, 7 j/7</span>
          <a href={`mailto:${SITE.email}`} className="hidden items-center gap-2 hover:text-primary-foreground md:flex"><Mail className="h-4 w-4 text-periwinkle" aria-hidden />{SITE.email}</a>
        </div>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
          <Logo />
          <nav aria-label="Navigation principale" className="hidden lg:block">
            <ul className="flex gap-8 font-display text-sm font-semibold text-navy">
              {nav.map(([l, h]) => <li key={h}><a href={h} className="hover:text-signal">{l}</a></li>)}
            </ul>
          </nav>
          <div className="hidden items-center gap-5 lg:flex">
            <a href={SITE.phoneHref} className="hidden items-center gap-3 xl:flex">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-mist-2 text-navy"><Phone className="h-5 w-5" aria-hidden /></span>
              <span className="leading-tight"><span className="block text-xs text-muted-foreground">Une urgence ?</span><span className="font-display font-bold text-navy">{SITE.phone}</span></span>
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
              {nav.map(([l, h]) => <li key={h}><a href={h} onClick={() => setMenu(false)} className="block border-b py-3">{l}</a></li>)}
            </ul>
            <a href="#devis" onClick={() => setMenu(false)} className="mt-4 block rounded-lg bg-navy py-3 text-center font-display font-bold text-primary-foreground">Devis gratuit</a>
          </nav>
        )}
      </header>

      <main id="main">
        {/* Hero */}
        <section className="relative overflow-hidden bg-navy text-primary-foreground">
          <div className="hero-grid absolute inset-0" aria-hidden />
          <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/90 to-navy/60" />
          <div className="diag-br absolute -bottom-10 right-0 h-2/3 w-1/2 bg-flag-blue/70" aria-hidden />
          <div className="diag-tl absolute left-0 top-0 h-40 w-40 bg-navy-deep md:h-64 md:w-64" aria-hidden />
          <div className="tri absolute left-[45%] top-16 h-6 w-7 bg-tri/30" aria-hidden />
          <div className="tri absolute bottom-24 left-[10%] h-4 w-5 bg-tri/30" aria-hidden />
          <div className="tri absolute right-[8%] top-10 h-5 w-6 rotate-180 bg-signal" aria-hidden />
          <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 md:py-20 lg:grid-cols-[1.15fr_1fr] lg:gap-10 xl:grid-cols-[1.3fr_1fr] xl:gap-12 xl:py-24">
            <div className="fade-up">
              <p className="inline-flex items-center gap-2 rounded-full border border-periwinkle/40 bg-navy-deep/50 px-4 py-1.5 text-sm font-semibold text-mist">
                <ShieldCheck className="h-4 w-4 text-periwinkle" aria-hidden />Sécurité privée depuis {SITE.founded} · Yvelines & Eure-et-Loir
              </p>
              <h1 className="mt-6 text-4xl font-extrabold leading-[1.1] md:text-5xl lg:text-[2.75rem] xl:text-6xl">
                Votre sécurité, <span className="text-periwinkle">notre métier</span>
              </h1>
              <p className="mt-6 max-w-xl text-lg text-mist">
                Intervention sur alarme, gardiennage et sécurité événementielle : des agents qualifiés et réactifs pour protéger vos biens, vos équipes et votre public, de jour comme de nuit, dans les Yvelines, l'Eure-et-Loir et en Île-de-France.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
                <a href="#devis" className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-periwinkle px-6 py-4 font-display font-bold text-navy-deep hover:bg-mist-2">Demander un devis gratuit <ArrowRight className="h-5 w-5" aria-hidden /></a>
                <a href={SITE.phoneHref} className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg border-2 border-primary-foreground/30 px-6 py-4 font-display font-bold hover:bg-primary-foreground/10"><Phone className="h-5 w-5" aria-hidden />{SITE.phone}</a>
              </div>
              <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-mist">
                {["Agents carte pro CNAPS", "Réponse sous 24 h", "Intervention 24 h/24"].map((t) => (
                  <li key={t} className="flex items-center gap-2"><Check className="h-4 w-4 text-periwinkle" aria-hidden />{t}</li>
                ))}
              </ul>
            </div>
            <form onSubmit={(e) => { e.preventDefault(); setForm((f) => ({ ...f, services: quick.service && !f.services.includes(quick.service) ? [...f.services, quick.service] : f.services, city: quick.city || f.city })); goForm(); }}
              className="fade-up rounded-2xl bg-card p-6 text-card-foreground shadow-card md:p-8" aria-labelledby="qtitle">
              <h2 id="qtitle" className="text-2xl font-extrabold text-navy">Devis express</h2>
              <p className="mt-1 text-sm text-muted-foreground">Gratuit et sans engagement, réponse sous 24 h.</p>
              <label htmlFor="q-s" className="mt-6 block text-sm font-semibold text-navy">Prestation souhaitée</label>
              <select id="q-s" className={`${input} mt-2 pr-10`} value={quick.service} onChange={(e) => setQuick({ ...quick, service: e.target.value })}>
                <option value="">Choisir une prestation</option>
                {SERVICES.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
              </select>
              <label htmlFor="q-c" className="mt-4 block text-sm font-semibold text-navy">Ville du site</label>
              <input id="q-c" className={`${input} mt-2`} placeholder="Ex. Le Vésinet" maxLength={100} value={quick.city} onChange={(e) => setQuick({ ...quick, city: e.target.value })} />
              <button className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-navy py-4 font-display font-bold text-primary-foreground hover:bg-navy-deep">Continuer ma demande <ArrowRight className="h-5 w-5" aria-hidden /></button>
            </form>
          </div>
        </section>

        <div className="tricolore h-1.5" aria-hidden />

        {/* Guarantees */}
        <section aria-label="Nos garanties" className="border-b bg-mist-2">
          <ul className="mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
            {[[BadgeCheck, "Agents certifiés", "Carte professionnelle CNAPS"], [Clock, "24 h/24, 7 j/7", "Jour, nuit, week-end et jours fériés"], [Zap, "Devis sous 24 h", "Gratuit et sans engagement"], [FileText, "Rapports détaillés", "Après chaque vacation"]].map(([I, t, d]) => {
              const Icon = I as typeof Clock;
              return (
                <li key={t as string} className="flex items-center gap-4">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-navy text-primary-foreground"><Icon className="h-6 w-6" aria-hidden /></span>
                  <span><span className="block font-display font-bold text-navy">{t as string}</span><span className="text-sm text-muted-foreground">{d as string}</span></span>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Services */}
        <section id="prestations" className="mx-auto max-w-7xl px-4 py-20 md:py-28">
          <SectionHead k="Nos prestations" t="Des solutions de sécurité adaptées à chaque site" d="Nous étudions votre besoin et mettons en place le dispositif le plus adapté, ponctuel ou permanent." />
          <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((s) => (
              <li key={s.id} className="group relative flex flex-col overflow-hidden rounded-2xl border bg-card p-7 transition hover:-translate-y-1 hover:shadow-card">
                <div className="diag-br absolute bottom-0 right-0 h-16 w-16 bg-mist-2 transition group-hover:bg-flag-blue/60" aria-hidden />
                <span className="grid h-14 w-14 place-items-center rounded-xl bg-mist-2 text-navy group-hover:bg-navy group-hover:text-primary-foreground"><s.icon className="h-7 w-7" aria-hidden /></span>
                <h3 className="mt-5 text-xl font-bold text-navy">{s.title}</h3>
                <p className="mt-2 text-muted-foreground">{s.desc}</p>
                <ul className="mt-4 space-y-2 text-sm">
                  {s.pts.map((p) => <li key={p} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-signal" aria-hidden />{p}</li>)}
                </ul>
                <button onClick={() => pick(s.id)} className="relative mt-6 inline-flex items-center gap-2 self-start font-display text-sm font-bold text-navy hover:text-signal">
                  Demander un devis<span className="sr-only"> pour {s.title}</span> <ArrowRight className="h-4 w-4" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        </section>

        {/* Urgency */}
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

        {/* Sectors */}
        <section id="secteurs" className="bg-mist py-20 md:py-28">
          <div className="mx-auto max-w-7xl px-4">
            <SectionHead k="Secteurs d'intervention" t="Nous protégeons tous types de sites" />
            <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {SECTORS.map(([Icon, t]) => (
                <li key={t} className="flex flex-col items-center gap-3 rounded-2xl bg-card p-6 text-center transition hover:shadow-card">
                  <Icon className="h-9 w-9 text-navy" aria-hidden />
                  <span className="font-display text-sm font-bold text-navy md:text-base">{t}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Zones */}
        {ZONES.length > 0 && <section id="zones" className="relative overflow-hidden bg-navy py-16 text-primary-foreground md:py-20">
          <div className="diag-br absolute bottom-0 right-0 h-56 w-56 bg-flag-blue/50" aria-hidden />
          <div className="relative mx-auto grid max-w-7xl gap-10 px-4 lg:grid-cols-[1fr_1.4fr] lg:items-center">
            <div>
              <p className="font-display text-sm font-bold uppercase tracking-widest text-periwinkle">Zones d'intervention</p>
              <h2 className="mt-3 text-3xl font-extrabold md:text-4xl">Yvelines, Eure-et-Loir et Île-de-France</h2>
              <p className="mt-4 text-lg text-mist">Siège au Vésinet, établissements à Dreux et à Champhol : nous intervenons rapidement dans les Yvelines, l'Eure-et-Loir et en Île-de-France.</p>
              {SITE.mapsUrl && <a href={SITE.mapsUrl} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-2 font-display font-bold text-periwinkle hover:text-primary-foreground"><Map className="h-5 w-5" aria-hidden />Nous situer sur Google Maps</a>}
            </div>
            <ul className="flex flex-wrap gap-2" aria-label="Communes desservies">
              {ZONES.map((z) => (
                <li key={z} className="flex items-center gap-1.5 rounded-full border border-primary-foreground/20 bg-navy-deep/40 px-4 py-2 text-sm font-semibold"><MapPin className="h-4 w-4 text-periwinkle" aria-hidden />{z}</li>
              ))}
              <li className="rounded-full bg-periwinkle px-4 py-2 text-sm font-bold text-navy-deep">et toute l'Île-de-France sur demande</li>
            </ul>
          </div>
        </section>}

        {/* Why + method */}
        <section id="methode" className="mx-auto grid max-w-7xl gap-12 px-4 py-20 md:py-28 lg:grid-cols-2">
          <div>
            <p className="font-display text-sm font-bold uppercase tracking-widest text-signal">Pourquoi {SITE.name}</p>
            <h2 className="mt-3 text-3xl font-extrabold text-navy md:text-4xl">Une équipe exigeante, réactive et disponible</h2>
            <ul className="mt-10 space-y-7">
              {[[UserCheck, "Agents qualifiés et déclarés", `Entreprise autorisée par le CNAPS (n° ${SITE.cnaps}), agents titulaires de la carte professionnelle, formés et employés dans le respect de la réglementation.`],
                [Zap, "Réactivité", "Réponse à votre demande sous 24 h et mise en place rapide du dispositif."],
                [Handshake, "Interlocuteur unique", "Un responsable dédié suit votre dossier, de l'analyse jusqu'au reporting."],
                [MapPin, "Proximité", `Implantés au Vésinet depuis ${SITE.founded}, avec des établissements à Dreux et à Champhol, au plus près de vos sites.`]].map(([I, t, d]) => {
                const Icon = I as typeof Zap;
                return (
                  <li key={t as string} className="flex gap-4">
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-mist-2 text-navy"><Icon className="h-6 w-6" aria-hidden /></span>
                    <span><h3 className="text-lg font-bold text-navy">{t as string}</h3><p className="mt-1 text-muted-foreground">{d as string}</p></span>
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="relative overflow-hidden rounded-3xl bg-navy p-8 text-primary-foreground md:p-10">
            <div className="diag-br absolute bottom-0 right-0 h-40 w-40 bg-flag-blue/60" aria-hidden />
            <div className="tri absolute right-10 top-8 h-5 w-6 bg-tri/30" aria-hidden />
            <h3 className="relative text-2xl font-extrabold">De votre demande à la prise de poste</h3>
            <ol className="relative mt-8 space-y-6">
              {[["Analyse du site", "Échange sur vos besoins et visite si nécessaire pour évaluer les risques."],
                ["Proposition sur mesure", "Un devis détaillé : nombre d'agents, horaires, consignes."],
                ["Mise en place", "Affectation des agents et transmission des consignes de poste."],
                ["Suivi et reporting", "Comptes rendus après chaque vacation et points réguliers."]].map(([t, d], i) => (
                <li key={t} className="flex gap-5">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-periwinkle font-display text-lg font-extrabold text-navy-deep">{i + 1}</span>
                  <span><span className="block font-display text-lg font-bold">{t}</span><span className="text-mist">{d}</span></span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Quote form */}
        <section id="devis" className="bg-mist-2 py-20 md:py-28">
          <div className="mx-auto max-w-7xl px-4">
            <SectionHead k="Devis gratuit" t="Parlez-nous de votre besoin" d="Réponse sous 24 h, sans engagement." />
            <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
              <div className="rounded-2xl bg-card p-6 shadow-card md:p-10">
                {sent ? (
                  <div role="status" className="py-12 text-center">
                    <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-navy text-primary-foreground"><Check className="h-8 w-8" aria-hidden /></span>
                    <h3 className="mt-6 text-2xl font-extrabold text-navy">{via === "api" ? "Merci, votre demande a bien été envoyée" : "Votre demande est prête"}</h3>
                    <p className="mt-3 text-muted-foreground">{via === "api"
                      ? `Nous revenons vers vous sous 24 h. Pour une urgence, appelez le ${SITE.phone}.`
                      : `Votre messagerie s'est ouverte avec la demande pré-remplie : il ne reste qu'à l'envoyer. Elle ne s'est pas ouverte ? Écrivez-nous à ${SITE.email} ou appelez le ${SITE.phone}.`}</p>
                    {SITE.whatsapp && <a href={whatsappLink(`Bonjour, je souhaite un devis de sécurité (${form.name || "demande depuis le site"}).`)} className="mt-6 inline-flex items-center gap-2 rounded-lg border-2 border-navy px-5 py-3 font-display font-bold text-navy hover:bg-mist-2"><MessageCircle className="h-5 w-5" aria-hidden />Continuer sur WhatsApp</a>}<br />
                    <button onClick={() => { setSent(false); setForm(empty); }} className="mt-6 font-display font-bold text-navy underline">Nouvelle demande</button>
                  </div>
                ) : (
                  <form onSubmit={submit} noValidate className="space-y-6">
                    <fieldset>
                      <legend className="text-sm font-semibold text-navy">Prestations souhaitées</legend>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {SERVICES.map((s) => <button type="button" key={s.id} aria-pressed={form.services.includes(s.id)} onClick={() => toggle("services", s.id)} className={chip(form.services.includes(s.id))}>{s.title}</button>)}
                      </div>
                    </fieldset>
                    <div className="grid gap-5 md:grid-cols-2">
                      {([["name", "Nom", true, "text", "name"], ["company", "Société", false, "text", "organization"], ["phone", "Téléphone", true, "tel", "tel"], ["email", "E-mail", true, "email", "email"], ["city", "Ville du site", false, "text", "address-level2"]] as const).map(([k, l, req, type, ac]) => (
                        <div key={k}>
                          <label htmlFor={`f-${k}`} className="block text-sm font-semibold text-navy">{l}{req && <span className="text-destructive" aria-hidden> *</span>}</label>
                          <input id={`f-${k}`} type={type} autoComplete={ac} maxLength={k === "email" ? 255 : 100} required={req} aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `e-${k}` : undefined}
                            className={`${input} mt-2 ${errors[k] ? "border-destructive" : ""}`} value={form[k]}
                            onChange={(e) => { setForm({ ...form, [k]: e.target.value }); if (errors[k]) setErrors({ ...errors, [k]: undefined }); }} />
                          {errors[k] && <p id={`e-${k}`} className="mt-1 text-sm text-destructive">{errors[k]}</p>}
                        </div>
                      ))}
                    </div>
                    <fieldset>
                      <legend className="text-sm font-semibold text-navy">Horaires</legend>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {HOURS.map((h) => <button type="button" key={h} aria-pressed={form.hours.includes(h)} onClick={() => toggle("hours", h)} className={chip(form.hours.includes(h))}>{h}</button>)}
                      </div>
                    </fieldset>
                    <div>
                      <label htmlFor="f-message" className="block text-sm font-semibold text-navy">Message</label>
                      <textarea id="f-message" rows={5} maxLength={1000} className={`${input} mt-2`} placeholder="Décrivez votre site, vos dates, vos contraintes…" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} aria-invalid={!!errors.message} />
                      {errors.message && <p className="mt-1 text-sm text-destructive">{errors.message}</p>}
                    </div>
                    <div>
                      <label className="flex items-start gap-3 text-sm text-foreground">
                        <input id="f-consent" type="checkbox" className="mt-1 h-4 w-4 shrink-0 accent-[#0B2A57]" checked={form.consent} aria-invalid={!!errors.consent} aria-describedby={errors.consent ? "e-consent" : undefined}
                          onChange={(e) => { setForm({ ...form, consent: e.target.checked }); if (errors.consent) setErrors({ ...errors, consent: undefined }); }} />
                        <span>J'accepte que mes données soient utilisées pour traiter ma demande, conformément à la <a href="#confidentialite" className="font-semibold text-navy underline">politique de confidentialité</a>.<span className="text-destructive" aria-hidden> *</span></span>
                      </label>
                      {errors.consent && <p id="e-consent" className="mt-1 text-sm text-destructive">{errors.consent}</p>}
                    </div>
                    <p className="text-xs text-muted-foreground">* Champs obligatoires.</p>
                    {sendError && <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm font-semibold text-destructive">{sendError}</p>}
                    <button disabled={sending} className="flex w-full items-center justify-center gap-2 rounded-lg bg-navy py-4 font-display font-bold text-primary-foreground hover:bg-navy-deep disabled:opacity-60 md:w-auto md:px-10">{sending ? "Envoi en cours…" : "Envoyer ma demande"} <ArrowRight className="h-5 w-5" aria-hidden /></button>
                  </form>
                )}
              </div>
              <ul className="space-y-4">
                {[[Phone, "Téléphone", SITE.phone, SITE.phoneHref], ...(SITE.whatsapp ? [[MessageCircle, "WhatsApp", "Écrivez-nous", whatsappLink("Bonjour, je souhaite un devis de sécurité.")]] : []), [Mail, "E-mail", SITE.email, `mailto:${SITE.email}`], [MapPin, "Adresse", `${SITE.address}, ${SITE.city}`, SITE.mapsUrl], [MapPin, "Zone d'intervention", SITE.zone, null]].map(([I, t, v, h]) => {
                  const Icon = I as typeof Phone;
                  const inner = <><span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-navy text-primary-foreground"><Icon className="h-6 w-6" aria-hidden /></span><span><span className="block text-sm text-muted-foreground">{t as string}</span><span className="font-display font-bold text-navy">{v as string}</span></span></>;
                  return <li key={t as string}>{h ? <a href={h as string} className="flex items-center gap-4 rounded-2xl bg-card p-5 hover:shadow-card">{inner}</a> : <div className="flex items-center gap-4 rounded-2xl bg-card p-5">{inner}</div>}</li>;
                })}
                <li className="rounded-2xl bg-navy p-6 text-primary-foreground">
                  <Eye className="h-6 w-6 text-periwinkle" aria-hidden />
                  <p className="mt-3 font-display font-bold">Disponibles 24 h/24, 7 j/7</p>
                  <p className="mt-1 text-sm text-mist">Pour toute urgence, privilégiez l'appel téléphonique.</p>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* Recrutement */}
        <section id="recrutement" className="mx-auto max-w-7xl px-4 py-20 md:py-28">
          <div className="relative overflow-hidden rounded-3xl border bg-card p-8 shadow-card md:p-12">
            <div className="diag-br absolute bottom-0 right-0 h-40 w-40 bg-mist-2" aria-hidden />
            <div className="tri absolute right-10 top-8 h-5 w-6 bg-periwinkle/40" aria-hidden />
            <div className="relative grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-center">
              <div>
                <p className="font-display text-sm font-bold uppercase tracking-widest text-signal">Recrutement</p>
                <h2 className="mt-3 text-3xl font-extrabold text-navy md:text-4xl">Rejoignez nos équipes</h2>
                <p className="mt-4 text-lg text-muted-foreground">Nous recherchons régulièrement des agents sérieux et disponibles pour nos missions dans les Yvelines et en Eure-et-Loir.</p>
                <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                  {["Agents de prévention et de sécurité (APS)", "Agents de sécurité événementielle", "Rondiers et agents de surveillance", "Agents de contrôle d’accès et d’accueil"].map((t) => (
                    <li key={t} className="flex gap-2"><Check className="mt-0.5 h-5 w-5 shrink-0 text-signal" aria-hidden /><span className="font-semibold text-navy">{t}</span></li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl bg-mist-2 p-6 md:p-8">
                <Briefcase className="h-8 w-8 text-navy" aria-hidden />
                <h3 className="mt-4 text-xl font-bold text-navy">Pour postuler</h3>
                <p className="mt-2 text-muted-foreground">Carte professionnelle CNAPS en cours de validité obligatoire. Envoyez votre CV et une copie de votre carte.</p>
                <div className="mt-6 flex flex-col gap-3">
                  <a href={`mailto:${SITE.email}?subject=${encodeURIComponent("Candidature – agent de sécurité")}`} className="inline-flex items-center justify-center gap-2 rounded-lg bg-navy px-6 py-3 font-display font-bold text-primary-foreground hover:bg-navy-deep"><Mail className="h-5 w-5" aria-hidden />Envoyer ma candidature</a>
                  {SITE.whatsapp && <a href={whatsappLink("Bonjour, je souhaite postuler comme agent de sécurité.")} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 rounded-lg border-2 border-navy px-6 py-3 font-display font-bold text-navy hover:bg-card"><MessageCircle className="h-5 w-5" aria-hidden />Postuler par WhatsApp</a>}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="mx-auto max-w-3xl px-4 py-20 md:py-28">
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
        </section>
      </main>

      {/* Footer */}
      <footer className="relative overflow-hidden bg-navy-deep text-mist">
        <div className="diag-tl absolute left-0 top-0 h-32 w-32 bg-navy" aria-hidden />
        <div className="diag-br absolute bottom-0 right-0 h-48 w-48 bg-flag-blue/40" aria-hidden />
        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-16 md:grid-cols-3">
          <div>
            <Logo light />
            <p className="mt-4 max-w-xs text-sm">Société de sécurité privée depuis 2017 : intervention, gardiennage et sécurité événementielle dans les Yvelines et en Eure-et-Loir.</p>
            <p className="mt-3 max-w-xs text-xs">Autorisation d'exercice CNAPS n° {SITE.cnaps}</p>
          </div>
          <nav aria-label="Liens du pied de page">
            <h2 className="font-display font-bold text-primary-foreground">Navigation</h2>
            <ul className="mt-4 space-y-2 text-sm">
              {[...nav, ["Devis gratuit", "#devis"], ["Mentions légales", "#mentions-legales"], ["Politique de confidentialité", "#confidentialite"]].map(([l, h]) => <li key={h}><a href={h} className="hover:text-primary-foreground">{l}</a></li>)}
            </ul>
          </nav>
          <div>
            <h2 className="font-display font-bold text-primary-foreground">Contact</h2>
            <ul className="mt-4 space-y-2 text-sm">
              <li><a href={SITE.phoneHref} className="hover:text-primary-foreground">{SITE.phone}</a></li>
              {SITE.whatsapp && <li><a href={whatsappLink("Bonjour, je souhaite un devis de sécurité.")} target="_blank" rel="noopener noreferrer" className="hover:text-primary-foreground">WhatsApp</a></li>}
              <li><a href={`mailto:${SITE.email}`} className="hover:text-primary-foreground">{SITE.email}</a></li>
              <li>{SITE.address}<br />{SITE.city}</li>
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

      {/* WhatsApp */}
      {SITE.whatsapp && <a href={whatsappLink("Bonjour, je souhaite un devis de sécurité.")} target="_blank" rel="noopener noreferrer"
        className="fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom))] right-4 z-40 flex items-center gap-2 rounded-full bg-[#1FAF54] px-4 py-3 font-display font-bold text-white shadow-card transition hover:bg-[#178F44] lg:bottom-6 lg:right-6"
        aria-label="Nous écrire sur WhatsApp">
        <MessageCircle className="h-6 w-6" aria-hidden /><span className="hidden sm:inline">WhatsApp</span>
      </a>}

      {legal && <Legal kind={legal} onClose={closeLegal} />}

      {/* Mobile action bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 gap-2 border-t bg-background p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
        <a href={SITE.phoneHref} className="flex items-center justify-center gap-2 rounded-lg border-2 border-navy py-3 font-display font-bold text-navy"><Phone className="h-5 w-5" aria-hidden />Appeler</a>
        <a href="#devis" className="flex items-center justify-center rounded-lg bg-navy py-3 font-display font-bold text-primary-foreground">Devis gratuit</a>
      </div>
    </div>
  );
}
