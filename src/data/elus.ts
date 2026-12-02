// Élus, contacts et réseaux, issu de docs/research/elus.json (recherche du 2 déc. 2026).
// « verifie: false » = information de presse non confirmée par une source officielle.

export interface Elu {
  nom: string | null;
  fonction: string;
  depuis?: string | null;
  bio?: string | null;
  photo?: string | null;
  source?: string | null;
  verifie?: boolean;
}

export const ELUS: Record<'bangui' | 'bimbo', { maire: Elu; adjoints: Elu[]; sg?: Elu | null; historique: Elu[]; priorites?: string[] }> = {
  bangui: {
    maire: {
      nom: 'Prisca Roseline Mano',
      fonction: 'Maire de la Ville de Bangui',
      depuis: 'juin 2026',
      bio: 'Première femme élue maire de Bangui et premier maire élu depuis 1988 (élue le 17 juin 2026, installée le 19 juin pour un mandat de 7 ans). Née à Bangui, diplômée en gestion des entreprises, cheffe d’entreprise dans le BTP.',
      photo: '/images/elus/bangui-maire-portrait.webp',
      source: 'https://www.radiondekeluka.org/101595-municipalite-prisca-roseline-mano-elue-maire-de-bangui',
    },
    priorites: ['Assainissement et gestion des déchets', 'Voirie et curage des caniveaux', 'Lutte contre les inondations', 'Mobilité urbaine', 'Numérisation des services municipaux'],
    adjoints: [
      { nom: 'Rolly Christian Beya', photo: '/images/elus/bangui-adjoint1.webp', fonction: '1er adjoint au maire', depuis: 'juin 2026', source: 'https://acap-rca.com/2026/06/20/bangui-le-nouveau-bureau-executif-de-la-mairie-officiellement-installe/' },
      { nom: 'Prisca Diane Ko-Yapendé', photo: '/images/elus/bangui-adjoint2.webp', fonction: '2e adjointe au maire', depuis: 'juin 2026' },
      { nom: 'Junior Adonis Vidakpa', photo: '/images/elus/bangui-adjoint3.webp', fonction: '3e adjoint au maire', depuis: 'juin 2026' },
    ],
    sg: { nom: 'David Gbeti', fonction: 'Secrétaire général de la Mairie', verifie: false },
    historique: [
      { nom: 'Marie Léontine Yangba Wéyébona-Bona', fonction: 'Présidente intérimaire de la délégation spéciale', depuis: '2025 à 2026' },
      { nom: 'Émile Gros Raymond Nakombo', fonction: 'Président de la délégation spéciale', depuis: '2016 à 2025' },
      { nom: 'Hyacinthe Wodobodé', fonction: 'Présidente de la délégation spéciale', depuis: '2014 à 2016' },
      { nom: 'Catherine Samba-Panza', fonction: 'Présidente de la délégation spéciale', depuis: '2013 à 2014' },
      { nom: 'Nazaire Yalanga', fonction: 'Président de la délégation spéciale', depuis: '2011 à 2013' },
      { nom: 'Jean-Barkès Gombé-Ketté', fonction: 'Président de la délégation spéciale', depuis: '2003 à 2011' },
    ],
  },
  bimbo: {
    maire: {
      nom: 'Armand-Rock Souabiti',
      fonction: 'Maire de la Commune de Bimbo',
      depuis: '2026',
      bio: 'Présenté comme « 1er Maire de la 7e République de Bimbo ». Information à confirmer auprès de la mairie.',
      photo: '/images/elus/bimbo-maire-portrait.webp',
      verifie: false,
    },
    adjoints: [],
    sg: null,
    historique: [
      { nom: 'Jacqueline Belema', fonction: 'Maire intérimaire', depuis: '2025 à 2026' },
      { nom: 'Odon Omoko-Boumon', fonction: 'Président de la délégation spéciale', depuis: '2018 à 2020' },
    ],
  },
};

export const ARRONDISSEMENTS_BANGUI: { numero: number; maire: string | null; note?: string }[] = [
  { numero: 1, maire: 'Achta Kamine' },
  { numero: 2, maire: null },
  { numero: 3, maire: null, note: 'Élection annulée par le Conseil constitutionnel' },
  { numero: 4, maire: 'Obed Josué Fendakpa' },
  { numero: 5, maire: 'Alain Guy Blaise Yemo' },
  { numero: 6, maire: 'Crépin Ngoko-Nzengue' },
  { numero: 7, maire: 'Sylvie Adama Koligba' },
  { numero: 8, maire: 'Doning Chanel Kobiang' },
  { numero: 9, maire: 'Frankie Waradagui Yilingou', note: 'Landja-Mboko, rattaché à Bangui en 2021' },
];

export const CONTACTS = {
  bangui: {
    adresse: 'Hôtel de ville, Rue Valéry Giscard d’Estaing, BP 789 Bangui',
    tel: '+236 21 61 88 24',
    email: null as string | null,
    horaires: 'Du lundi au vendredi · 7h30 à 15h30 (à confirmer)',
  },
  bimbo: {
    adresse: 'Mairie de Bimbo, Bimbo Centre',
    tel: null as string | null,
    email: null as string | null,
    horaires: 'Du lundi au vendredi · 7h30 à 15h30 (à confirmer)',
  },
};

export const RESEAUX: Record<'bangui' | 'bimbo', { label: string; url: string; icon: string; officiel?: boolean }[]> = {
  bangui: [
    { label: 'Facebook · Mairie De Bangui - RCA', url: 'https://www.facebook.com/mairiedebangui/', icon: 'facebook', officiel: true },
    { label: 'X · @MBangui', url: 'https://x.com/mbangui', icon: 'xsocial', officiel: false },
  ],
  bimbo: [{ label: 'Facebook · Commune de Bimbo', url: 'https://www.facebook.com/communede.bimbo.7/', icon: 'facebook', officiel: false }],
};

export const ACTUALITES: { titre: string; date: string; resume: string; source?: string; commune: 'bangui' | 'bimbo'; tag: string }[] = [
  { titre: 'Course de pirogues du 68e anniversaire de la République', date: '30 nov. 2026', resume: 'Organisée par la mairie sur l’Oubangui en présence du Président de la République ; l’équipe du 6e arrondissement termine deuxième.', source: 'https://lengosongo.cf', commune: 'bangui', tag: 'Événement' },
  { titre: 'Le maire du 6e arrondissement dresse le bilan de ses 100 jours', date: '24 nov. 2026', resume: 'Crépin Ngoko-Nzengue revient sur les actions engagées et les perspectives pour l’arrondissement.', source: 'https://www.radiondekeluka.org/', commune: 'bangui', tag: 'Arrondissements' },
  { titre: 'Bangui et Kigali : la maire veut s’inspirer du modèle rwandais', date: '9 nov. 2026', resume: 'De retour d’un atelier à Kigali sur la gouvernance à l’ère de l’IA, la maire a évoqué une coopération et la participation citoyenne à la propreté de la ville.', commune: 'bangui', tag: 'Coopération' },
  { titre: 'Le PNUD renforce les capacités de la Mairie', date: '11 sept. 2026', resume: 'Remise de matériel informatique et de fournitures pour moderniser l’administration municipale.', source: 'https://lengosongo.cf/', commune: 'bangui', tag: 'Modernisation' },
  { titre: 'La nouvelle équipe municipale reçue par le Président', date: '25 juin 2026', resume: 'La maire et ses trois adjoints ont présenté l’état des lieux ; soutien à l’opération de salubrité « Kwa Ti Kôdrô » chaque samedi.', source: 'https://lengosongo.cf/', commune: 'bangui', tag: 'Institution' },
  { titre: 'Installation officielle du bureau exécutif', date: '19 juin 2026', resume: 'La maire et ses trois adjoints installés pour un mandat de sept ans.', source: 'https://acap-rca.com/2026/06/20/bangui-le-nouveau-bureau-executif-de-la-mairie-officiellement-installe/', commune: 'bangui', tag: 'Institution' },
  { titre: 'Prisca Roseline Mano élue maire de Bangui', date: '17 juin 2026', resume: 'Première maire élue depuis 1988, avec 30 voix contre 29.', source: 'https://www.radiondekeluka.org/101595-municipalite-prisca-roseline-mano-elue-maire-de-bangui', commune: 'bangui', tag: 'Élection' },
  { titre: 'Élection des maires d’arrondissement', date: 'Du 3 au 9 juin 2026', resume: 'Les conseillers municipaux élisent les maires d’arrondissement, une première depuis 38 ans.', commune: 'bangui', tag: 'Élection' },
];
