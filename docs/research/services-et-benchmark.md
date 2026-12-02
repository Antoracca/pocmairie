# Portail citoyen numérique – Mairie de Bangui & commune de Bimbo
## Recherche : démarches municipales en RCA, benchmark de portails, fonctionnalités, KPIs, financement

*Recherche documentaire réalisée le 2 décembre 2026. Données structurées associées : [`services.json`](./services.json) (63 démarches).*

> **Règle de lecture.** Chaque chiffre est suivi de sa source. Quand aucune source publique n'a été trouvée, la valeur est marquée **« indicatif »** : c'est une hypothèse de travail pour le POC, à faire valider par les services municipaux (grille tarifaire votée en conseil). Aucune source n'a été inventée ; les lacunes sont listées en section 8.

---

## 0. Résumé exécutif

1. **L'état civil est le cœur du besoin.** En RCA, 55 % des enfants de moins de 5 ans n'étaient pas enregistrés à la naissance (MICS-6, 2019, cité par l'UNICEF en 2025). Le délai légal de déclaration n'est que d'**un mois** (Code de la famille de 1997, art. 134) ; au-delà, il faut un **jugement supplétif** du Tribunal de grande instance, qui coûte environ **10 800 FCFA tout compris à Bangui** (NRC 2018). Un portail qui facilite la déclaration dans le délai (pré-déclaration depuis la maternité, rappels SMS) a un impact direct.
2. **Les tarifs ne sont ni harmonisés ni affichés.** Les communes fixent elles-mêmes le prix des actes (1 000 à 2 000 FCFA selon les communes) et ces tarifs ne sont pas affichés en mairie (ASF 2017). Publier une grille officielle et encaisser par Mobile Money avec reçu numérique est le levier « transparence + recettes » le plus simple à démontrer.
3. **Le contexte institutionnel est favorable et récent.** Loi n°20.008 du 7 avril 2020 sur les collectivités territoriales ; politique nationale de décentralisation (PND-DT) remise le 12 avril 2024 ; trois outils opérationnels de décentralisation validés avec le PNUD le 10 juillet 2026 ; **première maire de Bangui élue par le conseil municipal depuis 1988, Prisca Roseline Mano (juin 2026)**.
4. **Le numérique reste très contraint.** Environ 12 % d'internautes (670 000), 2,49 millions de connexions mobiles (44,8 % de la population), 2G/3G couvrant environ 60 % de la population, 4G lancée en 2025 ; la RCA est **193e sur 193** à l'indice EGDI de l'ONU. ⇒ Il faut un service **multicanal** : USSD/SMS d'abord, PWA légère hors ligne ensuite, guichet assisté en mairie.
5. **Un portail national est en train d'émerger.** Le « portail Gouvernemental Centralisé » (financé par la Banque mondiale, Projet de gouvernance du secteur public, annoncé le 10/12/2025) et un portail national de services lancé le 14/10/2026 (casier judiciaire, certificat de nationalité, etc.). Le portail municipal doit être **interopérable** avec ces briques, pas concurrent.
6. **Modèles à reprendre :** Irembo (Rwanda : USSD `*909#`, Mobile Money, agents, certificats vérifiables par QR code), eCitizen (Kenya : un seul numéro de paiement pour toutes les recettes), Watiqa / Rokhas / Chikaya (Maroc : commande d'actes, urbanisme en ligne, réclamations), Bénin (actes sécurisés ANIP acceptés sans légalisation), Côte d'Ivoire (déclaration des naissances depuis les centres de santé, extrait avec certificat électronique de vérification).

---

## 1. Contexte centrafricain

### 1.1 Cadre juridique de l'état civil

| Élément | Contenu | Source |
|---|---|---|
| Texte de référence | Code de la famille, loi n°97.013 du 11 novembre 1997, livre I chap. IV (centres d'état civil, officiers, actes, registres, jugements supplétifs, reconstitution, rectification) | ASF 2017 ; UNICEF CRVS (art. 148 cité pour le délai) |
| Délai de déclaration de naissance | **1 mois** (art. 134) ; prolongeable par décret présidentiel dans certaines circonscriptions | ASF 2017 ; NRC 2018 |
| Après le délai | Inscription seulement en vertu d'un **jugement du Tribunal de grande instance** du lieu de naissance (jugement « supplétif », art. 179) | ASF 2017 |
| Reconstitution / rectification | Art. 183 à 194, compétence du TGI ; art. 180 : retour à la commune natale pour transcription ; art. 190 : reconstitution de registres détruits sur requête du ministère public | ASF 2017 ; NRC 2018 |
| Qui peut déclarer | Père, mère, proche, personne ayant assisté à l'accouchement, médecin ou sage-femme (art. 137) | NRC 2018 |
| Nom de l'enfant | Selon le statut marital et la filiation (art. 69-70) | NRC 2018 |
| Chefs de village/quartier | Doivent déclarer les naissances au maire (ordonnance n°88.006 de 1988, art. 10) | NRC 2018 |
| Centres d'état civil | Chefs-lieux de commune = centres principaux (art. 103) ; centres secondaires créés par le ministre de l'Intérieur à la demande du conseil municipal (art. 104). « Sur le papier » : 176 centres principaux et 80 secondaires | ASF 2017 |
| Gratuité exceptionnelle | Décret n°14.228 de 2014 : actes gratuits pour les enfants nés entre décembre 2012 et décembre 2014 | NRC 2018 ; ASF 2017 |
| Registres | Deux volets seulement (souche + volet famille), aucune archive centrale ; paraphe par le TGI : 5 000 FCFA par registre, 10 000 FCFA pour les registres de jugements supplétifs | NRC 2018 |
| Certificat de nationalité | **Pas une démarche de mairie.** Code de la nationalité (loi 61.212 modifiée), art. 95 : « le juge de paix a seul qualité pour délivrer un certificat de nationalité » ; recours au ministre de la Justice (art. 98). En pratique : Tribunal de grande instance de Bangui (ex. certificat de 2012 annulé en 2025) | Code de la nationalité ; Tchadinfos 17/10/2025 |

### 1.2 Coûts observés (seuls chiffres sourcés trouvés)

| Acte | Montant | Lieu / année | Source |
|---|---|---|---|
| Acte de naissance | 1 500 FCFA | Bangui (2017) ; Ombella-M'Poko (2017) | ASF 2017 ; NRC 2018 |
| Acte de naissance | 1 000 FCFA (Kémo) – 2 000 FCFA (Berbérati) | 2017 | NRC 2018 ; ASF 2017 |
| Extraits / duplicatas | 1 000 – 1 500 FCFA | 2017 | NRC 2018 |
| Acte de naissance / décès / mariage / divorce | 1 500 / 500 / 10 000 / 40 000-50 000 FCFA | fiche mise à jour en 2024 | US SSA POMS (rév. 13/06/2024) |
| Jugement supplétif (tribunal) | 8 800 FCFA (NRC) ou 8 000 FCFA (ASF) à Bangui ; 5 800 à 7 800 FCFA en province | 2017 | NRC 2018 ; ASF 2017 |
| Transcription en mairie | 2 000 FCFA (Bangui) ; 3 000 FCFA (Berbérati) | 2017 | NRC 2018 ; ASF 2017 |
| Certificat d'âge apparent | 1 500 – 2 500 FCFA (Bangui) ; 1 000 FCFA (Berbérati) | 2017 | NRC 2018 ; ASF 2017 |
| Jugement de reconstitution (+ transcription) | 8 500 – 10 000 FCFA | 2017 | NRC 2018 |
| Avis de sortie de maternité | Gratuit à Bangui ; 500 FCFA en zone rurale (Kémo) | 2017 | NRC 2018 |
| « Procédure d'urgence » informelle | 4 000 FCFA (double du prix) | Berbérati 2017 | ASF 2017 |

Points clés pour le portail :
- **Les tarifs varient légalement d'une commune à l'autre** (fixés par chaque municipalité), alors que les frais de justice relèvent d'un tarif national de 2007 affiché au tribunal. **Les tarifs municipaux ne sont pas affichés** (ASF 2017). ⇒ Le portail doit publier la grille votée.
- Délais réels : les agents de Bangui annoncent 1 semaine pour un acte de naissance, mais les usagers se plaignent de délais nettement plus longs et de devoir revenir plusieurs fois (ASF 2017). ⇒ Le suivi de dossier par SMS répond directement à ce problème.
- **Bimbo et Bangui sont cités nommément** : à Bimbo, certains centres de santé ont un secrétaire qui porte régulièrement la liste des naissances à la mairie (bonne pratique à numériser) ; à Bangui, les parents doivent eux-mêmes aller à la mairie ; à Bangui, Bimbo et Sibut, l'acte doit être récupéré plus tard (NRC 2018).
- En 2017, NRC notait qu'à Bangui les mairies d'arrondissement n'avaient pas de service d'état civil, toute la ville dépendant de la mairie centrale. La campagne UE de 2025 fonctionne dans les 3e, 5e et 8e arrondissements, ce qui suggère une déconcentration partielle depuis : **à vérifier avec la Mairie.**

### 1.3 Situation et programmes en cours sur l'état civil

- **Taux d'enregistrement :** 61 % des moins de 5 ans enregistrés selon les données MICS citées par NRC (2010-2012), taux estimé en baisse après les crises ; **55 % non enregistrés** selon le MICS-6 de 2019 (UNICEF, 2025).
- **Programme UE–UNICEF–Gouvernement (août 2025, 4 ans)** : au moins 150 000 enfants, plus de 37 500 enregistrements supplémentaires par an, 500 000 parents sensibilisés, **135 centres de santé et 43 bureaux d'état civil** ; priorité **Bangui**, Bambari et Bouar. Leviers cités : **numérisation**, simplification, **interopérabilité santé ↔ état civil** (déclaration sur le lieu d'accouchement), gratuité.
- **Campagne UE (mise en œuvre CIVIPOL) avec le ministère de l'Administration du territoire, de la Décentralisation et du Développement local** : enregistrement gratuit des naissances hors délai lancé le 31/10/2025 dans les **3e, 5e et 8e arrondissements de Bangui** ; plus de **221 000 enfants** ont obtenu un acte, objectif de plus de 400 000 ; **14 mairies réhabilitées**, cartographie des centres d'état civil, formations, appui à la digitalisation (SEAE, mai 2026).
- **Contraintes structurelles :** sur 182 magistrats, 162 sont à Bangui, d'où des jugements quasi impossibles dans de nombreuses préfectures (NRC 2018) ; registres détruits pendant les crises ; falsification et corruption encouragées par la complexité (NRC 2018).
- **Bimbo :** le personnel de la mairie de Bimbo, non payé depuis environ un an, est en **grève depuis le 7 avril 2026**, rendant impossible la délivrance des actes (RFI/AllAfrica, 10/04/2026). Aucune information trouvée sur la reprise. Bimbo fait partie de la préfecture de Bangui depuis décembre 2020 (Wikipedia). ⇒ Un module de **recettes transparentes** est aussi un argument pour sécuriser la paie des agents.

### 1.4 Décentralisation

- **Loi n°20.008 du 7 avril 2020** portant organisation et fonctionnement des collectivités territoriales : cadre juridique de la décentralisation (compétences, ressources, moyens). Deux types de collectivités, **communes et régions** (Bulletin FrancoPaix, 2022). *Nous n'avons pas trouvé de texte intitulé « Code des collectivités territoriales » pour la RCA en 2020/2021 : la référence à citer semble être la loi 20.008 (à confirmer auprès du ministère).*
- **PND-DT** (Politique nationale de la décentralisation et du développement territorial) remise au Président le 12 avril 2024 ; **3 outils opérationnels** validés le 10 juillet 2026 avec le PNUD (renforcement des capacités des nouveaux élus prévu) (PNUD, 13/07/2026).
- Élections locales couplées aux élections générales de décembre 2025 ; **Prisca Roseline Mano**, élue par les conseillers municipaux, est la première maire de Bangui élue depuis 1988 (après près de 40 ans de maires nommés). Priorités annoncées : état des lieux, gestion efficace, soutien à l'initiative présidentielle de salubrité **« Kwa Ti Kodro »** (assainissement chaque samedi) (Afrique Sur 7, juin 2026).

### 1.5 Numérique, paiement mobile, langues

| Indicateur | Valeur | Source |
|---|---|---|
| Population | 5,56 M (oct. 2025) | DataReportal 2026 |
| Internautes | 670 000, soit **12,0 %** | DataReportal 2026 |
| Connexions mobiles | **2,49 M (44,8 %)** | DataReportal 2026 (GSMA Intelligence) |
| Utilisateurs de réseaux sociaux | 230 000 (4,1 %) | DataReportal 2026 |
| Couverture 2G/3G | environ 60 % de la population | GSMA MCI 2024, via Osiris (oct. 2026) |
| 4G | Orange (lancement 2025), Moov Africa 4G+ à Bangui (juillet 2025, 20 Mds FCFA), Telecel en déploiement | Osiris ; Ecomatin ; WeAreTech |
| E-gouvernement | **193e/193** (EGDI 0,0947 contre 0,4247 en moyenne africaine) ; dernier au Global Cybersecurity Index de l'UIT | Osiris, sept. 2026 ; UN DESA |

**Mobile Money – opérateurs actifs en RCA (vérifié) :**
- **Orange Money** (Orange Centrafrique, leader du marché mobile). En 2025, le gouvernement a ordonné à Orange d'annuler une hausse unilatérale des frais Orange Money, décidée après l'instauration d'une **taxe de 1 % sur les transactions financières électroniques** (Osiris).
- **Telecel Money** (Telecel Centrafrique), qui revendiquait début 2025 plus de 90 % du segment Mobile Money (chiffre de l'entreprise, non vérifié) ; environ 29 % du marché mobile (estimation).
- **Moov Africa** (environ 11 % du marché mobile à fin septembre 2025) : services de dépôt, retrait, transfert et paiement ; Moov Money interopérable via **GIMAC Pay** dans la CEMAC (annonce 2021). Pas de source spécifique trouvée sur le lancement de « Moov Money » à Bangui.
- **BGFI Mobile** (banque) récemment lancé.
- Le chiffre d'affaires cumulé des trois opérateurs s'élève à 69,6 Mds FCFA en 2025 (+10,8 %) (BEAC via Ecomatin).
- ⇒ Le portail doit être **multi-opérateurs** (Orange Money, Telecel Money, Moov Africa) via un agrégateur ou l'interopérabilité **GIMAC**, et afficher les frais avant paiement.

**Langues officielles : français et sango.** Le portail doit être bilingue, avec des formulaires et des messages SMS/USSD courts en sango et des pictogrammes (CEFAN, Université Laval ; IRCC Canada).

**Portails nationaux émergents :**
- **« Gouvernemental Centralisé »**, annoncé le 10/12/2025 : point d'entrée unique, démarches en ligne, **suivi des demandes et réclamations**, textes réglementaires. Pilotage par le ministère des Finances, réalisation EY Tunisie / Medianet, financement **Banque mondiale (Projet de gouvernance du secteur public)**. Extensions prévues : santé, éducation, fiscalité (Osiris, 11/12/2025).
- **Portail national lancé le 14/10/2026** : transports (permis), justice (**casier judiciaire, certificat de nationalité**), éducation, santé (rendez-vous)… (Osiris, 15/10/2026). Il s'agit peut-être de la même plateforme : **à vérifier.**
- **CARDIP** (Programme régional d'intégration numérique en Afrique centrale, Banque mondiale) : composante RCA prévue en **avril 2027**, qui inclut interopérabilité, paiement numérique, identité numérique et services publics en ligne (Osiris, 15/09/2026).

---

## 2. Catalogue des démarches municipales (synthèse)

Le détail (pièces, délais, coûts, service, public, source) est dans **`services.json`** : **63 démarches**, dont 49 marquées `disponible` et 14 `bientot` (présence physique forte ou compétence d'un tribunal).

| Catégorie | Nb | Démarches |
|---|---|---|
| **État civil** | 24 | déclaration de naissance ; copie intégrale ; extrait ; duplicata (souche existante) ; jugement supplétif* ; transcription de jugement ; reconstitution* ; rectification* ; certificat d'âge apparent* (hôpital) ; reconnaissance d'enfant* ; dépôt du dossier de mariage et bans ; célébration du mariage* ; copie d'acte de mariage ; déclaration de décès ; copie d'acte de décès ; certificat de vie* ; certificat de résidence ; certificat de célibat ; certificat de non-remariage ; certificat de vie et charge ; autorisation parentale ; légalisation de signature ; certification conforme ; certificat de nationalité* (orientation vers le tribunal) |
| **Urbanisme** | 7 | permis de construire ; certificat d'urbanisme ; permis de démolir ; alignement/nivellement ; conformité des travaux* ; attribution/occupation d'un terrain communal* ; attestation d'adresse (adressage) |
| **Fiscalité / recettes** | 7 | patente ; droits de place au marché ; location d'étal ou de boutique ; enseignes et publicité ; redevance d'enlèvement des ordures ; occupation du domaine public ; paiement de tout avis de recette |
| **Transport** | 3 | enregistrement municipal des taxis-motos ; badge de conducteur ; vignette/taxe de stationnement des taxis, motos et bus |
| **Hygiène & salubrité** | 5 | signalement de dépôt d'ordures (Kwa Ti Kodro) ; abonnement à la pré-collecte ; certificat d'hygiène d'établissement* ; abattoir/inspection des viandes* ; vidange/curage |
| **Événements & funéraire** | 6 | déclaration de manifestation ; occupation de la rue pour deuil ou fête familiale ; réservation de salle ; permis d'inhumer/concession ; exhumation* ; transport de corps |
| **Social** | 2 | certificat d'indigence ; demande d'aide sociale |
| **Commerce** | 4 | déclaration d'ouverture d'activité ; débit de boissons* ; vendeur ambulant ; kiosque/conteneur |
| **Autre** | 5 | signalement voirie/éclairage ; attestation de siège d'association ; rendez-vous ; réclamation/audience ; accès aux délibérations, tarifs et budget |

\* = `bientot`.

**À ne pas présenter comme des démarches de mairie** (mais à orienter depuis le portail) : certificat de nationalité (juge/TGI) ; jugements supplétifs, de reconstitution et de rectification (TGI, la mairie ne fait que transcrire) ; certificat d'âge apparent (hôpital) ; reconnaissance légale d'une association (administration d'État) ; carte nationale d'identité et passeport (État). Pour la **patente**, l'assiette relève du Code général des impôts : la part communale et le circuit de recouvrement sont **à confirmer avec la DGID**.

**Taxis-motos :** la Mairie de Bangui a autorisé à titre provisoire une activité jusque-là informelle, dans l'attente d'une réglementation (Afrik.com, article non daté). Des vols de motos par empoisonnement des conducteurs ont été signalés en 2025 (RFI/AllAfrica) : l'identification des conducteurs (badge avec QR) est aussi un argument de sécurité. Aucun tarif municipal n'a été trouvé (à titre de comparaison, Bocanda en Côte d'Ivoire applique 10 000 FCFA par trimestre).

**Marchés :** marchés Central, PK5 et Pétévo cités par REACH ; aucun barème de droits de place trouvé pour Bangui. Comparaisons : Douala, 100 à 500 FCFA par jour pour les vendeurs occasionnels ; N'Djamena, plafond de 2 500 FCFA/m², dont la hausse à 5 000 FCFA/m² a provoqué la fermeture des marchés en juin 2026. **Toute hausse doit être concertée.**

---

## 3. Benchmark des portails

### 3.1 Tableau comparatif

Légende : ✅ confirmé par une source ; ◐ partiel ou pilote ; — non trouvé / non applicable.

| Portail | Compte citoyen | Suivi de dossier | SMS / notifications | Paiement mobile | RDV | Signalements | Carte | Doc vérifiable (QR/certificat) | USSD | Hors ligne / assisté | Multilingue |
|---|---|---|---|---|---|---|---|---|---|---|---|
| service-public.fr + ANTS (France) | ✅ (FranceConnect) | ✅ | ✅ (e-mail) | — (carte) | ✅ (RDV en mairie après pré-demande ANTS) | — | — | ◐ | — | ✅ (France Services) | ◐ |
| **Irembo (Rwanda)** | ✅ | ✅ | ✅ | ✅ Mobile Money = 1er moyen | ◐ | — | — | ✅ QR sur e-certificat | ✅ `*909#` | ✅ réseau d'agents | ✅ (rw/en/fr) |
| **eCitizen (Kenya)** | ✅ (SSO) | ✅ | ✅ | ✅ paybill unique **222222** (M-Pesa) | ◐ | — | — | ◐ | ◐ | ✅ Huduma Centres | ◐ |
| Sénégal (senegalservices.sn / e-senegal.sn) | ✅ (e-senegal) | ✅ | — | ◐ | — | — | — | — | — | — | ◐ |
| Côte d'Ivoire (servicepublic.gouv.ci / ONECI) | ✅ | ◐ | — | ◐ | — | — | — | ✅ certificat électronique de vérification | — | ✅ enregistrement mobile en centre de santé | — |
| Bénin (service-public.bj / ANIP) | ✅ | ✅ | — | ✅ paiement en ligne | — | — | — | ✅ vérification d'authenticité (app ANIP BJ) | — | ✅ guichets ANIP en mairie | — |
| Cameroun (BUNEC / SIGEC) | ◐ | — | — | ✅ via tresorpublic.cm | — | — | — | ✅ certificat électronique (annoncé) | — | ✅ | — |
| Maroc (watiqa / rokhas / chikaya) | ✅ | ✅ | ✅ | ◐ | — | ✅ Chikaya | — | — | — | ✅ centre d'appel 3737 | ✅ (ar/fr) |
| Togo (service-public.gouv.tg) | ✅ (compte national SSO) | ✅ | — | ◐ | — | — | — | — | — | — | — |
| Gabon (Gabon Connect) | ◐ (en déploiement) | — | — | ◐ TrésorPay | — | — | — | — | — | — | ◐ chatbot « Missamou » |
| Kigali (BPMIS → Kubaka) | ✅ | ✅ | ✅ | ✅ via Irembo | — | — | — | — | — | ✅ One Stop Center | — |

### 3.2 Fiches

**France – service-public.fr / ANTS.** Référence en matière de **fiches démarches** (« qui, quoi, combien, où »), de formulaires et de redirection vers le bon service ; identification unique **FranceConnect** ; modèle **pré-demande en ligne + rendez-vous au guichet** (ANTS pour CNI et passeport), adapté aux démarches qui exigent une présence physique (biométrie, comparution). *À reprendre :* le format des fiches (pièces, coût, délai, « qui peut demander ») et le parcours « pré-demande + RDV » pour les certificats de vie, mariages et légalisations.

**Rwanda – Irembo.** Portail unique accessible sur le web, une application et en **USSD `*909#`** pour les téléphones basiques, lancé parce que l'usage d'internet était faible. Environ 223 services gouvernementaux numérisés (RISA via Cenfri, 2024 ; d'autres sources citent plus de 240). Le **Mobile Money est le premier moyen de paiement**, et des **agents** accompagnent les citoyens et paient pour eux. Plus de 25 millions de demandes traitées pour plus de 300 Mds RWF (selon une revue de TechNext). **Les e-certificats portent un QR code** : on le scanne, ou on saisit le numéro de demande sur irembo.gov.rw, pour vérifier l'authenticité. Irembo reconnaissait en 2018 que certaines institutions refusaient les e-certificats faute de pouvoir les vérifier. Le système de permis de construire de Kigali (BPMIS) est intégré au paiement Irembo. *À reprendre :* USSD, réseau d'agents rémunérés à la transaction, QR de vérification, paiement unifié.

**Kenya – eCitizen.** Point d'entrée unique et **numéro de paiement unique (paybill 222222)** utilisé pour plus de 16 000 services (Nation) ; obligation progressive pour les administrations de passer par eCitizen. Guichets physiques Huduma Centres pour l'assistance. *À reprendre :* **un seul numéro marchand « Mairie de Bangui »** pour toutes les recettes, avec une référence de dossier : traçabilité totale des encaissements.

**Sénégal.** Deux plateformes : **senegalservices.sn**, portail d'information qui recense environ 750 procédures documentées (dont 80 en cours de mise à jour), et **e-senegal.sn** (2026), guichet de dépôt en ligne (web + application iOS/Android) : casier judiciaire (juridictions pilotes), certificat de nationalité, extrait de naissance, NINEA. Toutes les communes n'étaient pas encore couvertes. *À reprendre :* séparer le **catalogue informatif** (rapide à livrer, utile même sans réseau fiable) du **dépôt en ligne** (progressif, commune par commune).

**Côte d'Ivoire.** servicepublic.gouv.ci fournit des fiches démarches détaillées (dont l'extrait et la copie intégrale d'acte de naissance, avec délai annoncé de 5 jours ouvrés maximum pour certaines démarches en mairie). L'**ONECI** a présenté aux officiers d'état civil, en octobre 2026, une plateforme de demande et d'obtention en ligne des actes de naissance, de mariage et de décès, adossée au **Registre national des personnes physiques**. L'extrait est protégé par un **certificat électronique de vérification** contrôlable par une école, une administration ou une ambassade. Autres chantiers : CityWeb (gestion informatisée de l'état civil), numérisation des registres, **déclaration de naissance depuis le centre de santé** via l'enregistrement mobile (2023). La généralisation dans les mairies n'est pas encore achevée. *À reprendre :* la **déclaration à la maternité**, priorité aussi pour l'UNICEF en RCA.

**Bénin – service-public.bj / ANIP.** Depuis le 26 mai 2021, les **actes de naissance sécurisés** peuvent être demandés sur service-public.bj ou sur eservices.anip.bj, puis téléchargés ou retirés en mairie. L'application ANIP BJ permet de retrouver son numéro personnel d'identification (NPI), de **vérifier l'authenticité** d'un document et de payer. Les documents sécurisés ANIP sont **acceptés sans légalisation** (par ex. par la CNSS). Points faibles signalés : paiements effectués mais documents non téléchargeables lors de pannes, faute de support en ligne fiable. *À reprendre :* document numérique vérifiable qui **supprime la légalisation** ; *à éviter :* l'absence de remboursement automatique et de support en cas d'échec de paiement.

**Cameroun – BUNEC.** Système intégré de gestion de l'état civil (**SIGEC**, BUNEC/MINDDEVEL) ; actes informatisés (Dschang) ; dans l'Extrême-Nord, l'acte numérique est disponible en moins de 24 h si la déclaration est correcte (PNUD). Frais payables sur **tresorpublic.cm** ; extrait avec certificat électronique de vérification annoncé. L'État recherche environ 91 M USD pour numériser l'état civil (Financial Afrik, sept. 2026). Aucune démarche en ligne propre à la mairie de Douala n'a été trouvée.

**Maroc.** **Watiqa.ma** : commande en ligne d'extraits ou de copies intégrales d'actes de naissance, livrés par courrier recommandé suivi (tarifs et délais variables selon les sources). **Rokhas.ma** : guichet numérique des **autorisations d'urbanisme et économiques**, pilote à Casablanca puis généralisé (en 2025, seul le paiement des taxes exigeait encore un déplacement). **Chikaya.ma** (janvier 2018) : portail national des **réclamations**, avec suivi, sur le web, une application et le centre d'appel 3737. *À reprendre :* le modèle Rokhas pour le permis de construire (circuit multi-services avec délais opposables) et Chikaya pour les réclamations.

**Togo – service-public.gouv.tg.** Portail d'information en 2017, démarches en ligne à partir de 2022 (passeport, titre de séjour, raccordement électrique), **101 services** en ligne fin 2025 ; **demande de copies d'actes d'état civil en pilote dans 5 communes** ; compte national unique réutilisé par d'autres plateformes (ex. ARCEP). *À reprendre :* le pilote limité à quelques communes avant extension, et le **SSO national**.

**Gabon – Gabon Connect.** Guichet unique lancé en mars 2026, six services au départ, déploiement complet prévu en décembre 2027 ; catalogue national des services alimenté par chaque ministère ; ordonnance donnant un statut juridique à l'e-administration ; TrésorPay (encaissement) ; chatbot administratif « Missamou » (2025). *À reprendre :* le **catalogue des services** comme socle et le cadre juridique de l'acte électronique.

**Villes.** **Kigali** : permis de construire en ligne (CPMIS → BPMIS → **Kubaka/BPMIS 2.0**), suivi en ligne, facture payée via Irembo ; 21 jours au One Stop Center de Kigali et 30 jours dans les autres districts. **Abidjan, Dakar, Douala** : nos recherches n'ont pas trouvé de portail municipal transactionnel documenté. Les services municipaux passent par les portails nationaux (servicepublic.gouv.ci, e-senegal.sn, BUNEC). Ce constat est à confirmer, mais Bangui pourrait se positionner comme **l'un des premiers portails municipaux transactionnels d'Afrique centrale**.

### 3.3 Idées à reprendre (priorisées pour Bangui/Bimbo)

1. **Catalogue public des démarches** (fiches FR/sango, tarifs officiels, pièces) : rapide, peu coûteux, anti-corruption (service-public.fr, senegalservices.sn).
2. **Numéro de dossier unique + suivi SMS** (eCitizen, Irembo, Chikaya).
3. **Paiement Mobile Money multi-opérateurs sur un numéro marchand unique**, avec reçu numérique (eCitizen 222222, Irembo).
4. **USSD** pour consulter un dossier, payer et commander un extrait (Irembo `*909#`).
5. **Documents à QR code vérifiables** en ligne et par SMS (Irembo, Bénin, Côte d'Ivoire).
6. **Agents et guichet assisté** : agents en mairie d'arrondissement, chefs de quartier, secrétaires des maternités (Irembo agents, Huduma, l'exemple de Bimbo).
7. **Déclaration de naissance depuis la maternité** (Côte d'Ivoire ; priorité UNICEF RCA).
8. **Urbanisme en ligne avec délais affichés** (Rokhas, Kubaka).
9. **Réclamations et signalements géolocalisés** (Chikaya ; « Kwa Ti Kodro »).
10. **Pilote sur quelques communes ou arrondissements, puis extension** (Togo, Sénégal).

---

## 4. Fonctionnalités recommandées

### 4.1 Contraintes de conception (réseau faible, faible équipement)

- **Budget de page < 100 Ko** (HTML rendu côté serveur, CSS minimal, aucune police externe obligatoire, images compressées en WebP/AVIF, aucun framework lourd côté client sur les pages publiques).
- **PWA hors ligne** : catalogue des démarches et formulaires mis en cache ; brouillons sauvegardés localement ; **file d'envoi** synchronisée au retour du réseau (Background Sync) ; écrans clairs « hors ligne / en attente d'envoi ».
- **USSD** (code court à négocier avec Orange, Telecel et Moov) : suivi de dossier, paiement, commande d'extrait, signalement simple, en menus de 5 à 7 choix maximum en français et en sango.
- **SMS** : accusé de réception, changements de statut, rappels de RDV, reçus de paiement, code de vérification ; **SMS entrant** pour vérifier un document (`VERIF <code>`).
- **Identification légère** : numéro de téléphone + OTP SMS (pas de mot de passe obligatoire) ; compte « famille » pour gérer les actes des enfants ; possibilité pour un agent de créer un dossier au nom d'un citoyen sans téléphone.
- **Bilingue FR/sango**, pictogrammes, lecture audio éventuelle des fiches (forte proportion de non-lecteurs).
- **Accessibilité** : contrastes, grandes cibles tactiles, fonctionnement sur Android d'entrée de gamme et navigateurs anciens (Opera Mini).
- **Données personnelles** : minimisation, chiffrement, journal des accès, hébergement maîtrisé ; s'aligner sur les textes nationaux et la Convention de l'UA (Malabo) (cadre national **à vérifier**).

### 4.2 Côté citoyen / entreprise / association

- Catalogue des démarches avec recherche, filtres par catégorie et par profil (citoyen, entreprise, association), fiches « pièces / coût / délai / service / où aller ».
- **Dépôt de demande en ligne** avec pièces jointes (photo prise au téléphone, compression automatique), ou **pré-demande + RDV** pour les démarches `bientot`.
- **Suivi de dossier** (numéro unique, statut, historique) sur le web, par USSD et par SMS.
- **Paiement** Orange Money, Telecel Money, Moov Africa (+ carte, + espèces au guichet avec reçu numérique) ; affichage des frais opérateur.
- **Documents numériques avec QR code** + page publique de vérification ; retrait au guichet ou téléchargement.
- **Prise de rendez-vous** (état civil, mariage, légalisation, urbanisme) avec rappels SMS.
- **Signalements géolocalisés** (ordures, voirie, éclairage, inondation) avec photo et suivi public sur carte.
- **Réclamations** et demandes d'audience, avec délai de réponse affiché.
- **Espace entreprise** : patente, taxes, enseignes, occupation du domaine public, historique des quittances.
- **Espace association** : attestation de siège, réservation de salle, déclaration de manifestation.
- **Annuaire et carte** des mairies d'arrondissement, centres d'état civil, marchés, cimetières (horaires, contacts).
- **Actualités et alertes** (campagnes gratuites d'enregistrement des naissances, Kwa Ti Kodro, inondations).

### 4.3 Côté agent administratif (back-office)

- **File de travail** par service et par arrondissement, priorités, SLA (délai cible) et alertes de retard.
- **Saisie assistée au guichet** (mode « agent » pour un citoyen sans smartphone), **fonctionnement hors ligne** au guichet avec synchronisation.
- **Vérification des pièces**, demande de compléments (SMS automatique au citoyen), validation à plusieurs niveaux (agent → chef de service → officier d'état civil).
- **Génération de documents** depuis des modèles officiels, numérotation, QR code, signature électronique simple (puis qualifiée).
- **Numérisation des registres** (photo/scan des souches + indexation) pour constituer progressivement un registre numérique et faciliter les duplicatas et reconstitutions.
- **Interface maternités / chefs de quartier** : liste des naissances transmise directement (bonne pratique observée à Bimbo).
- **Caisse et rapprochement** : chaque paiement Mobile Money est lié à un dossier ; encaissements au guichet avec reçu ; clôture journalière ; **aucune recette sans reçu numérique**.
- **Journal d'audit** non modifiable (qui a fait quoi, quand) ; gestion des rôles.
- **Tableau de bord du service** (dossiers reçus, traités, en retard, recettes).

### 4.4 Côté maire / tableau de bord de pilotage

- Vue synthétique : demandes par démarche, par arrondissement et par canal (web, USSD, guichet) ; délais moyens et retards ; satisfaction.
- **Recettes en temps réel** par type de taxe et par opérateur ; comparaison avec les prévisions budgétaires ; taux de recouvrement.
- **Carte des signalements** et taux de résolution (Kwa Ti Kodro).
- **Indicateurs d'état civil** : naissances déclarées dans le délai d'un mois vs hors délai, jugements transcrits, actes délivrés, comparaison avec les naissances des maternités partenaires.
- Exports pour le conseil municipal, les bailleurs (UE, UNICEF, PNUD) et le ministère ; **publication open data** des indicateurs agrégés (transparence).

---

## 5. KPIs à présenter à la maire

**Accès et usage**
1. Nombre de démarches publiées dans le catalogue (objectif POC : 60+) et part transactionnelle.
2. Demandes reçues par mois, **par canal** (web/PWA, USSD, SMS, guichet assisté) et par arrondissement / Bimbo.
3. Usagers uniques ; part de femmes (sur déclaration volontaire).

**Qualité de service**
4. **Délai moyen de délivrance** par démarche (ex. extrait d'acte de naissance : objectif ≤ 48 h).
5. % de dossiers traités dans le délai cible (SLA).
6. Nombre moyen de déplacements en mairie par démarche (objectif : 1 au plus).
7. Satisfaction (note SMS de 1 à 5 après délivrance) et taux de réclamations résolues sous 15 jours.

**État civil**
8. **% de naissances déclarées dans le délai légal d'un mois** (vs jugements supplétifs).
9. Nombre d'actes délivrés et de jugements transcrits ; naissances transmises directement par les maternités.
10. Nombre de registres et de souches numérisés.

**Finances et transparence**
11. **Recettes encaissées via le portail** (FCFA) et part du Mobile Money dans les recettes totales.
12. Écart entre recettes attendues (titres émis) et encaissées (taux de recouvrement), par taxe.
13. % de paiements avec reçu numérique (objectif : 100 %) ; montant moyen par transaction.
14. Contribuables recensés : patentés, taxis-motos enregistrés, étals et boutiques.

**Cadre de vie**
15. Signalements reçus / résolus, délai moyen de résolution, carte des points noirs.

**Technique**
16. Disponibilité de la plateforme (%), poids moyen des pages, taux d'échec des paiements et délai de remboursement.

---

## 6. Financement et partenaires potentiels

| Partenaire | Programme / angle | Ce qui a été trouvé | Source |
|---|---|---|---|
| **Union européenne** (+ CIVIPOL) | État civil, décentralisation | Campagne d'enregistrement gratuit des naissances (3e, 5e et 8e arr.), 221 000 actes, 14 mairies réhabilitées, **appui à la digitalisation** ; cofinance aussi le programme UNICEF | SEAE (mai 2026) ; UNICEF (août 2025) |
| **UNICEF** | Enregistrement des naissances | Programme de 4 ans avec l'UE : Bangui prioritaire, 43 bureaux d'état civil, 135 centres de santé, numérisation et interopérabilité santé ↔ état civil | UNICEF RCA (13/08/2025) |
| **PNUD** | Décentralisation, gouvernance locale | Outils de décentralisation validés (juillet 2026), appui aux nouveaux élus | PNUD (13/07/2026) |
| **Banque mondiale** | Gouvernance numérique, CARDIP | Projet de gouvernance (numérique) du secteur public, qui finance le portail « Gouvernemental Centralisé » ; **CARDIP RCA (avril 2027)** : interopérabilité, paiements numériques, identité numérique, services en ligne. Diagnostic **ID4D RCA** publié le 19/10/2021 (la Banque n'avait alors pas d'investissement convenu dans l'état civil/identification) | Osiris ; Banque mondiale (documents, OKR) |
| **AIMF** (Association internationale des maires francophones) + UE | Adressage, chaîne comptable et budgétaire des villes | Projet couvrant Bangui, Douala, Libreville, N'Djamena et Pointe-Noire : adressage, informatisation de l'émission et du recouvrement des recettes. Partenaire naturel pour le module recettes et adressage | aimf.asso.fr |
| **OIF** (Francophonie) | Projet FEF « État civil et éducation » | AMI de mars 2026 pour l'Afrique centrale (Congo, RCA) | francophonie.org |
| **AFD** | Assainissement urbain | Projet « Lutter contre les inondations et l'insalubrité à Bangui » : possible module signalement/assainissement | afd.fr |
| **UNFPA** | Évaluation du système d'état civil | Évaluation 2016 (score global de 33 %), citée par NRC et ASF | NRC 2018 ; ASF 2017 |
| **Opérateurs** (Orange, Telecel, Moov Africa), GIMAC | Paiement, USSD, SMS | Code USSD, numéro marchand, SMS à tarif institutionnel, interopérabilité GIMAC Pay | sources section 1.5 |

**Approche recommandée :** présenter le portail comme **la brique municipale** des programmes existants (UE/UNICEF pour l'état civil, Banque mondiale/CARDIP pour l'interopérabilité et le paiement, PNUD pour la décentralisation, AIMF pour les recettes), plutôt que comme un projet isolé. Mettre en avant l'**auto-financement partiel** par l'amélioration du recouvrement.

---

## 7. Feuille de route proposée

| Phase | Durée | Contenu | Livrables / jalons |
|---|---|---|---|
| **0. POC** | 0-3 mois | Catalogue FR/sango des 60+ démarches ; 5 démarches transactionnelles (extrait/copie d'acte de naissance, certificat de résidence, légalisation, signalement d'ordures, paiement d'avis de recette) ; suivi par numéro + SMS ; back-office agent ; tableau de bord maire (données de démonstration) ; PWA hors ligne | Démo à la maire ; validation de la grille tarifaire officielle ; choix de 2 arrondissements pilotes + Bimbo |
| **1. Pilote** | 3-9 mois | Paiement Mobile Money réel (agrégateur multi-opérateurs) ; documents à QR vérifiables ; RDV ; interface maternités (déclaration de naissance) ; numérisation progressive des registres du pilote ; formation des agents ; guichet assisté | KPIs mensuels ; 1er rapport aux bailleurs ; convention avec les opérateurs (USSD/SMS) |
| **2. Extension** | 9-18 mois | Tous les arrondissements de Bangui + Bimbo ; **USSD** ; urbanisme en ligne (permis de construire, certificat d'urbanisme) ; taxis-motos, marchés, patente ; module social et événements | Recouvrement mesuré ; satisfaction ; audit de sécurité |
| **3. Intégration nationale** | 18-36 mois | Interopérabilité avec le portail national, le futur SSO et l'identité numérique (CARDIP) et l'état civil national (ministère de l'Administration du territoire) ; signature électronique qualifiée ; réplication vers d'autres communes (kit « commune numérique ») ; open data | Convention avec l'État ; plan de financement pérenne |

---

## 8. Limites, points à vérifier

- **Tarifs municipaux actuels de Bangui et Bimbo** : seuls des montants de 2017 (ASF, NRC) et une fiche SSA de 2024 ont été trouvés. **Aucune grille officielle publiée** ; la majorité des coûts de `services.json` sont marqués « indicatif ».
- **Texte exact du Code de la famille** (publication des bans, âge du mariage, livret de famille, reconnaissance) : non consulté directement. Les articles cités (69-70, 103-104, 134, 137, 138, 179, 180, 183-194, 190, 198) proviennent de NRC 2018 et d'ASF 2017. UNICEF cite l'art. 148 pour le délai, ce qui diverge d'ASF et de NRC (art. 134) : **à trancher sur le texte officiel**.
- **« Code des collectivités territoriales 2020/2021 »** : non trouvé sous ce nom ; la loi n°20.008 du 7 avril 2020 est la référence identifiée.
- **Permis de construire** : répartition des compétences mairie / ministère de l'Urbanisme non confirmée ; le texte FAOLEX (péremption à 6 mois) est à vérifier.
- **Patente et taxes** : part communale et circuit de recouvrement à confirmer avec la DGID et la Mairie.
- **Mobile Money** : aucune source indépendante sur les parts de marché ; « Moov Money » à Bangui non confirmé par une source dédiée.
- **Portails nationaux** : lien entre « Gouvernemental Centralisé » (déc. 2025) et le portail lancé le 14/10/2026 à clarifier ; URL officielle non trouvée.
- **Grève à Bimbo** (avril 2026) : reprise du service non confirmée.
- **Mairies d'Abidjan, Dakar et Douala** : pas de portail municipal transactionnel trouvé.

---

## 9. Sources

**RCA – état civil, droit**
- ASF – Avocats Sans Frontières, *État civil en RCA* (juillet 2017) : https://asf.be/wp-content/uploads/2022/11/ASF_RCA_EtatCivil_201707_FR.pdf
- NRC – Conseil norvégien pour les réfugiés, *Les enregistrements et actes de naissance et l'accès à l'éducation en RCA* (2018) : https://www.nrc.no/globalassets/pdf/reports/car/180126_car_civdoc_final.pdf
- Code de la nationalité centrafricaine, loi n°61.212 modifiée (version consolidée) : https://citizenshiprightsafrica.org/wp-content/uploads/CAF-Loi-61-212-Code-de-la-nationalite-centrafricaine-1961-modifiee-1984-version-consolidee.pdf
- UNICEF CRVS – profil RCA : https://data.unicef.org/crvs/central-african-republic/
- UNICEF RCA, « 150 000 enfants … bénéficieront de l'enregistrement des naissances » (13/08/2025) : https://www.unicef.org/car/communiqu%C3%A9s-de-presse/150-000-enfants-en-r%C3%A9publique-centrafricaine-b%C3%A9n%C3%A9ficieront-de-lenregistrement
- SEAE / Délégation UE en RCA, « Un acte de naissance, une identité retrouvée » (mai 2026) : https://www.eeas.europa.eu/node/463642_en
- US Social Security Administration, POMS – fiche République centrafricaine (rév. 13/06/2024) : https://secure.ssa.gov/POMS.nsf/lnx/0200312084
- Tchadinfos, annulation d'un certificat de nationalité par la justice de Bangui (17/10/2025) : https://tchadinfos.com/2025/10/17/centrafrique-la-justice-annule-le-certificat-de-nationalite-de-lopposant-anicet-georges-dologuele/
- Canada IRCC, certificat de police en RCA (greffe du TGI de Bangui) : https://www.canada.ca/fr/immigration-refugies-citoyennete/services/demande/medical-police/certificats-police/comment/republique-centrafricaine.html

**RCA – décentralisation, mairies**
- Loi n°20.008 du 7 avril 2020 (FAOLEX / UNEP LEAP) : https://leap.unep.org/en/countries/cf/national-legislation/loi-ndeg-20008-du-7-avril-2020-portant-organisation-et
- Bulletin FrancoPaix (sept. 2022) : https://dandurand.uqam.ca/wp-content/uploads/2022/09/2022-09-Bulletin.pdf
- PNUD, « Décentralisation : trois outils stratégiques validés » (juillet 2026) : https://www.undp.org/fr/node/594451
- Afrique Sur 7, « Mairie de Bangui : Touadéra prône une gouvernance administrative inclusive » (juin 2026) : https://www.afrique-sur7.fr/mairie-de-bangui-touadera-prone-une-gouvernance-administrative-inclusive
- RFI/AllAfrica, grève à la mairie de Bimbo (10/04/2026) : https://fr.allafrica.com/stories/202604100260.html
- Wikipedia, Bimbo : https://en.wikipedia.org/wiki/Bimbo,_Central_African_Republic
- Afrik.com, « Centrafrique : les taxis-motos en voie de réglementation » : https://www.afrik.com/centrafrique-les-taxis-motos-en-voie-de-reglementation
- RFI/AllAfrica, vols de motos-taxis à Bangui (19/08/2025) : https://fr.allafrica.com/stories/202508190447.html
- RFI/AllAfrica, cimetière de Ndress (14/03/2025) : https://fr.allafrica.com/stories/202503140173.html
- REACH, évaluation qualitative des marchés en RCA (2021) : https://repository.impact-initiatives.org/document/reach/f9eec9bf/REACH_RCA_SO_QualitMarketsAssessment_Feb21_VF.pdf
- FAOLEX, texte d'urbanisme RCA : https://faolex.fao.org/docs/pdf/caf44474.pdf

**RCA – numérique, paiement, langues**
- DataReportal, *Digital 2026: Central African Republic* : https://datareportal.com/reports/digital-2026-central-african-republic
- Osiris, « Centrafrique : l'accès à internet limite encore la portée des services publics » (15/10/2026) : https://www.osiris.sn/centrafrique-l-acces-a-internet-limite-encore-la-portee-des-services-publics.html
- Osiris, « La Centrafrique lance un portail numérique unique » (11/12/2025) : https://www.osiris.sn/la-centrafrique-lance-un-portail-numerique-unique-pour-faciliter-l-acces-aux.html
- Osiris, chantiers du CARDIP en RCA (15/09/2026) : https://osiris.sn/centrafrique-connectivite-services-publics-donnees-les-chantiers-du-cardip-de.html
- UN DESA, e-Government Knowledgebase, RCA : https://publicadministration.un.org/egovkb/en-us/Data/Country-Information/id/33-Central-African-Republic
- Ecomatin, BGFI et Mobile Money en RCA : https://ecomatin.net/republique-centrafricaine-bgfi-bank-intensifie-la-bataille-pour-le-controle-du-mobile-money
- Ecomatin, chiffre d'affaires des télécoms 2025 : https://ecomatin.net/telecoms-en-centrafrique-orange-et-moov-dopent-le-chiffre-daffaires-a-696-milliards-fcfa-11
- Ecomatin, 4G de Moov à Bangui : https://ecomatin.net/telecom-moov-investit-20-milliards-fcfa-pour-lancer-la-4g-a-bangui
- Osiris, Telecel rejoint Orange et Moov sur la 4G : https://osiris.sn/haut-debit-mobile-telecel-centrafrique-rejoint-orange-et-moov-africa-sur-la-4g.html
- Osiris, frais Orange Money : https://www.osiris.sn/le-gouvernement-centrafricain-ordonne-a-orange-d-annuler-la-hausse-unilaterale.html
- Telecel Centrafrique : https://telecel-rca.com/about-us/
- CEFAN (Université Laval), aménagement linguistique en RCA : https://axl.cefan.ulaval.ca/afrique/centrafrique.htm

**Benchmark**
- service-public.fr (fiche acte de naissance) : https://www.service-public.gouv.fr/particuliers/vosdroits/f1427
- Cenfri, digitalisation des services publics au Rwanda : https://cenfri.org/articles/digitisation-of-government-services-in-rwanda-lessons-from-the-data/
- TechNext, revue d'Irembo : https://technext24.com/policy-and-tech/rwanda-digital-governance-irembo/
- Irembo, vérification des e-certificats : https://support.irembo.gov.rw/en/support/solutions/articles/47001114525-how-to-verify-the-authenticity-of-an-e-certificate-generated-via-irembogov
- New Times, e-certificats Irembo : https://www.newtimes.co.rw/article/157754/News/e-certificates-to-ease-services-delivery/amp
- Kigali, permis de construire en ligne : https://www.kigalicity.gov.rw/news-detail/city-of-kigali-upgrading-online-building-permit-issuance-in-kigali ; https://www.newtimes.co.rw/article/35115/news/housing/rwandas-digital-permit-reform-gains-ground-with-kubaka/amp
- Nation (Kenya), paiement unique des services publics : https://nation.africa/kenya/news/government-goes-cashless-in-collection-of-fees-for-services-4289504
- Trésor kényan, paybill 222222 : https://treasury.go.ke/node/279
- Osiris, mise à jour de senegalservices.sn : https://osiris.sn/portail-senegal-services-la-mise-a-jour-de-80-procedures-annoncees.html
- Au-Sénégal, e-senegal.sn : https://au-senegal.com/senegal-les-demarches-administratives-desormais-accessibles-en-ligne,18212.html
- Ndarinfo, e-senegal.sn : https://www.ndarinfo.com/e-Senegal-sn-Comment-Faire-Vos-Demarches-Administratives-en-Ligne-depuis-N-importe-Ou_a44165.html
- servicepublic.gouv.ci (démarches) : https://www.servicepublic.gouv.ci/accueil/demarcheparticulier/1/1/1
- DigitalMag (CI), plateforme ONECI : https://digitalmag.ci/cote-divoire-loneci-instruit-les-officiers-detat-civil-sur-la-plateforme-digitale-de-demande-et-dobtention-en-ligne-des-actes-detat-civil/
- Afrique Sur 7, acte de naissance en ligne (CI) : https://www.afrique-sur7.fr/acte-de-naissance-en-ligne-cote-divoire-oneci
- Koaci, déclaration des naissances depuis les centres de santé (CI, 2023) : https://www.koaci.com/article/2023/08/10/cote-divoire/societe/cote-divoire-ago-christian-kodia-dg-de-loneci-il-est-possible-aujourdhui-de-declarer-son-enfant-depuis-un-centre-de-sante-des-sa-naissance-a-travers-lenregistrement-mobile_171458.html
- La Nouvelle Tribune, actes sécurisés ANIP en ligne (Bénin, 2021) : https://lanouvelletribune.info/2021/05/benin-la-delivrance-des-actes-de-naissance-securises-par-lanip-desormais-possible-en-ligne/
- gouv.bj, documents ANIP acceptés sans légalisation : https://www.gouv.bj/article/1599/cnss-documents-securises-delivres-anip-sont-acceptes-sans-legalisation/
- App ANIP BJ : https://apps.apple.com/mx/app/anip-bj/id6746857239
- Bénin Web TV, difficultés des usagers ANIP : https://beninwebtv.bj/anip-benin-entre-promesses-numeriques-et-realites-eprouvantes-des-usagers
- PNUD Cameroun, acte de naissance digitalisé : https://www.undp.org/cameroon/stories/dans-lest-du-cameroun-le-premier-acte-de-naissance-digitalise-ouvre-la-voie-une-identite-legale-pour-tous
- Le Fisk, BUNEC et paiement en ligne : https://lefisk.cm/blog/recettes-non-fiscales-bunec-cameroun
- Financial Afrik, numérisation de l'état civil au Cameroun (sept. 2026) : https://www.financialafrik.com/2026/09/22/cameroun-letat-recherche-environ-91-millions-usd-pour-digitaliser-letat-civil/
- Medias24, guide des e-services marocains : https://medias24.com/2024/06/10/guide-ces-e-services-marocains-a-connaitre/
- Medias24, Rokhas : https://medias24.com/dematerialisation-autorisations-economiques-urbanisme-rokhas-1329.html ; https://medias24.com/2025/05/24/comment-obtenir-permis-construire-maroc/
- Dépliant Chikaya (MMSP Maroc) : https://mmsp.gov.ma/sites/default/files/publications/DepliantChikaya_12012018.pdf
- Togo, service public en ligne : https://www.osiris.sn/togo-le-portail-de-service-public-en-ligne-actualise.html ; https://fr.allafrica.com/stories/202603230332.html
- Gabon Connect : https://www.gabonreview.com/gabon-connect-le-futur-guichet-unique-numerique-de-letat-presente-a-oligui-nguema/ ; https://www.gabonreview.com/gabon-connect-tresorpay-dus-le-gabon-mise-sur-le-numerique-pour-mieux-encaisser/
- Gabon, chatbot Missamou : https://fr.allafrica.com/stories/202507180082.html

**Comparaisons tarifaires (hors RCA)**
- Le Fisk, droits de place au marché central de Douala : https://lefisk.cm/blog/marche-central-douala-emplacement-boutique-loyer-legal-attribution-taxes
- Tchadinfos, droits de place à N'Djamena (juin 2026) : https://tchadinfos.com/2026/06/05/greve-des-commercants-la-mairie-de-ndjamena-renonce-aux-nouvelles-taxes/
- AIP, taxe communale des motos-taxis à Bocanda (CI) : https://www.aip.ci/cote-divoire-aip-augmentation-de-100-de-la-taxe-communale-des-motos-taxis-a-bocanda-une-exigence-de-la-loi-maire/

**Financement / partenaires**
- Banque mondiale, ID4D Country Diagnostic : Central African Republic (2021) : https://openknowledge.worldbank.org/entities/publication/29dcca5d-109e-5a1a-8151-094bb66d1a45
- Banque mondiale, Central African Republic Public Sector Digital Governance Project : https://documents1.worldbank.org/curated/en/283361648600399938/pdf/Central-African-Republic-Public-Sector-Digital-Governance-Project.pdf
- AIMF, plaquette Adressage Bangui-Douala-Pointe-Noire : https://aimf.asso.fr/document/plaquette-adressage-bangui-douala-pointe-noire
- OIF, AMI projet FEF « État civil et éducation » en Afrique centrale (mars 2026) : https://www.francophonie.org/sites/default/files/2026-03/AMI_Projet_FEF_ECE_Afrique_centrale_9mars26.pdf
- AFD, inondations et insalubrité à Bangui : https://www.afd.fr/fr/projets/lutter-contre-les-inondations-et-linsalubrite-bangui
- GIZ, *Guide de fiscalité locale* (2015) : https://www.giz.de/sites/default/files/media/pkb-document/2025-07/giz2015-fr-guide-de-fiscalite-locale.pdf
