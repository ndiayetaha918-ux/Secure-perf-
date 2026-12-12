# SECURE PERF · site web

Site bilingue (français à la racine, anglais sous `/en/`) du cabinet SECURE PERF : conseil, formation et recherche en sécurité.

## Lancer le site

Node 22 (ou 20.19 et plus).

```bash
npm install
npm run dev        # serveur de développement : http://localhost:5173 (FR) et /en/ (EN)
npm run build      # vérification TypeScript puis build statique dans dist/
npm run preview    # sert le build : http://localhost:4173
```

Le dossier `dist/` est un site statique (chemins relatifs). Le formulaire de contact, lui, s'appuie sur Netlify Forms : il n'envoie de messages qu'une fois le site hébergé chez Netlify (voir ci-dessous).

## Mettre en ligne (Netlify, domaine chez LWS)

### 1. Déployer

Le fichier `netlify.toml` contient tout le réglage : Netlify lance `npm run build` et publie `dist/`.

- **Depuis un dépôt GitHub (recommandé)** : dans Netlify, *Add new project → Import an existing project*, choisir le dépôt ; les réglages de build sont repris de `netlify.toml`. Chaque mise à jour du dépôt redéploie le site.
- **Sans dépôt** : lancer `npm install` puis `npm run build` sur un ordinateur, puis glisser le dossier `dist/` dans la page *Deploys* du projet Netlify.

### 2. Recevoir les demandes du formulaire

Le formulaire envoie chaque demande à Netlify Forms (nom du formulaire : `contact`), qui la conserve dans le tableau de bord et la transmet par e-mail.

1. Dans Netlify, ouvrir *Forms* et cliquer sur *Enable form detection*, puis redéployer le site une fois : le formulaire `contact` apparaît dans la liste.
2. Dans les réglages des notifications de formulaire (*Project configuration → Notifications → Emails and webhooks → Form submission notifications*), ajouter une notification *Email notification* par adresse, pour le formulaire `contact` :
   - contact@secureperf.com
   - mamadou.thiandoum@secureperf.com
   - mody.ndiaye@secureperf.com
   - moustaphadiouf@secureperf.com
3. Netlify envoie un e-mail de confirmation aux adresses qui ne sont pas membres de l'équipe Netlify : chaque destinataire doit cliquer sur le lien reçu pour que les notifications commencent.
4. Faire un essai depuis le site en ligne et vérifier la réception (et le dossier indésirables).

Une demande porte un objet du type « Demande d'échange · Formation · Organisation ». Un champ piège invisible (`bot-field`) écarte les robots. Si l'envoi échoue, ou si le site est ouvert ailleurs que chez Netlify, le visiteur voit l'adresse contact@secureperf.com et un lien qui ouvre sa messagerie avec la demande déjà rédigée, adressée aux quatre adresses (liste dans `src/config.ts`).

Les noms de menus Netlify peuvent varier légèrement selon les mises à jour de leur interface.

### 3. Relier le domaine secureperf.com (LWS)

1. Dans Netlify : *Domain management → Add a domain*, saisir `secureperf.com` (Netlify ajoute aussi `www.secureperf.com`).
2. Dans l'espace client LWS, zone DNS du domaine, faire pointer le domaine vers Netlify avec les valeurs que Netlify affiche (en général un enregistrement A pour `secureperf.com` et un CNAME `www` vers l'adresse `….netlify.app` du projet), et supprimer les anciens enregistrements A/AAAA ou CNAME de la page par défaut de LWS. **Ne pas toucher aux enregistrements MX, SPF ou DKIM** : ce sont eux qui font fonctionner les boîtes e-mail @secureperf.com.
3. Choisir `secureperf.com` comme domaine principal dans Netlify et attendre le certificat HTTPS (automatique, quelques minutes à quelques heures après la propagation DNS).

L'adresse du site est écrite une seule fois, dans `.env` (`VITE_SITE_URL`) : elle sert aux balises de partage, au lien canonique, aux données structurées, à `robots.txt` et à `sitemap.xml`. Si le domaine principal devient `www.secureperf.com`, la changer là et redéployer.

### Ce que voient Google et les aperçus de lien

Chaque page porte son titre, une description courte du cabinet, une image d'aperçu (`public/og.jpg` en français, `public/og-en.jpg` en anglais, 1200 × 630), le lien vers l'autre langue (`hreflang`) et une fiche Organisation (schema.org). Une fois le domaine relié, Google remplace la page par défaut de LWS à son prochain passage ; pour l'accélérer, déclarer le site et `https://secureperf.com/sitemap.xml` dans Google Search Console. Les applications de messagerie gardent parfois l'ancien aperçu en cache quelques jours (LinkedIn : *Post Inspector* ; Facebook et WhatsApp : *Sharing Debugger* pour le rafraîchir).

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
| Contact | Formulaire envoyé par Netlify Forms aux quatre adresses du cabinet ; en cas d'échec, la messagerie du visiteur s'ouvre avec la demande déjà rédigée. |

Les budgets indicatifs du catalogue ne sont pas publiés : le document précise qu'ils restent à valider avant publication.

## Encore possible

1. **Budgets.** S'ils sont validés, ils peuvent être ajoutés au catalogue (`catalogue.practices[].services[]`).

Tous les textes sont dans `src/content/fr.ts` et `src/content/en.ts`, avec la même structure (types dans `src/content/types.ts`).

## Repères techniques

- Vite, React 19, TypeScript, Tailwind CSS 4.
- GSAP (animation du logo, lectures au défilement), Motion (ouvertures, menu mobile), Lenis (défilement doux, ordinateur seulement).
- three.js avec React Three Fiber et drei pour les objets métalliques, chargés à part et mis en pause hors de l'écran. Repli statique si WebGL est indisponible.
- Identité monochrome (encre, graphite, acier, argent, os, papier) relevée d'une seule couleur, l'aurore (`--aurora` dans `src/styles.css`), là où la première version avait de l'orange : reflets des objets 3D, trait du logo à l'ouverture, repères de navigation, contour de l'étape active de la méthode, contours et ombres des cartes, lumières diffuses, puces. L'aurore ne colore jamais le texte : elle reste sur les contours, les filets et les ombres.
- Carrousel des offres (`src/components/offers/`) : données (`data.ts`), géométrie de l'anneau (`ringLayout.ts`), rotation (`useRing.ts`, une seule valeur partagée, élan amorti par Motion) et rendu des cartes (`OfferCard.tsx`) sont séparés.
- Objets 3D (`src/components/three/`) : tous suivent le même principe que le logo extrudé, un contour poli qui ressort et un plateau satiné en retrait avec les détails en relief (`relief.ts`). Chacun a sa propre petite zone de rendu, active seulement quand il est à l'écran. Pour en voir un seul : `npm run dev`, puis `/tools/icons.html?kind=conseil|formation|recherche|mission|vision` ; `node scripts/render-icons.cjs <dossier>` en fait des images.
- Alias `@/` vers `src/` (Vite et TypeScript), la convention des composants shadcn ; les composants génériques vont dans `src/components/ui/`.
- Performance : les polices principales sont préchargées et l'ouverture attend qu'elles soient là (aucun saut de mise en page au chargement) ; le code 3D n'est téléchargé qu'à l'approche de la première section qui en contient ; chaque objet ne s'anime que lorsqu'il est à l'écran ; les fichiers versionnés sont mis en cache un an (`netlify.toml`).
- Préférence « réduire les animations » respectée : tout le contenu est visible d'emblée, le carrousel change de carte sans glisser.
- Sur téléphone : barre de navigation basse avec section courante et progression de lecture, menu plein écran, bandes métiers activées au défilement, parcours des fondateurs dépliables.

## Compétences de conception

Le site a été conçu avec Taste Skill, Impeccable et UI Skills. Pour les réinstaller dans `.claude/skills/` (dossier ignoré par git) :

```bash
bash scripts/install-design-skills.sh
```
