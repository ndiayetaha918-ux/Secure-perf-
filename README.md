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

L'ordre des sections suit un argumentaire en quatre temps, aligné sur la façon dont un visiteur décide :

1. **Accroche et identification (pathos)** : la promesse, puis « c'est pour vous » (Interlocuteurs), pour que le visiteur se reconnaisse dès le premier défilement.
2. **Ce que fait le cabinet, en bref (logos)** : les trois métiers, moment visuel fort placé tôt pour donner envie de continuer.
3. **Pourquoi lui faire confiance (ethos)** : mission, vision et valeurs, puis les engagements qui les prouvent (y compris ce que le cabinet refuse), puis les fondateurs.
4. **Comment travailler ensemble (logos détaillé, puis action)** : la méthode, le catalogue de référence, les offres packagées qui l'assemblent, et le contact.

Les sections alternent sombre et clair, ce qui marque chaque changement de sujet. Le menu, le dock mobile et le pied de page suivent ce même ordre.

| Section | Contenu |
| --- | --- |
| Accueil | Animation d'ouverture du logo, jouée seule au centre de l'écran (les deux branches arrivent des côtés opposés, se croisent, tournent l'une autour de l'autre et se verrouillent) ; le titre, le texte et la navigation n'apparaissent qu'ensuite. Un léger dégradé blanc, venu du haut, évite le noir absolu. |
| Interlocuteurs | Quatre cartes, chacune avec son icône, distribuées au défilement (`src/components/ui/card-deal.tsx`, GSAP) : le texte reste neutre ; une fois chaque carte posée, un fin liseré et une ombre portée aurore très légers apparaissent autour d'elle ; une lumière aurore suit le pointeur derrière la grille. |
| Métiers | Trois bandes (Conseil, Formation, Recherche et évaluation) qui se déploient au survol sur ordinateur et au défilement sur téléphone. Chacune a son objet 3D métallique, qui joue une courte entrée la première fois qu'il apparaît : deux bulles de dialogue pour le Conseil (les points « écrivent »), des strates pour la Formation, une loupe pour la Recherche. Une lumière diffuse (light leak) descend du haut de la bande ouverte. |
| Le cabinet | Conviction centrée (phrase, filet aurore, explication) ; mission et vision en deux cartes sombres, chacune avec son objet 3D animé (une cible que la flèche vient frapper, un œil qui s'ouvre, suit le pointeur et cligne), un contour et une ombre aurore, une lumière diffuse ; au survol, la carte s'incline légèrement ; cinq valeurs en grandes lignes. |
| Engagements | Cinq engagements numérotés et, à côté, ce que le cabinet ne fait pas. |
| Fondateurs | Trois colonnes de portraits : au survol, une colonne s'élargit et son parcours glisse à côté du visage. Les colonnes ne bougent que par `transform` et `clip-path` (aucun recalcul de mise en page pendant l'animation). Sur téléphone, « Voir le parcours » déplie le profil sous le portrait. |
| Méthode | Quatre étapes de mission, standards de livrables. |
| Prestations | Catalogue guidé en trois temps : choisir une pratique, puis une prestation, puis lire ce qu'elle produit (durée, public, livrables ; les douze modules pour RC2). |
| Offres | Carrousel en anneau 3D : les quatre offres packagées et les quatre formules d'engagement du document. Flèches, clavier, glisser, clic sur une carte latérale ; défilement automatique quand il est visible, suspendu pendant toute interaction. |
| Contact | Formulaire (il ouvre la messagerie du visiteur, aucun serveur requis). |

Les budgets indicatifs du catalogue ne sont pas publiés : le document précise qu'ils restent à valider avant publication.

## À fournir par le cabinet avant la mise en ligne

1. **Portrait de Moustapha DIOUF.** Ceux de Mody NDIAYE et de Mamadou THIANDOUM sont en place (`src/assets/founders/*.webp`). Déposer le sien dans le même dossier sous le nom `moustapha-diouf` (jpg, webp, png ou avif) : il est pris en compte automatiquement ; sans photo, un monogramme s'affiche. Recadrer la photo pour que le visage soit au centre horizontal et vers le quart supérieur : la colonne se recentre toujours sur le milieu de l'image, au repos comme pendant le survol.
2. **Profil de Moustapha DIOUF.** Les documents ne le détaillent pas ; le site affiche « Parcours détaillé à paraître ». Compléter les champs `summary`, `career`, `expertise`, `qualifications` et `languages` dans `src/content/fr.ts` et `src/content/en.ts`, sur le modèle des deux autres associés.
3. **Adresse de contact.** Remplacer `contact@secure-perf.example` dans `src/config.ts`. Un numéro de téléphone ou une adresse postale demanderait une ligne de plus dans `contact.details` (types, deux fichiers de contenu et `src/components/sections/Contact.tsx`).
4. **Nom de domaine.** Une fois connu, passer en URL absolues `og:image` dans `index.html` et `en/index.html`, et ajouter les balises `<link rel="alternate" hreflang="fr|en">`.
5. **Budgets.** S'ils sont validés, ils peuvent être ajoutés au catalogue (`catalogue.practices[].services[]`).

Tous les textes sont dans `src/content/fr.ts` et `src/content/en.ts`, avec la même structure (types dans `src/content/types.ts`).

## Repères techniques

- Vite, React 19, TypeScript, Tailwind CSS 4.
- GSAP (animation du logo, lectures au défilement), Motion (ouvertures, menu mobile), Lenis (défilement doux, ordinateur seulement).
- three.js avec React Three Fiber et drei pour les objets métalliques, chargés à part et mis en pause hors de l'écran. Repli statique si WebGL est indisponible.
- Identité monochrome (encre, graphite, acier, argent, os, papier) relevée d'une seule couleur, l'aurore (`--aurora` dans `src/styles.css`), là où la première version avait de l'orange : reflets des objets 3D, trait du logo à l'ouverture, repères de navigation, contour de l'étape active de la méthode, contours et ombres des cartes, lumières diffuses, puces. L'aurore ne colore jamais le texte : elle reste sur les contours, les filets et les ombres.
- Carrousel des offres (`src/components/offers/`) : données (`data.ts`), géométrie de l'anneau (`ringLayout.ts`), rotation (`useRing.ts`, une seule valeur partagée, élan amorti par Motion) et rendu des cartes (`OfferCard.tsx`) sont séparés.
- Objets 3D (`src/components/three/`) : tous suivent le même principe que le logo extrudé, un contour poli qui ressort et un plateau satiné en retrait avec les détails en relief (`relief.ts`). Chacun a sa propre petite zone de rendu, active seulement quand il est à l'écran. Pour en voir un seul : `npm run dev`, puis `/tools/icons.html?kind=conseil|formation|recherche|mission|vision` ; `node scripts/render-icons.cjs <dossier>` en fait des images.
- Alias `@/` vers `src/` (Vite et TypeScript), la convention des composants shadcn ; les composants génériques vont dans `src/components/ui/`.
- Préférence « réduire les animations » respectée : tout le contenu est visible d'emblée, le carrousel change de carte sans glisser.
- Sur téléphone : barre de navigation basse avec section courante et progression de lecture, menu plein écran, bandes métiers activées au défilement, parcours des fondateurs dépliables.

## Compétences de conception

Le site a été conçu avec Taste Skill, Impeccable et UI Skills. Pour les réinstaller dans `.claude/skills/` (dossier ignoré par git) :

```bash
bash scripts/install-design-skills.sh
```
