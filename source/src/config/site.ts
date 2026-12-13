// Coordonnées et réglages de l'entreprise : modifier ici uniquement.
// Les valeurs marquées « À COMPLÉTER » sont provisoires.
export const SITE = {
  name: "PSN Sécurité",
  tagline: "Votre sécurité, notre métier",
  fullName: "PSN Sécurité",
  legalName: "PSN SÉCURITÉ PRIVÉE",
  phone: "00 00 00 00 00", // À COMPLÉTER
  phoneHref: "tel:+33000000000", // À COMPLÉTER
  // Numéro WhatsApp au format international, sans + ni espaces (vide = boutons WhatsApp masqués)
  whatsapp: "", // À COMPLÉTER
  email: "contact@psn-securite.fr", // À COMPLÉTER
  zone: "Yvelines · Eure-et-Loir · Île-de-France",
  address: "131 boulevard Carnot",
  city: "78110 Le Vésinet",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=131+boulevard+Carnot+78110+Le+V%C3%A9sinet",
  cnaps: "AUT-XXX-XXXX-XX-XX-XXXXXXXXXXX (à compléter)",
  legalForm: "SAS",
  capital: "1 000 €",
  rcs: "RCS Versailles 832 133 300",
  siren: "832 133 300",
  siret: "832 133 300 00026",
  tva: "FR55832133300",
  president: "Jessi N'Dinga, Président",
  // Adresse d'envoi du formulaire (Formspree, Web3Forms…). Vide = le formulaire
  // ouvre la messagerie du visiteur avec la demande pré-remplie vers SITE.email.
  formEndpoint: "",
  founded: "2017",
  agencies: ["Le Vésinet (siège)", "Dreux", "Champhol"],
};

// Communes desservies, affichées dans la section « Zones d'intervention » (vide = section masquée).
export const ZONES: string[] = [
  "Le Vésinet", "Chatou", "Croissy-sur-Seine", "Le Pecq", "Saint-Germain-en-Laye", "Poissy",
  "Versailles", "Trappes", "Saint-Quentin-en-Yvelines", "Dreux", "Champhol", "Chartres",
];

export const whatsappLink = (text: string) =>
  SITE.whatsapp ? `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}` : "";
