# Géographie de Bangui et Bimbo : données pour le POC du portail citoyen

> Recherche du 2 décembre 2026. Fichiers produits dans ce dossier :
> - `quartiers.json` : arrondissements, quartiers, Bimbo, Bégoua et points d'intérêt (POI), au format `[lat, lon]` en WGS84.
> - `arrondissements.geojson` : polygones des 8 arrondissements de Bangui et de la commune de Bimbo (32 Ko, coordonnées arrondies à 5 décimales, soit environ 1 m).
>
> Ces données servent à un POC. Elles ne remplacent pas un référentiel officiel de la Mairie ou de l'ICASEES (voir la section « Limites »).

---

## 1. Synthèse

| Élément | Résultat |
|---|---|
| Arrondissements de Bangui | 8, avec polygones (geoBoundaries ADM3, données ACTED/OCHA 2018) |
| Quartiers officiels (Wikipédia FR) | 205 au total. Bangui compte aussi 16 « groupements », qui ne sont pas détaillés ici. |
| Quartiers nommés avec coordonnées | 174 entrées dans la base REACH/OCHA 2015, avec polygones et centroïdes calculés, plus 16 compléments (carte AGORA 2019, OSM, presse), soit 190 entrées. 2 d'entre elles n'ont pas de coordonnées. |
| Arrondissement le moins bien couvert | Le **7e** : 7 quartiers nommés sur 38 officiels, et 15 polygones sans nom dans la source |
| Bimbo | 71 quartiers, secteurs ou localités périurbains (REACH 2015, AGORA 2019, OSM) |
| POI | 47, dont l'Hôtel de Ville, les mairies de Bimbo, Bégoua et du 3e, 10 marchés, 12 structures de santé, 2 cimetières, 2 stades et des places. Les mairies d'arrondissement 1, 2 et 4 à 8 ne sont **pas localisées**. |

---

## 2. Sources utilisées

| Source | Contenu exploité | Licence et date |
|---|---|---|
| **REACH / ACTED / OCHA, publié par l'OIM sur HDX** : « CAR – Administrative boundaries (Shapefile 4 levels) », couche `caf_admbnda_adm4_reach_ocha` | 202 polygones de **quartiers de Bangui** avec arrondissement (`admin3Name`) et P-code (`CF711xyy`), plus quelques secteurs de Bimbo | Données datées du 31/03/2015, publiées sur HDX en 2017 |
| **geoBoundaries CAF ADM3** (source ACTED / OCHA RCA, 2018) | Polygones des **8 arrondissements** et de la commune de Bimbo, d'où viennent `arrondissements.geojson` et les centres des arrondissements | CC BY 3.0 IGO |
| **Carte REACH « Ville de Bangui – Carte des quartiers »** (23/01/2017, A0) | Vérification des noms. Elle est identique à la base 2015 et ne nomme pas non plus les quartiers manquants du 7e. | repository.impact-initiatives.org |
| **Cartes AGORA/REACH du 30/03/2019** : « 3e arrondissement » et « Bimbo – secteur Kokoro-Boeing » | Noms de quartiers récents, **Mairie du 3e**, marchés PK5, Kokoro et Sambo, cimetière musulman. Les étiquettes ont été géoréférencées par ajustement affine sur les centroïdes connus (erreur médiane d'environ 30 à 70 m). | repository.impact-initiatives.org |
| **OpenStreetMap** (Overpass API et Nominatim, interrogés le 02/12/2026) | Hôtel de Ville, mairies de Bimbo et Bégoua, hôpitaux, marchés, stades, cimetière, places, villages autour de Bimbo | ODbL |
| **Wikipédia FR, article « Bangui »** | Nombre de quartiers par arrondissement, superficies en ha, populations 2021, nom sango des arrondissements, population de Bimbo et de Bégoua | CC BY-SA |
| **citypopulation.de**, page Bangui (source ICASEES) | Population par arrondissement au recensement de 2003 et en estimation 2021 | — |
| **HDX COD-AB CAF** (`cod-ab-caf`, version 2026) | Nouveau découpage : préfecture **Bangui (CF71)** avec 4 sous-préfectures (Bangui-Centre, Bangui-Kagas, Bangui-Fleuve, Bangui-Rapides). Il ne contient **pas** les arrondissements. | — |

---

## 3. Les 8 arrondissements de Bangui

Les populations et superficies proviennent de Wikipédia FR et de citypopulation.de (ICASEES). La colonne « Superficie polygone » est calculée à partir du GeoJSON geoBoundaries. Les centres sont les centroïdes de ces polygones.

| N° | Nom sango | Centre [lat, lon] | Superficie Wikipédia | Superficie polygone | Pop. 2003 (RGPH) | Pop. 2021 (estim. ICASEES) | Quartiers officiels | Quartiers nommés trouvés |
|---|---|---|---|---|---|---|---|---|
| 1er | Gba-vaka Oko | 4.37416, 18.57362 | 8,08 km² | 8,12 km² | 13 992 | 7 741 | 15 | 16 |
| 2e | Gba-vaka Usé | 4.35693, 18.55949 | 5,48 km² | 7,74 km² | 67 727 | 66 267 | 26 | 25 |
| 3e | Gba-vaka Ota | 4.37346, 18.53864 | 5,10 km² | 5,29 km² | 100 157 | 79 749 | 29 | 34 + 5 |
| 4e | Gba-vaka Usiô | 4.40878, 18.56504 | 11,10 km² | 12,38 km² | 95 460 | 162 422 | 30 | 29 + 3 |
| 5e | Gba-vaka Oku | 4.38961, 18.54533 | 6,40 km² | 6,71 km² | 133 363 | 154 000 | 27 | 28 + 2 |
| 6e | Gba-vaka Ômènè | 4.34936, 18.54177 | 6,70 km² | 7,03 km² | 85 404 | 120 983 | 22 | 20 |
| 7e | Gba-vaka Mbassa-mbala | 4.37397, 18.61708 | 17,92 km² | 12,36 km² | 43 841 | 98 942 | 38 | 7 + 5 (15 polygones sans nom) |
| 8e | Gba-vaka Miombé | 4.41382, 18.53768 | 6,22 km² | 6,40 km² | 82 827 | 122 303 | 18 | 15 + 1 |
| **Total** | | Ville : 4.36351, 18.58359 (OSM) | 67 km² | | 622 771 | 812 407 | 205 | |

Remarques sur ces chiffres :
- Les estimations 2021 viennent d'une cartographie numérique incomplète réalisée en vue du prochain recensement (note de citypopulation.de). Le chiffre de 7 741 habitants pour le 1er arrondissement paraît bas : il faut le traiter comme un ordre de grandeur.
- Wikipédia donne aussi le chiffre de 1 425 276 habitants pour le « Grand Bangui », c'est-à-dire Bangui, Bimbo (348 802) et Bégoua (264 067).
- Aucune source consultée n'indique de **chef-lieu** d'arrondissement. Le champ `chef_lieu` vaut `null` dans le JSON. Seule la **Mairie du 3e** est localisée : elle se trouve vers Gbaya-Dombia / Yaloua, près de l'école Koudoukou, à [4.3744, 18.5380].

### 3.1 Quartiers par arrondissement

Les listes complètes, avec coordonnées, P-codes et notes, sont dans `quartiers.json`. Le champ `source` indique l'origine de chaque quartier :
- `reach-ocha-2015` : centroïde du polygone officiel ;
- `reach-agora-2019` : étiquette géoréférencée d'une carte 2019 ;
- `osm` / `osm-poi` : nœud OSM ou point d'intérêt voisin, donc position **approximative** ;
- `presse` : quartier cité dans la presse, sans coordonnées.

- **1er (Centre-ville)** : 14 Villas, 17 Villas, 200 Villas, 36 Villas, 9 Villas, Centre Ville, Cité ASECNA, Cité Batignolle, Cité Christophe, Cité des Évolués, Cité La Tour, Cité Universitaire, Cité Veret, La Petite Colline, Sica-Assana, Sica I.
- **2e** : Bacongo, Batambo, Bordeaux I et II, Bruxelles, Îles des Singes, Kangba I, Kingoma, Lakouanga 0, I, II, IV, V, VI et Lakouanga Sénégalais, Paris-Congo, Sapéké II, Sica II, Sica III, Sica Saïdou, Yapélé I à IV, Zébé.
- **3e (PK5 / Km5)** : Bangasara I, Banga Sara II, Boulata, Camerounais (DLA, Nord, Yaoundé), Castors I à III, Fatima, Fatima II Magalé, Fondo (Kolongo III), Foulbé, Gbatoum (« Gbatouri » en 2019), Gbaya-Km5, Gbaya-Ndombia I et II, Isongo, Kangala, Kokoro I à V (« Kokolo I à V » en 2019), Ouham-Guida, Poto-Poto Souma, Ramandji, Sanga Bibalé, Sarah-Dah, Sara-Kaba, Sénégalais, Yakité, Yaloua, Yambassa. Compléments de la carte 2019 : Cité Boeing, Sambo, Yaloa II, Bea Rex. Le secteur **PK5** correspond au nœud OSM place=neighbourhood.
- **4e (Boy-Rabé, Gobongo)** : Cité Jean XXIII I à III, Dédengué I à V, Déguendé VI, Gombongo I, IV à VII et Gombongo Wananga, Kagamangoulou, Kaïmba, Lando I et II, Lipia I et IV, Ngoumboutou, Nguito III, Nguitto, Ouham I, Ouham-Pendé, Sangba, Votongbo I et II. Compléments : **Boy-Rabé** (position approximative, Monastère de Boy-Rabé), **Gobongo** (graphie usuelle de Gombongo ; position de l'école Gobongo), **Fouh** (non localisé).
- **5e** : Ambassana, Banga I et II, Bangui-M'Poko I et II, Basse-Kotto, Bataillon I, Bazanga, Benz-Vi Centre, Benz-Vi I et II, Bondagbi, Braza, Edville, Kaya, Kolongo I et II, Malimaka, Mustapha, Ngouciment, Ngouciment I à III, Sara Blague, Sénégalais Baïdi, Vara, Walingba I et II. Compléments : Ngbenguewe (2019), Miskine (secteur du marché).
- **6e (Pétévo, Kpéténé)** : 92 Logements, Bogbaya, Gbanikola II, Kpéténé I à V et Kpéténé Saint-Jacques, Linguissa I et II, Mandja-Otto, Mbossoro, Modoua, Mokalp, Pétévo, Sandoubé, Sapéké I et III, Zoubé.
- **7e (Ouango, Kassaï)** : Camp Kassat (= Camp Kassaï), Gbangouma I et IV, Ndress I (Ndrès), Ngougbé, Saint-Paul, Saint-Paul II. Compléments approximatifs tirés de points OSM : Ouango, Sao, Ngaragba, Kassaï. Mbongossoua n'est pas localisé.
- **8e (Galabadja, Combattant)** : Galabadja I, II, IV, VI et Galabadja Sinistrés, Lipia II et III, Ngongonon I à VII. Ngongonon IV apparaît deux fois dans la source, comme deux polygones distincts. Complément : **Combattant** (position approximative).

### 3.2 Corrections aux hypothèses de départ

- **Gbangouma** appartient au **7e**, et non au 5e : quartiers Gbangouma I et IV dans la base REACH.
- **PK5 / Km5** est bien dans le **3e** : le marché PK5 se trouve vers [4.3700, 18.5383].
- **Boy-Rabé, Gobongo (Gombongo) et Fouh** sont bien dans le **4e**.
- **Kassaï** n'est pas dans le 1er : le Camp Kassaï et le quartier Camp Kassat sont dans le **7e**.
- Le **1er** correspond au centre-ville administratif (Centre Ville, Cités, Sica, Villas).
- **Bimbo n'est pas le 6e**. C'est une commune distincte de la préfecture de l'Ombella-M'Poko, intégrée depuis 2020 dans la préfecture de Bangui selon le COD-AB 2026. Elle jouxte le 6e au sud-ouest. Le nom **Pétévo** existe des deux côtés de la limite : un quartier Pétévo dans le 6e et un secteur Pétévo à Bimbo.
- **Combattant** est dans le **8e**, vers l'aéroport M'Poko.

---

## 4. Bimbo et Bégoua

- **Bimbo** : centre [4.32281, 18.52488] (nœud OSM de la ville ; mairie OSM à [4.32289, 18.52485]). Population de 348 802 habitants selon Wikipédia (2021) ; le nœud OSM indique 124 176 habitants, une valeur ancienne. Le polygone ADM3 geoBoundaries couvre environ 3 190 km², car il englobe la commune rurale.
  - Quartiers et secteurs retenus : 71 au total. Ils comprennent :
    - les secteurs de la base REACH 2015 : Balapa I et II, Batalimo I, M'Poko Bac, Pétévo, Sabrola, Aéroport, PK12, Poto-Poto I, Colline ;
    - le **secteur Kokoro-Boeing** relevé sur la carte AGORA 2019 : Damala (Aéroport, 2, 3), Bala, Sakpabrola, Cités Aéroport, Scadrile, Caritas, Bercail 1, Gbakassa 1 et 2, Carmel, de la Paix 1 et 2, Dameca ; Bercail (Fontaine, Centre, Aéroport), Gbakassa Bercail, Bossouambo, Karangondo, Boeing Canal, Kokoro 1, 2, 3, Kokoro 1 Suite et II Suite, Kokoro Source et Kokoro Dameca, Ngou Courant, Ngou Cater 1 et 2, Kette Goussa, Nzongo, Plateau, Pélémongou, Guitangola Source et Guitangola 3 ;
    - les villages et hameaux OSM situés à moins de 15 km au sud et à l'ouest : Poto-Poto, Bordou, Bozorou, Sakpa, Kpalongo, Zila, Batéré Samba, Lilantou, Talo, Mokpoto I, Sobo, Ndia, Ebou, Yakoli, etc.
  - La carte 2019 mentionne un « **Bimbo 3** » : la commune semble elle-même subdivisée en arrondissements ou secteurs. Le découpage complet de Bimbo n'a pas été trouvé.
- **Bégoua** : centre et mairie OSM à [4.45301, 18.53381]. Population de 264 067 habitants (2021). Hôpital de district à [4.45328, 18.53402]. Seul **PK12** est rattaché à Bégoua avec une certaine confiance. Les villages OSM du nord (Sakaï, Kpangba, etc.) n'ont pas été attribués à Bégoua ou à Bimbo, faute de limite communale fiable.

---

## 5. Points d'intérêt (`poi` dans le JSON)

L'arrondissement de chaque POI a été calculé par test point-dans-polygone sur `arrondissements.geojson`.

| Type | POI (arrondissement) |
|---|---|
| mairie | **Hôtel de Ville de Bangui** (1er) [4.36359, 18.58352] ; Mairie du 3e [4.3744, 18.5380] (approx.) ; Mairie de Bimbo ; Mairie de Bégoua |
| etat-civil | Mairies des arrondissements 1, 2 et 4 à 8 : **non localisées** (lat et lon à `null`). L'état civil est en principe tenu dans les mairies d'arrondissement, ce qui reste à confirmer auprès de la Mairie. |
| marche | Marché Central / PK0 (1er) ; Marché PK5 (3e) ; Kokoro (3e) ; Sambo (3e) ; Miskine (5e) ; Combattant (8e, **approx.**) ; Pétévo (6e, probable) ; Ouango (7e, probable) ; Lakouanga (2e, probable) ; Marché d'Artisanat (1er) |
| sante | Hôpital Communautaire (5e) ; Hôpital de l'Amitié (4e) ; Complexe pédiatrique (1er) ; CNHU (1er) ; Institut Pasteur (1er) ; Emergency (1er) ; Hôpital Maman Elisabeth Domitien (Bimbo) ; Hôpital de district de Bégoua ; centres de santé urbains de Ouango, des Castors, de Pétévo et de Lakouanga |
| cimetiere | Cimetière chrétien du secteur Ndrès (7e ; nommé « Bangui » dans OSM) ; Cimetière musulman (Bimbo, secteur Gbakassa) |
| stade | Stade Barthélemy Boganda (1er) ; Stade Bonga-Bonga (1er) |
| autre | Place de la République / PK0, Place des Martyrs, Place Marabena, Place du Cinquantenaire, Place des Nations Unies, Jardin de la Mairie, Palais de Justice, Commissariat central, MJC du 1er, Aéroport M'Poko |

Les centres de santé du 1er sont regroupés autour du complexe CNHU / Pédiatrie / Pasteur, vers [4.372, 18.575].

---

## 6. Limites des arrondissements (`arrondissements.geojson`)

- Le fichier contient 9 entités Polygon : les arrondissements 1 à 8 et la commune de Bimbo.
- Propriétés : `nom`, `commune`, `numero`, `superficie_km2_calculee`, `centroide` [lat, lon], `source`, `shapeID`.
- Origine : geoBoundaries CAF ADM3 (ACTED / OCHA RCA, 2018). Les géométries sont reprises telles quelles, coordonnées arrondies à 1e-5.
- Les superficies calculées concordent avec Wikipédia à ±10 % pour 5 arrondissements sur 8. Le 4e s'écarte de 12 %. Les écarts sont plus marqués pour le 2e (7,7 km² contre 5,5 km²), dont le polygone inclut probablement l'Île des Singes, et pour le 7e (12,4 km² contre 17,9 km²).
- OSM ne contient **aucune** limite d'arrondissement : on n'y trouve que admin_level 4 pour Bangui et admin_level 2 pour le pays. Le COD-AB HDX 2026 s'arrête au niveau des sous-préfectures.
- Les polygones des quartiers de la base REACH 2015 n'ont pas été exportés pour rester sous 300 Ko. Ils peuvent l'être sur demande ; il faudrait alors les simplifier.

---

## 7. Limites et incertitudes

1. **Ancienneté des données de quartiers.** La base nominative date de 2015 (carte 2017 identique) et ne recense que 174 des 205 quartiers officiels. Les noms ont pu changer : par exemple Kokoro / Kokolo, Gbatoum / Gbatouri et Yaloua / Yaloa entre 2015 et 2019.
2. **7e arrondissement.** Il n'a que 7 quartiers nommés sur 38, avec 15 polygones sans nom dans la source. Ouango, Sao, Ngaragba et Kassaï sont placés grâce à des points OSM voisins (école, centre de santé, camp) : leur position est approximative et l'emprise réelle de ces quartiers est inconnue. Mbongossoua n'est pas localisé.
3. **Coordonnées approximatives.** Les quartiers ou POI marqués `precision: "approx"` ou `source: "osm-poi"` sont positionnés à partir d'un objet voisin, à quelques centaines de mètres près. C'est le cas de Boy-Rabé, Gobongo, Combattant, Miskine et du marché Combattant. Fouh n'a aucune coordonnée.
4. **Étiquettes géoréférencées des cartes AGORA 2019.** Leur précision est d'environ 50 à 150 m : c'est la position d'une étiquette, pas d'un centroïde.
5. **Limites divergentes selon les sources.** La base REACH 2015 et geoBoundaries 2018 ne coïncident pas parfaitement. Le cas de la « Colline » et de l'« Aéroport », classés Bimbo, est notable : ces secteurs sont enclavés entre les arrondissements. De même, l'étiquette 2019 « Kokolo III » tombe dans le 6e selon geoBoundaries alors que Kokoro III appartient au 3e dans REACH. Pour les POI, l'arrondissement est celui du polygone geoBoundaries : par exemple, l'hôpital Emergency est classé dans le 1er.
6. **Mairies d'arrondissement et centres d'état civil.** Seule la Mairie du 3e est localisée. Les autres doivent être fournies par la Mairie de Bangui.
7. **Populations.** Les estimations 2021 sont partielles. Les estimations de population de Bimbo diffèrent selon les sources (124 176 dans OSM, 348 802 dans Wikipédia 2021).
8. **Découpage 2020.** Selon le COD-AB 2026, la nouvelle préfecture de Bangui (environ 3 260 km²) compte 4 sous-préfectures. Leur correspondance avec les 8 arrondissements, Bimbo et Bégoua **n'a pas été vérifiée**.
9. **Doublons dans la source REACH 2015.** On y trouve Ngongonon IV deux fois, Lakouanga II et Gbaya-Ndombia II en plusieurs polygones (fusionnés dans le JSON avec un centroïde pondéré), et un P-code dupliqué (Kokoro III / Camerounais DLA).

### Méthode, pour la reproduire

Le shapefile REACH (couche adm4) a été lu en Python pur. Les centroïdes ont été calculés par aire dans une projection équirectangulaire locale. Le rattachement à un arrondissement a été fait par test point-dans-polygone sur geoBoundaries. Les mots des PDF ont été extraits avec pdfplumber, puis convertis en coordonnées par une régression affine sur les quartiers dont le nom était connu, avec une élimination itérative des points aberrants. Overpass a été interrogé sur la bbox 4.25–4.55 N / 18.40–18.70 E, en filtrant sur l'aire de la RCA pour exclure Zongo (RDC).
