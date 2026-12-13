// Coordonnées et réglages de l'entreprise : modifier ici uniquement.
// Les valeurs marquées « À COMPLÉTER » sont provisoires.
export const SITE = {
  name: "PSN Sécurité",
  tagline: "Votre sécurité, notre métier",
  fullName: "PSN Sécurité",
  legalName: "PSN SÉCURITÉ", // À COMPLÉTER : raison sociale exacte (Kbis)
  phone: "00 00 00 00 00", // À COMPLÉTER
  phoneHref: "tel:+33000000000", // À COMPLÉTER
  // Numéro WhatsApp au format international, sans + ni espaces (vide = boutons WhatsApp masqués)
  whatsapp: "", // À COMPLÉTER
  email: "contact@psn-securite.fr", // À COMPLÉTER
  zone: "Zone d'intervention à compléter", // À COMPLÉTER : ville, département, région
  address: "Adresse à compléter",
  city: "Code postal et ville à compléter",
  mapsUrl: "", // À COMPLÉTER : lien Google Maps (vide = lien masqué)
  cnaps: "AUT-XXX-XXXX-XX-XX-XXXXXXXXXXX (à compléter)",
  legalForm: "SAS", // À COMPLÉTER
  capital: "à compléter",
  rcs: "RCS à compléter",
  siren: "à compléter",
  siret: "à compléter",
  tva: "à compléter",
  president: "à compléter",
  // Adresse d'envoi du formulaire (Formspree, Web3Forms…). Vide = le formulaire
  // ouvre la messagerie du visiteur avec la demande pré-remplie vers SITE.email.
  formEndpoint: "",
};

// Communes desservies, affichées dans la section « Zones d'intervention » (vide = section masquée).
export const ZONES: string[] = [];

export const whatsappLink = (text: string) =>
  SITE.whatsapp ? `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}` : "";
