# SECURE PERF · site web

Site bilingue (français à la racine, anglais sous `/en/`) du cabinet SECURE PERF : conseil, formation et recherche en gouvernance de la sécurité intérieure.

## Lancer le site

Node 20 ou plus récent.

```bash
npm install
npm run dev        # serveur de développement : http://localhost:5173 (FR) et /en/ (EN)
npm run build      # vérification TypeScript puis build statique dans dist/
npm run preview    # sert le build : http://localhost:4173
```

Le dossier `dist/` est un site statique (chemins relatifs) : il se dépose tel quel sur n'importe quel hébergement (Netlify, Vercel, GitHub Pages, serveur Apache ou Nginx).

## Ce que le site contient

| Section | Contenu |
| --- | --- |
| Accueil | Animation d'ouverture du logo (les deux branches arrivent des côtés opposés, se croisent, tournent l'une autour de l'autre et se verrouillent). Cliquer sur le logo la rejoue. |
| Le cabinet | Conviction, mission, vision, valeurs. |
| Métiers | Trois bandes (Conseil, Formation, Recherche et évaluation) qui se déploient au survol sur ordinateur et au défilement sur téléphone, chacune avec son objet 3D métallique. |
| Prestations | Catalogue complet : six familles, chaque prestation avec public, durée et livrables, les douze modules de formation et les quatre formules. |
| Interlocuteurs, méthode | Publics servis, quatre étapes de mission, standards de livrables. |
| Fondateurs | Portraits ; le survol (ou « Voir le parcours » sur téléphone) révèle parcours, expertises et qualifications. |
| Engagements | Ce que le cabinet garantit, et ce qu'il ne fait pas. |
| Contact | Modalités de collaboration et formulaire (il ouvre la messagerie du visiteur, aucun serveur requis). |

Les budgets indicatifs du catalogue ne sont pas publiés : le document précise qu'ils restent à valider avant publication.

## À fournir par le cabinet avant la mise en ligne

1. **Portraits des fondateurs.** Déposer les photos dans `src/assets/founders/` sous ces noms (jpg, webp, png ou avif, format portrait 4:5 conseillé) :
   - `mody-ndiaye.jpg`
   - `moustapha-diouf.jpg`
   - `mamadou-thiandoum.jpg`

   Elles sont prises en compte automatiquement. Sans photo, un monogramme s'affiche.
2. **Profils de Moustapha DIOUF et Mamadou THIANDOUM.** Les documents ne les détaillent pas ; le site affiche « Parcours détaillé à paraître ». Compléter les champs `summary`, `career`, `expertise`, `qualifications` et `languages` dans `src/content/fr.ts` et `src/content/en.ts`, sur le modèle de Mody NDIAYE.
3. **Adresse de contact.** Remplacer `contact@secure-perf.example` dans `src/config.ts`. Un numéro de téléphone ou une adresse postale demanderait une ligne de plus dans `contact.details` (types, deux fichiers de contenu et `src/components/sections/Contact.tsx`).
4. **Nom de domaine.** Une fois connu, passer en URL absolues `og:image` dans `index.html` et `en/index.html`, et ajouter les balises `<link rel="alternate" hreflang="fr|en">`.
5. **Budgets.** S'ils sont validés, ils peuvent être ajoutés au catalogue (`catalogue.practices[].services[]`).

Tous les textes sont dans `src/content/fr.ts` et `src/content/en.ts`, avec la même structure (types dans `src/content/types.ts`).

## Repères techniques

- Vite, React 19, TypeScript, Tailwind CSS 4.
- GSAP (animation du logo, lectures au défilement), Motion (ouvertures, menu mobile), Lenis (défilement doux, ordinateur seulement).
- three.js avec React Three Fiber et drei pour les objets métalliques, chargés à part et mis en pause hors de l'écran. Repli statique si WebGL est indisponible.
- Préférence « réduire les animations » respectée : tout le contenu est visible d'emblée.
- Sur téléphone : barre de navigation basse avec section courante et progression de lecture, menu plein écran, bandes métiers activées au défilement, parcours des fondateurs dépliables.

## Compétences de conception

Le site a été conçu avec Taste Skill, Impeccable et UI Skills. Pour les réinstaller dans `.claude/skills/` (dossier ignoré par git) :

```bash
bash scripts/install-design-skills.sh
```
