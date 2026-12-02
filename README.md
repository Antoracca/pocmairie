# Mairie Connect — portail citoyen de Bangui et de Bimbo (POC)

Démonstrateur destiné à la Mairie de Bangui : un portail qui relie les citoyens à leur mairie pour toutes les démarches. Toutes les données sont **simulées** et stockées dans le navigateur (aucun serveur).

## Lancer

```powershell
npm install
npm run dev        # http://localhost:4321
npm run build      # site statique dans dist/
npm run preview    # sert dist/
```

**Compte de démonstration :** téléphone `72000000`, mot de passe `demo2026`. Ce compte est créé par le jeu de données de `src/lib/store.ts` ; le bouton « Remplir » de la page de connexion complète les champs. Lors de l'inscription, le code reçu « par SMS » s'affiche dans une notification (`000000` fonctionne aussi). Le lien « Réinitialiser la démo », en pied de page, remet les données à zéro.

## Scénario de démo conseillé (sur téléphone)

1. **Accueil** : écran de chargement avec le logo, recherche, démarches populaires, la Maire, les services à venir.
2. **Connexion** avec le compte démo. L'espace citoyen affiche une pièce à compléter et un document prêt.
3. **Démarches → Copie intégrale d'acte de naissance → Commencer**. Le formulaire est pré-rempli. Ajouter une pièce (« Exemple (démo) »), payer par Orange Money (paiement simulé), puis envoyer. On obtient un reçu, un QR code et un numéro de dossier.
4. **Suivi** : sur le dossier, cliquer sur « Étape suivante » pour simuler le travail de l'agent. Une notification SMS est générée à chaque étape.
5. **Vérifier un document** : `/verifier`, code `BG-2026-018243`.
6. **Carte** : 9 arrondissements, environ 260 quartiers, recherche de quartier, « Me localiser ».
7. **Signaler** un dépôt d'ordures avec sa position.
8. **Bascule Bangui ↔ Bimbo** en touchant le nom de la commune dans l'en-tête.
9. **/vision** : l'argumentaire pour la Maire (constat, piliers, feuille de route, financement).

## Pages

| Page | Contenu |
|---|---|
| `/` | Accueil, mot et priorités de la Maire, catégories, services à venir |
| `/services`, `/services/[id]` | 63 démarches : pièces à fournir, coût, délai, service compétent, source |
| `/demarche/[id]` | Formulaire en 5 étapes (49 démarches disponibles en ligne) |
| `/suivi`, `/verifier` | Suivi par numéro de dossier, vérification de document par QR code |
| `/connexion`, `/inscription` | Connexion par téléphone et mot de passe, inscription avec code SMS simulé |
| `/mon-espace` (+ `/demande`, `/notifications`) | Demandes, documents, rendez-vous, signalements, profil |
| `/carte` | Leaflet + OpenStreetMap : limites d'arrondissement OCHA 2018, quartiers, lieux d'intérêt |
| `/signaler`, `/rendez-vous` | Signalements géolocalisés avec soutiens, prise de rendez-vous par créneau |
| `/mairie`, `/actualites` | Élus, adjoints, 9 arrondissements, historique, contacts, réseaux sociaux |
| `/vision` | Proposition à la Maire |

## Choix techniques

- **Astro 7 + Svelte 5 (îlots)** : pages pré-générées, JavaScript chargé seulement là où il sert. Une page pèse 45 à 58 Ko compressés, plus la police Inter (47 Ko, une seule fois puis mise en cache).
- **Hors ligne** : service worker (`public/sw.js`), manifeste d'application installable, brouillons de formulaire sauvegardés, bandeau « hors connexion ».
- **Leaflet** (42 Ko) chargé uniquement sur la carte et la page de signalement ; données de carte dans `public/data/carte.json` (44 Ko), régénérables avec `node scripts/build-carte.cjs`.
- **Design** : interprétation du langage Stripe (`docs/DESIGN-stripe.md`, récupéré sur getdesign.md), adaptée aux couleurs du drapeau centrafricain.
- **Back-end simulé** : `src/lib/store.ts` expose la même API que la future API REST ; il suffira de remplacer ce fichier.

## Recherche (docs/research/)

- `elus-et-organisation.md`, `elus.json` : Maire, adjoints, arrondissements, historique, réseaux sociaux.
- `services-et-benchmark.md`, `services.json` : 63 démarches, benchmark (Irembo, eCitizen, Watiqa…), KPIs, financeurs, feuille de route.
- `geographie.md`, `quartiers.json`, `arrondissements.geojson` : quartiers, lieux d'intérêt, limites.

## À valider par la Mairie avant toute mise en production

- **Tarifs** : aucune grille officielle n'est publiée. Les montants marqués « indicatif (démo) » sont des estimations.
- **Bimbo** : le nom du maire (Armand-Rock Souabiti) n'est confirmé par aucune source officielle ; adjoints et contacts introuvables.
- **Bangui** : prénom du 1er adjoint (variante « Ghislain Rolly Beya »), maintien en poste du secrétaire général, maires des 2e et 3e arrondissements, adresse, téléphone et horaires de l'Hôtel de ville, caractère officiel des pages Facebook et X.
- **Photos** : ce sont des photos de presse (ACAP, Centrafrique Infos…). Il faut l'autorisation de la mairie ou des médias avant publication.
- **Carte** : le 9e arrondissement (Landja-Mboko, créé en 2021) n'a pas de limites publiées. Les quartiers du 7e sont incomplets.
