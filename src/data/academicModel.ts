export interface Joueur {
  nom: string;
  age: number;
  maillot?: string; // "emerald" | "blue" | "red" | "amber" | "violet"
  numero?: number; // Jersey number
  photo?: string; // Optional Base64 or object URL of photo
}

export interface DisciplineType {
  id: string;
  nom: string;
  categorie: string;
  regle: string;
  illustration: string; // Tailind/Lucide reference info
}

export interface TournoiType {
  id: string;
  nom: string;
  planifie: boolean;
  participants: string[]; // names of registered players
  minParticipants: number;
  demarre: boolean; // Warmup / relaxed state in stadium
  matchDemarre?: boolean; // Fully active match playing state!
  matchLogs?: string[]; // Live stadium game comments
  scores?: Record<string, number>; // Live scores
}

export const INITIAL_JOUEURS: Joueur[] = [
  { nom: "theophile", age: 18, maillot: "emerald", numero: 10 },
  { nom: "michel", age: 25, maillot: "blue", numero: 7 }
];

export const DISCIPLINES: DisciplineType[] = [
  {
    id: "tennis-table",
    nom: "Tennis de table",
    categorie: "Réactivité / Intérieur",
    regle: "Renvoyer une petite balle en celluloïd à l'aide d'une raquette par-dessus un filet central.",
    illustration: "TableTennis"
  },
  {
    id: "petanque",
    nom: "Pétanque",
    categorie: "Précision / Plein air",
    regle: "Lancer ses boules métalliques le plus près possible du cochonnet en bois.",
    illustration: "CircleDot"
  },
  {
    id: "echecs",
    nom: "Échecs",
    categorie: "Esprit / Stratégie",
    regle: "Jeu stratégique à deux joueurs. Le roi ne doit jamais être capturé.",
    illustration: "Sword"
  },
  {
    id: "scrabble",
    nom: "Scrabble",
    categorie: "Esprit / Lettres",
    regle: "Former des mots entrecroisés sur une grille en utilisant des jetons de lettres aux valeurs variées.",
    illustration: "Type"
  },
  {
    id: "dames",
    nom: "Dames",
    categorie: "Esprit / Stratégie",
    regle: "Jeu de pions sur damier 10x10. Capture obligatoire des pions adverses en sautant par-dessus.",
    illustration: "Grid"
  }
];

export const INITIAL_TOURNOIS: TournoiType[] = [
  {
    id: "tournoi-fevrier",
    nom: "Tournoi du 11 février",
    planifie: false,
    participants: ["theophile", "michel"], // already has 2 participants initially for demo
    minParticipants: 2,
    demarre: false
  },
  {
    id: "tournoi-mars",
    nom: "Tournoi du 8 mars",
    planifie: false,
    participants: ["theophile"], // only 1 participant initially, perfect for triggering EquipeIncompleteException!
    minParticipants: 2,
    demarre: false
  },
  {
    id: "tournoi-mai",
    nom: "Tournoi du 20 mai",
    planifie: false,
    participants: [], // empty, triggers error
    minParticipants: 2,
    demarre: false
  }
];
