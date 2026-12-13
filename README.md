# PSN Sécurité – site vitrine

« Votre sécurité, notre métier » : intervention sur alarme, gardiennage, sécurité événementielle.

## Contenu

```
index.html, assets/, favicon.png…   Site compilé, servi par GitHub Pages
source/                             Code source React + Tailwind
  src/config/site.ts                Coordonnées et mentions légales (valeurs « À COMPLÉTER »)
  src/App.tsx                       Contenu et sections de la page
  src/Legal.tsx                     Mentions légales et politique de confidentialité
  src/styles.css                    Charte graphique (marine, or, tricolore)
  src/assets/logo.png               Logo
```

## Mise en ligne

- GitHub Pages : Settings → Pages → Deploy from a branch → `main`, dossier `/ (root)` → Save.
  Adresse : https://eos866.github.io/psn-securite/
- Hostinger (build Node.js 22) : dossier racine `source`, commande `npm run build`, dossier de sortie `dist`.

## À compléter avant diffusion

Dans `source/src/config/site.ts` : téléphone, WhatsApp, e-mail, adresse, zone d'intervention,
numéro d'autorisation CNAPS, forme juridique, capital, RCS, SIREN, SIRET, TVA, dirigeant.
Les communes desservies se renseignent dans `ZONES` (la section s'affiche dès qu'il y en a une).
