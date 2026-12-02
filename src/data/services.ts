import raw from './services.json';

export interface Service {
  id: string;
  categorie: string;
  titre: string;
  description: string;
  pieces: string[];
  delai: string;
  cout_fcfa: number | null;
  cout_note?: string;
  service: string;
  public: string[];
  en_ligne: 'disponible' | 'bientot';
  source?: string;
}

export const SERVICES = raw as Service[];

export const CATEGORIES: Record<string, { label: string; court: string; icon: string; color: string; desc: string }> = {
  'etat-civil': { label: 'État civil', court: 'État civil', icon: 'd-book', color: '#533afd', desc: 'Naissance, mariage, décès, certificats, légalisations' },
  urbanisme: { label: 'Urbanisme & foncier', court: 'Urbanisme', icon: 'd-buildings', color: '#0b62c4', desc: 'Permis de construire, certificats, alignement, parcelles' },
  fiscalite: { label: 'Taxes & recettes', court: 'Taxes', icon: 'd-coins', color: '#9b6829', desc: 'Patente, droits de place, enseignes, ordures, avis de recette' },
  commerce: { label: 'Commerce & activités', court: 'Commerce', icon: 'd-store', color: '#d21034', desc: 'Ouverture de commerce, kiosques, vente ambulante, débits de boissons' },
  transport: { label: 'Transport & taxis-motos', court: 'Transport', icon: 'd-moto', color: '#0e8a5f', desc: 'Enregistrement taxi-moto, badge conducteur, stationnement' },
  hygiene: { label: 'Hygiène & salubrité', court: 'Hygiène', icon: 'd-recycle', color: '#289728', desc: 'Collecte des ordures, vidange, certificats d’hygiène' },
  evenements: { label: 'Événements & cimetières', court: 'Événements', icon: 'd-calstar', color: '#ea2261', desc: 'Manifestations, salles, inhumation, transport de corps' },
  social: { label: 'Action sociale', court: 'Social', icon: 'd-handheart', color: '#f96bee', desc: 'Certificat d’indigence, aide sociale' },
  autre: { label: 'Mairie & citoyenneté', court: 'Autres', icon: 'd-bank', color: '#1c1e54', desc: 'Rendez-vous, audiences, réclamations, documents publics, associations' },
};

// Un picto propre à chaque démarche (Phosphor duotone, voir src/lib/icons-metier.ts).
const SERVICE_ICON: Record<string, string> = {
  'declaration-naissance': 'd-carriage', 'copie-integrale-acte-naissance': 'd-scroll', 'extrait-acte-naissance': 'd-file',
  'duplicata-acte-naissance': 'd-files', 'jugement-suppletif-naissance': 'd-gavel', 'transcription-jugement-suppletif': 'd-notebook',
  'jugement-reconstitution-acte': 'd-book', 'rectification-acte-etat-civil': 'd-pencil', 'certificat-age-apparent': 'd-person',
  'reconnaissance-enfant': 'd-baby', 'publication-bans': 'd-bans', 'celebration-mariage': 'd-heart', 'copie-acte-mariage': 'd-rings',
  'declaration-deces': 'd-flower', 'copie-acte-deces': 'd-tulip', 'certificat-de-vie': 'd-heartbeat', 'certificat-de-residence': 'd-house',
  'certificat-celibat': 'd-user', 'certificat-non-remariage': 'd-userminus', 'certificat-vie-et-charge': 'd-users',
  'autorisation-parentale': 'd-family', 'legalisation-signature': 'd-signature', 'certification-conforme-copies': 'd-stamp',
  'certificat-nationalite': 'd-id', 'permis-de-construire': 'd-crane', 'certificat-urbanisme': 'd-blueprint', 'permis-de-demolir': 'd-hammer',
  'certificat-alignement': 'd-ruler', 'certificat-conformite-construction': 'd-seal', 'attribution-parcelle-municipale': 'd-parcel',
  'attestation-adresse': 'd-address', patente: 'd-briefcase', 'droits-de-place-marche': 'd-basket', 'location-etal-boutique-marche': 'd-store',
  'taxe-enseigne-publicite': 'd-signpost', 'taxe-enlevement-ordures': 'd-trash', 'occupation-domaine-public': 'd-cone',
  'paiement-avis-recette': 'd-receipt', 'enregistrement-taxi-moto': 'd-moto', 'badge-conducteur-taxi-moto': 'd-badge',
  'vignette-stationnement-taxi': 'd-taxi', 'signalement-depot-ordures': 'd-trashs', 'abonnement-collecte-ordures': 'd-truck',
  'certificat-hygiene-salubrite': 'd-spray', 'abattoir-inspection-viande': 'd-knife', 'vidange-curage': 'd-drop',
  'signalement-voirie-eclairage': 'd-bulb', 'autorisation-manifestation': 'd-confetti', 'autorisation-evenement-familial-voie-publique': 'd-tent',
  'location-salle-municipale': 'd-door', 'permis-inhumer-concession': 'd-plant', 'autorisation-exhumation': 'd-shovel',
  'autorisation-transport-corps': 'd-car', 'certificat-indigence': 'd-handcoins', 'demande-aide-sociale': 'd-handheart',
  'declaration-ouverture-commerce': 'd-store', 'licence-debit-boissons': 'd-wine', 'autorisation-vente-ambulante': 'd-walk',
  'autorisation-kiosque': 'd-umbrella', 'attestation-siege-association': 'd-association', 'rendez-vous-mairie': 'd-calendar',
  'demande-audience-reclamation': 'd-chat', 'acces-documents-municipaux': 'd-folder',
};
export const serviceIcon = (id: string): string => SERVICE_ICON[id] ?? CATEGORIES[getServiceCat(id)]?.icon ?? 'd-file';
const getServiceCat = (id: string) => SERVICES.find((s) => s.id === id)?.categorie ?? 'autre';

export const CATEGORY_ORDER = ['etat-civil', 'urbanisme', 'fiscalite', 'commerce', 'transport', 'hygiene', 'evenements', 'social', 'autre'];

export const POPULAIRES = [
  'copie-integrale-acte-naissance',
  'declaration-naissance',
  'certificat-de-residence',
  'legalisation-signature',
  'copie-acte-mariage',
  'patente',
  'permis-de-construire',
  'enregistrement-taxi-moto',
];

// Montants de démonstration pour les démarches sans barème public trouvé.
const MONTANTS_DEMO: Record<string, number> = {
  'rectification-acte-etat-civil': 2000,
  'reconnaissance-enfant': 1500,
  'publication-bans': 5000,
  'permis-de-construire': 50000,
  'certificat-conformite-construction': 15000,
  'attribution-parcelle-municipale': 25000,
  'attestation-adresse': 1000,
  patente: 25000,
  'location-etal-boutique-marche': 5000,
  'taxe-enseigne-publicite': 15000,
  'taxe-enlevement-ordures': 3000,
  'occupation-domaine-public': 10000,
  'paiement-avis-recette': 5000,
  'enregistrement-taxi-moto': 10000,
  'badge-conducteur-taxi-moto': 3000,
  'vignette-stationnement-taxi': 5000,
  'abonnement-collecte-ordures': 2000,
  'certificat-hygiene-salubrite': 5000,
  'vidange-curage': 15000,
  'autorisation-manifestation': 5000,
  'autorisation-evenement-familial-voie-publique': 3000,
  'location-salle-municipale': 30000,
  'permis-inhumer-concession': 5000,
  'autorisation-transport-corps': 5000,
  'declaration-ouverture-commerce': 5000,
  'autorisation-vente-ambulante': 2000,
  'autorisation-kiosque': 10000,
  'attestation-siege-association': 2000,
};

export function montant(s: Service): number {
  if (typeof s.cout_fcfa === 'number') return s.cout_fcfa;
  return MONTANTS_DEMO[s.id] ?? 0;
}
export function montantEstIndicatif(s: Service) {
  return typeof s.cout_fcfa !== 'number' && (MONTANTS_DEMO[s.id] ?? 0) > 0;
}

export const getService = (id: string) => SERVICES.find((s) => s.id === id);

/* ---------------- Champs de formulaire par démarche ---------------- */
export interface Champ {
  name: string;
  label: string;
  type: 'text' | 'date' | 'select' | 'number' | 'textarea' | 'tel' | 'time';
  options?: string[];
  required?: boolean;
  hint?: string;
  half?: boolean;
  placeholder?: string;
}

const personne: Champ[] = [
  { name: 'pour', label: 'La demande concerne', type: 'select', options: ['Moi-même', 'Mon enfant', 'Mon conjoint', 'Un parent', 'Une autre personne (procuration)'], required: true },
  { name: 'nom', label: 'Nom', type: 'text', required: true, half: true },
  { name: 'prenom', label: 'Prénom(s)', type: 'text', required: true, half: true },
  { name: 'dateNaissance', label: 'Date de naissance', type: 'date', required: true, half: true },
  { name: 'lieuNaissance', label: 'Lieu de naissance', type: 'text', required: true, half: true, placeholder: 'Ex. Bangui' },
];

const filiation: Champ[] = [
  { name: 'pere', label: 'Nom complet du père', type: 'text', half: true },
  { name: 'mere', label: 'Nom complet de la mère', type: 'text', half: true },
];

const copies: Champ[] = [
  { name: 'numeroActe', label: 'Numéro de l’acte (si connu)', type: 'text', half: true, hint: 'Accélère la recherche dans les registres' },
  { name: 'copies', label: 'Nombre d’exemplaires', type: 'select', options: ['1', '2', '3', '4', '5'], required: true, half: true },
  { name: 'motif', label: 'Motif de la demande', type: 'select', options: ['Scolarité / examen', 'Passeport / carte d’identité', 'Emploi / concours', 'Mariage', 'Procédure judiciaire', 'Autre'], required: true },
];

const parcelle: Champ[] = [
  { name: 'adresse', label: 'Adresse / localisation de la parcelle', type: 'text', required: true, placeholder: 'Rue, repère proche…' },
  { name: 'quartierParcelle', label: 'Quartier', type: 'text', required: true, half: true },
  { name: 'superficie', label: 'Superficie (m²)', type: 'number', half: true },
  { name: 'titreFoncier', label: 'N° titre foncier / attestation de propriété', type: 'text', half: true },
  { name: 'nature', label: 'Nature des travaux', type: 'select', options: ['Construction neuve', 'Extension', 'Clôture', 'Réhabilitation', 'Démolition', 'Autre'], half: true },
  { name: 'description', label: 'Description du projet', type: 'textarea' },
];

const entreprise: Champ[] = [
  { name: 'raisonSociale', label: 'Nom du commerce / raison sociale', type: 'text', required: true },
  { name: 'activite', label: 'Activité exercée', type: 'text', required: true, half: true, placeholder: 'Ex. boutique, atelier, restaurant' },
  { name: 'nif', label: 'NIF / RCCM (si disponible)', type: 'text', half: true },
  { name: 'adresseActivite', label: 'Adresse de l’établissement', type: 'text', required: true },
];

const evenement: Champ[] = [
  { name: 'objet', label: 'Objet de l’événement', type: 'text', required: true },
  { name: 'dateEvt', label: 'Date', type: 'date', required: true, half: true },
  { name: 'heure', label: 'Heure de début', type: 'time', half: true },
  { name: 'lieuEvt', label: 'Lieu', type: 'text', required: true, half: true },
  { name: 'participants', label: 'Participants attendus', type: 'number', half: true },
];

const PAR_SERVICE: Record<string, Champ[]> = {
  'declaration-naissance': [
    { name: 'nomEnfant', label: 'Nom de l’enfant', type: 'text', required: true, half: true },
    { name: 'prenomEnfant', label: 'Prénom(s) de l’enfant', type: 'text', required: true, half: true },
    { name: 'sexe', label: 'Sexe', type: 'select', options: ['Féminin', 'Masculin'], required: true, half: true },
    { name: 'dateNaissance', label: 'Date de naissance', type: 'date', required: true, half: true },
    { name: 'lieuNaissance', label: 'Maternité / lieu de naissance', type: 'text', required: true, placeholder: 'Ex. Hôpital communautaire, Bangui' },
    ...filiation,
    { name: 'lienDeclarant', label: 'Vous êtes', type: 'select', options: ['Le père', 'La mère', 'Un proche', 'Personnel de santé'], required: true },
  ],
  'declaration-deces': [
    { name: 'nomDefunt', label: 'Nom et prénom(s) du défunt', type: 'text', required: true },
    { name: 'dateDeces', label: 'Date du décès', type: 'date', required: true, half: true },
    { name: 'lieuDeces', label: 'Lieu du décès', type: 'text', required: true, half: true },
    { name: 'dateNaissanceDefunt', label: 'Date de naissance du défunt', type: 'date', half: true },
    { name: 'lien', label: 'Lien avec le défunt', type: 'select', options: ['Enfant', 'Conjoint(e)', 'Parent', 'Frère / sœur', 'Autre'], required: true, half: true },
  ],
  'certificat-de-residence': [
    { name: 'adresse', label: 'Adresse de résidence', type: 'text', required: true, placeholder: 'Rue, repère, n° de porte' },
    { name: 'quartierRes', label: 'Quartier', type: 'text', required: true, half: true },
    { name: 'depuis', label: 'Résident depuis', type: 'date', required: true, half: true },
    { name: 'chefQuartier', label: 'Nom du chef de quartier', type: 'text', hint: 'Il pourra confirmer votre résidence' },
    { name: 'motif', label: 'Motif', type: 'select', options: ['Dossier administratif', 'Emploi', 'Banque', 'Scolarité', 'Autre'], required: true },
  ],
  'legalisation-signature': [
    { name: 'typeDoc', label: 'Type de document', type: 'select', options: ['Procuration', 'Attestation sur l’honneur', 'Contrat', 'Engagement', 'Autre'], required: true },
    { name: 'pages', label: 'Nombre de pages', type: 'number', required: true, half: true },
    { name: 'exemplaires', label: 'Nombre d’exemplaires', type: 'number', required: true, half: true },
  ],
  'certification-conforme-copies': [
    { name: 'typeDoc', label: 'Documents à certifier', type: 'text', required: true, placeholder: 'Ex. diplôme, relevé de notes' },
    { name: 'pages', label: 'Nombre de pages', type: 'number', required: true, half: true },
    { name: 'exemplaires', label: 'Copies par page', type: 'number', required: true, half: true },
  ],
  'publication-bans': [
    { name: 'epoux', label: 'Nom complet du futur époux', type: 'text', required: true },
    { name: 'epouse', label: 'Nom complet de la future épouse', type: 'text', required: true },
    { name: 'dateSouhaitee', label: 'Date de mariage souhaitée', type: 'date', required: true, half: true },
    { name: 'regime', label: 'Régime envisagé', type: 'select', options: ['Monogamie', 'Polygamie', 'Je ne sais pas encore'], half: true },
  ],
  'enregistrement-taxi-moto': [
    { name: 'immat', label: 'Immatriculation', type: 'text', required: true, half: true, placeholder: 'Ex. RCA 1234 AB' },
    { name: 'marque', label: 'Marque / modèle', type: 'text', required: true, half: true },
    { name: 'proprietaire', label: 'Propriétaire', type: 'text', required: true },
    { name: 'conducteur', label: 'Conducteur principal', type: 'text', half: true },
    { name: 'permis', label: 'N° de permis', type: 'text', half: true },
  ],
};

const PAR_CATEGORIE: Record<string, Champ[]> = {
  'etat-civil': [...personne, ...filiation, ...copies],
  urbanisme: parcelle,
  fiscalite: [...entreprise, { name: 'annee', label: 'Exercice / période', type: 'select', options: ['2026', '2025', '2024'], required: true }],
  commerce: [...entreprise, { name: 'surface', label: 'Surface occupée (m²)', type: 'number', half: true }, { name: 'ouverture', label: 'Date d’ouverture', type: 'date', half: true }],
  transport: PAR_SERVICE['enregistrement-taxi-moto'],
  hygiene: [
    { name: 'adresse', label: 'Adresse concernée', type: 'text', required: true },
    { name: 'quartierH', label: 'Quartier', type: 'text', required: true, half: true },
    { name: 'frequence', label: 'Fréquence souhaitée', type: 'select', options: ['Ponctuelle', 'Hebdomadaire', 'Mensuelle'], half: true },
    { name: 'description', label: 'Précisions', type: 'textarea' },
  ],
  evenements: evenement,
  social: [
    { name: 'situation', label: 'Situation familiale', type: 'select', options: ['Célibataire', 'Marié(e)', 'Veuf / veuve', 'Divorcé(e)'], required: true, half: true },
    { name: 'charges', label: 'Personnes à charge', type: 'number', required: true, half: true },
    { name: 'motif', label: 'Motif de la demande', type: 'textarea', required: true, hint: 'Soins, scolarité, logement…' },
  ],
  autre: [
    { name: 'objet', label: 'Objet', type: 'text', required: true },
    { name: 'description', label: 'Votre message', type: 'textarea', required: true },
  ],
};

export function champsPour(s: Service): Champ[] {
  return PAR_SERVICE[s.id] ?? PAR_CATEGORIE[s.categorie] ?? PAR_CATEGORIE.autre;
}
