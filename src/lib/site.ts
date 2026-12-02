// Configuration générale du portail (communes, navigation, réseaux).
// Les noms des élus et contacts viennent de src/data/elus.ts (recherche).

export const SITE = {
  nom: 'Mairie Connect',
  baseline: 'Le portail citoyen de la Mairie de Bangui',
  description:
    'Faites vos démarches municipales en ligne : état civil, urbanisme, taxes, signalements, rendez-vous. Rapide, simple, même avec peu de réseau.',
};

export const COMMUNES = {
  bangui: {
    id: 'bangui',
    nom: 'Bangui',
    titre: 'Mairie de Bangui',
    sousTitre: 'Capitale de la République centrafricaine',
    prefixe: 'BG',
    centre: [4.3947, 18.5582] as [number, number],
    zoom: 12,
    arrondissements: 9,
  },
  bimbo: {
    id: 'bimbo',
    nom: 'Bimbo',
    titre: 'Mairie de Bimbo',
    sousTitre: 'Commune de la préfecture de Bangui',
    prefixe: 'BM',
    centre: [4.3307, 18.5165] as [number, number],
    zoom: 13,
    arrondissements: 0,
  },
} as const;

export const NAV = [
  { href: '/', label: 'Accueil', icon: 'home' },
  { href: '/services', label: 'Démarches', icon: 'grid' },
  { href: '/suivi', label: 'Suivi', icon: 'search' },
  { href: '/carte', label: 'Carte', icon: 'map' },
  { href: '/mon-espace', label: 'Mon espace', icon: 'user' },
];

export const NAV_DESKTOP = [
  { href: '/services', label: 'Démarches' },
  { href: '/mairie', label: 'La Mairie' },
  { href: '/carte', label: 'Carte & quartiers' },
  { href: '/signaler', label: 'Signaler' },
  { href: '/actualites', label: 'Actualités' },
];
