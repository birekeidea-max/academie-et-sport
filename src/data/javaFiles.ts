export interface JavaFile {
  name: string;
  path: string;
  description: string;
  content: string;
}

export const JAVA_FILES: JavaFile[] = [
  {
    name: "Main.java",
    path: "Main.java",
    description: "Classe principale contenant le point d'entrée, la gestion des menus interactifs avec Scanner et la capture des exceptions.",
    content: `import java.util.ArrayList;
import java.util.Scanner;

public class Main {
    private static ArrayList<Joueur> listeJoueurs = new ArrayList<>();
    
    // Initialisation des tournois avec l'interface Tournoi et le polymorphisme
    private static TournoiAcademique tournoiFevrier = new TournoiAcademique("Tournoi du 11 février", 2);
    private static TournoiAcademique tournoiMars = new TournoiAcademique("Tournoi du 8 mars", 2);
    private static TournoiAcademique tournoiMai = new TournoiAcademique("Tournoi du 20 mai", 2);

    public static void main(String[] args) {
        // Ajout de quelques joueurs initiaux pour commencer
        listeJoueurs.add(new Joueur("theophile", 18));
        listeJoueurs.add(new Joueur("michel", 25));
        
        Scanner scanner = new Scanner(System.in);
        int choixGeneral = 0;

        while (choixGeneral != 5) {
            System.out.println("\\n=================================");
            System.out.println("  ACADEMIE ET TOURNOIS SPORTIFS");
            System.out.println("=================================");
            System.out.println("1. Gérer les joueurs");
            System.out.println("2. Gérer les disciplines");
            System.out.println("3. Gérer les tournois");
            System.out.println("4. Voir les statistiques");
            System.out.println("5. Quitter");
            System.out.print("\\nVotre choix : ");

            try {
                String input = scanner.nextLine().trim();
                choixGeneral = Integer.parseInt(input);
            } catch (NumberFormatException e) {
                System.out.println("Erreur : Veuillez entrer un nombre valide.");
                continue;
            }

            switch (choixGeneral) {
                case 1:
                    gererJoueurs(scanner);
                    break;
                case 2:
                    gererDisciplines(scanner);
                    break;
                case 3:
                    gererTournois(scanner);
                    break;
                case 4:
                    afficherStatistiques();
                    break;
                case 5:
                    System.out.println("Fin du programme. Merci d'avoir utilisé l'application !");
                    break;
                default:
                    System.out.println("Erreur : Choix invalide. Veuillez choisir entre 1 et 5.");
            }
        }
        scanner.close();
    }

    private static void gererJoueurs(Scanner scanner) {
        int choix = 0;
        while (choix != 5) {
            System.out.println("\\n===== GESTION DES JOUEURS =====");
            System.out.println("1. Ajouter un joueur");
            System.out.println("2. Afficher les joueurs");
            System.out.println("3. Rechercher un joueur");
            System.out.println("4. Supprimer un joueur");
            System.out.println("5. Retour");
            System.out.print("\\nChoix : ");

            try {
                choix = Integer.parseInt(scanner.nextLine().trim());
            } catch (NumberFormatException e) {
                System.out.println("Erreur : Veuillez entrer un nombre valide.");
                continue;
            }

            switch (choix) {
                case 1:
                    System.out.print("Nom : ");
                    String nom = scanner.nextLine().trim();
                    System.out.print("Age : ");
                    int age;
                    try {
                        age = Integer.parseInt(scanner.nextLine().trim());
                        
                        // Déclenchement de l'exception personnalisée
                        if (age < 10) {
                            throw new AgeInvalideException("Age inférieur à 10 ans.");
                        }
                        
                        // Création et stockage du joueur
                        Joueur j = new Joueur(nom, age);
                        listeJoueurs.add(j);
                        System.out.println("\\nJoueur ajouté avec succès.");
                    } catch (NumberFormatException e) {
                        System.out.println("Erreur : L'âge doit être un entier.");
                    } catch (AgeInvalideException e) {
                        // Gestion de l'exception
                        System.err.println("\\nErreur : " + e.getMessage());
                    }
                    break;

                case 2:
                    System.out.println("\\n===== LISTE DES JOUEURS =====");
                    if (listeJoueurs.isEmpty()) {
                        System.out.println("(Aucun joueur enregistré)");
                    } else {
                        for (int i = 0; i < listeJoueurs.size(); i++) {
                            Joueur joueur = listeJoueurs.get(i);
                            System.out.println((i + 1) + ". " + joueur.getNom() + " (" + joueur.getAge() + " ans)");
                        }
                    }
                    break;

                case 3:
                    System.out.print("Entrez le nom : ");
                    String nomRecherche = scanner.nextLine().trim();
                    boolean trouve = false;
                    for (Joueur j : listeJoueurs) {
                        if (j.getNom().equalsIgnoreCase(nomRecherche)) {
                            System.out.println("\\nJoueur trouvé :");
                            System.out.println("Nom : " + j.getNom());
                            System.out.println("Age : " + j.getAge() + " ans");
                            trouve = true;
                            break;
                        }
                    }
                    if (!trouve) {
                        System.out.println("\\nAucun joueur trouvé avec le nom : " + nomRecherche);
                    }
                    break;

                case 4:
                    System.out.print("Nom du joueur : ");
                    String nomSupprimer = scanner.nextLine().trim();
                    boolean supprime = false;
                    for (int i = 0; i < listeJoueurs.size(); i++) {
                        if (listeJoueurs.get(i).getNom().equalsIgnoreCase(nomSupprimer)) {
                            listeJoueurs.remove(i);
                            System.out.println("\\n" + nomSupprimer + " supprimé avec succès.");
                            supprime = true;
                            break;
                        }
                    }
                    if (!supprime) {
                        System.out.println("\\nAucun joueur portant ce nom.");
                    }
                    break;

                case 5:
                    // Retour au menu principal
                    break;
                default:
                    System.out.println("Choix invalide.");
            }
        }
    }

    private static void gererDisciplines(Scanner scanner) {
        int choix = 0;
        int optionRegle = 0;
        
        while (optionRegle != 6) {
            System.out.println("\\n===== DISCIPLINES =====");
            System.out.println("1. Tennis de table");
            System.out.println("2. Pétanque");
            System.out.println("3. Échecs");
            System.out.println("4. Scrabble");
            System.out.println("5. Dames");
            System.out.println("6. Retour");
            System.out.print("\\nVoir les règles d'une discipline (1-5 ou 6 pour retour) : ");

            try {
                optionRegle = Integer.parseInt(scanner.nextLine().trim());
            } catch (NumberFormatException e) {
                System.out.println("Erreur : Veuillez entrer un numéro de 1 à 6.");
                continue;
            }

            if (optionRegle >= 1 && optionRegle <= 5) {
                // Polymorphisme : Utilisation d'une référence de classe abstraite
                Discipline discipline = null;
                switch (optionRegle) {
                    case 1:
                        discipline = new TennisTable();
                        break;
                    case 2:
                        discipline = new Petanque();
                        break;
                    case 3:
                        discipline = new Echecs();
                        break;
                    case 4:
                        discipline = new Scrabble();
                        break;
                    case 5:
                        discipline = new Dames();
                        break;
                }
                
                if (discipline != null) {
                    System.out.println("\\n---------------------------------");
                    System.out.println("Discipline : " + discipline.getNom());
                    System.out.print("Règle : ");
                    discipline.afficherRegle(); // Appel dynamique de la méthode (Polymorphisme)
                    System.out.println("---------------------------------");
                }
            } else if (optionRegle != 6) {
                System.out.println("Option invalide.");
            }
        }
    }

    private static void gererTournois(Scanner scanner) {
        int choix = 0;
        while (choix != 6) {
            System.out.println("\\n===== TOURNOIS =====");
            System.out.println("1. Gérer: " + tournoiFevrier.getNom() + (tournoiFevrier.isPlanifie() ? " [PLANIFIE]" : " [NON CREE]"));
            System.out.println("2. Gérer: " + tournoiMars.getNom() + (tournoiMars.isPlanifie() ? " [PLANIFIE]" : " [NON CREE]"));
            System.out.println("3. Gérer: " + tournoiMai.getNom() + (tournoiMai.isPlanifie() ? " [PLANIFIE]" : " [NON CREE]"));
            System.out.println("4. Voir tous les participants par tournoi");
            System.out.println("5. Retour");
            System.out.print("\\nChoix : ");

            try {
                choix = Integer.parseInt(scanner.nextLine().trim());
            } catch (NumberFormatException e) {
                System.out.println("Erreur : Entrez un nombre.");
                continue;
            }

            if (choix >= 1 && choix <= 3) {
                TournoiAcademique tSelected = null;
                if (choix == 1) tSelected = tournoiFevrier;
                else if (choix == 2) tSelected = tournoiMars;
                else tSelected = tournoiMai;

                gererTournoiIndividuel(scanner, tSelected);
            } else if (choix == 4) {
                System.out.println("\\n===== PARTICIPANTS DES TOURNOIS =====");
                tournoiFevrier.afficherParticipants();
                tournoiMars.afficherParticipants();
                tournoiMai.afficherParticipants();
            } else if (choix == 5) {
                break;
            } else {
                System.out.println("Choix invalide.");
            }
        }
    }

    private static void gererTournoiIndividuel(Scanner scanner, TournoiAcademique tournoi) {
        int choix = 0;
        while (choix != 4) {
            System.out.println("\\n--- " + tournoi.getNom().toUpperCase() + " ---");
            System.out.println("Statut actuel : " + (tournoi.isPlanifie() ? "Planifié" : "Non créé"));
            System.out.println("Inscriptions : " + tournoi.getParticipants().size() + " inscrit(s) (Minimum : " + tournoi.getMinParticipants() + ")");
            System.out.println("1. Planifier / Créer le tournoi");
            System.out.println("2. Inscrire un joueur");
            System.out.println("3. Démarrer le tournoi (Vérifier capacité)");
            System.out.println("4. Retour");
            System.out.print("\\nVotre choix pour ce tournoi : ");

            try {
                choix = Integer.parseInt(scanner.nextLine().trim());
            } catch (NumberFormatException e) {
                System.out.println("Erreur de format.");
                continue;
            }

            switch (choix) {
                case 1:
                    tournoi.planifier(); // Utilise la méthode de l'interface
                    break;
                case 2:
                    System.out.print("Nom du joueur : ");
                    String nomJoueur = scanner.nextLine().trim();
                    // Vérifier si le joueur existe dans l'académie
                    boolean joueurExiste = false;
                    for (Joueur j : listeJoueurs) {
                        if (j.getNom().equalsIgnoreCase(nomJoueur)) {
                            joueurExiste = true;
                            break;
                        }
                    }
                    if (joueurExiste) {
                        tournoi.inscrireJoueur(nomJoueur); // Utilise la méthode de l'interface
                    } else {
                        System.out.println("\\nErreur : Le joueur '" + nomJoueur + "' n'est pas enregistré dans l'académie.");
                        System.out.println("Veuillez d'abord l'ajouter dans la Gestion des Joueurs.");
                    }
                    break;
                case 3:
                    try {
                        tournoi.demarrerTournoi();
                    } catch (EquipeIncompleteException e) {
                        System.err.println("\\nErreur : " + e.getMessage());
                    }
                    break;
                case 4:
                    break;
                default:
                    System.out.println("Option invalide.");
            }
        }
    }

    private static void afficherStatistiques() {
        System.out.println("\\n===== STATISTIQUES DETAILLEES =====");
        System.out.println("Nombre total de joueurs enregistrés : " + listeJoueurs.size());
        
        int tournoisCrees = 0;
        if (tournoiFevrier.isPlanifie()) tournoisCrees++;
        if (tournoiMars.isPlanifie()) tournoisCrees++;
        if (tournoiMai.isPlanifie()) tournoisCrees++;
        
        System.out.println("Tournois planifiés / créés : " + tournoisCrees + " sur 3");
        System.out.println("\\nParticipants par tournoi :");
        System.out.println("- " + tournoiFevrier.getNom() + " : " + tournoiFevrier.getParticipants().size() + " joueur(s)");
        System.out.println("- " + tournoiMars.getNom() + " : " + tournoiMars.getParticipants().size() + " joueur(s)");
        System.out.println("- " + tournoiMai.getNom() + " : " + tournoiMai.getParticipants().size() + " joueur(s)");
        System.out.println("====================================");
    }
}
`,
  },
  {
    name: "Joueur.java",
    path: "Joueur.java",
    description: "Classe de données représentant un athlète de l'académie, utilisant l'encapsulation avec des attributs privés et des getters/setters.",
    content: `/**
 * Classe représentant un Joueur de l'académie.
 * Illustre le principe d'encapsulation (attributs privés avec accesseurs).
 */
public class Joueur {
    private String nom;
    private int age;

    /**
     * Constructeur par défaut
     */
    public Joueur() {
        this.nom = "Inconnu";
        this.age = 10;
    }

    /**
     * Constructeur surchargé avec paramètres
     * @param nom Nom du joueur
     * @param age Âge du joueur
     */
    public Joueur(String nom, int age) {
        this.nom = nom;
        this.age = age;
    }

    // Getters et Setters pour l'encapsulation
    public String getNom() {
        return nom;
    }

    public void setNom(String nom) {
        this.nom = nom;
    }

    public int getAge() {
        return age;
    }

    public void setAge(int age) {
        if (age >= 10) {
            this.age = age;
        } else {
            System.out.println("Erreur: Âge trop bas.");
        }
    }
}
`,
  },
  {
    name: "Discipline.java",
    path: "Discipline.java",
    description: "Classe abstraite servant de base pour toutes les disciplines de l'académie. Elle contient des constructeurs et déclare une méthode abstraite.",
    content: `/**
 * Classe abstraite de base représentant une Discipline sportive.
 * Tous les sports héritent de cette classe.
 */
public abstract class Discipline {
    private String nom;
    private String categorie;

    /**
     * Constructeur de la discipline abstraite
     */
    public Discipline(String nom, String categorie) {
        this.nom = nom;
        this.categorie = categorie;
    }

    public String getNom() {
        return nom;
    }

    public String getCategorie() {
        return categorie;
    }

    /**
     * Méthode abstraite devant être redéfinie par toutes les sous-classes.
     * Illustre le polymorphisme et l'héritage.
     */
    public abstract void afficherRegle();
}
`,
  },
  {
    name: "Echecs.java",
    path: "Echecs.java",
    description: "Sous-classe de Discipline représentant les Échecs, redéfinissant la règle de jeu.",
    content: `public class Echecs extends Discipline {
    
    public Echecs() {
        super("Échecs", "Esprit / Stratégie");
    }

    @Override
    public void afficherRegle() {
        System.out.println("Jeu stratégique à deux joueurs. Le roi ne doit jamais être capturé.");
    }
}
`,
  },
  {
    name: "Dames.java",
    path: "Dames.java",
    description: "Sous-classe de Discipline représentant le jeu de Dames.",
    content: `public class Dames extends Discipline {
    
    public Dames() {
        super("Dames", "Esprit / Stratégie");
    }

    @Override
    public void afficherRegle() {
        System.out.println("Jeu de pions sur damier 10x10. Capture obligatoire des pions adverses en sautant par-dessus.");
    }
}
`,
  },
  {
    name: "Scrabble.java",
    path: "Scrabble.java",
    description: "Sous-classe de Discipline représentant le Scrabble.",
    content: `public class Scrabble extends Discipline {
    
    public Scrabble() {
        super("Scrabble", "Esprit / Lettres");
    }

    @Override
    public void afficherRegle() {
        System.out.println("Former des mots entrecroisés sur une grille en utilisant des jetons de lettres aux valeurs variées.");
    }
}
`,
  },
  {
    name: "Petanque.java",
    path: "Pétanque.java",
    description: "Sous-classe de Discipline représentant la Pétanque.",
    content: `public class Petanque extends Discipline {
    
    public Petanque() {
        super("Pétanque", "Précision / Plein air");
    }

    @Override
    public void afficherRegle() {
        System.out.println("Lancer ses boules métalliques le plus près possible du cochonnet en bois.");
    }
}
`,
  },
  {
    name: "TennisTable.java",
    path: "TennisTable.java",
    description: "Sous-classe de Discipline représentant le Tennis de Table.",
    content: `public class TennisTable extends Discipline {
    
    public TennisTable() {
        super("Tennis de table", "Réactivité / Intérieur");
    }

    @Override
    public void afficherRegle() {
        System.out.println("Renvoyer une petite balle en celluloïd à l'aide d'une raquette par-dessus un filet central.");
    }
}
`,
  },
  {
    name: "Tournoi.java",
    path: "Tournoi.java",
    description: "Interface définissant le contrat de planification de tournois et d'inscription d'athlètes.",
    content: `/**
 * Interface représentant l'abstraction d'un Tournoi.
 * Établit un protocole strict de planification et d'inscription.
 */
public interface Tournoi {
    /**
     * Planifier d'une manière générale le calendrier du tournoi.
     */
    void planifier();

    /**
     * Inscrire un joueur par son nom au tournoi.
     * @param nomJoueur Nom de l'athlète à enregistrer.
     */
    void inscrireJoueur(String nomJoueur);
}
`,
  },
  {
    name: "TournoiAcademique.java",
    path: "TournoiAcademique.java",
    description: "Classe concrète qui implémente l'interface Tournoi, gère la liste dynamique des participants et valide le nombre minimal de joueurs requis.",
    content: `import java.util.ArrayList;

public class TournoiAcademique implements Tournoi {
    private String nom;
    private ArrayList<String> participants;
    private boolean planifie;
    private int minParticipants;

    public TournoiAcademique(String nom, int minParticipants) {
        this.nom = nom;
        this.participants = new ArrayList<>();
        this.planifie = false;
        this.minParticipants = minParticipants;
    }

    public String getNom() {
        return nom;
    }

    public ArrayList<String> getParticipants() {
        return participants;
    }

    public boolean isPlanifie() {
        return planifie;
    }

    public int getMinParticipants() {
        return minParticipants;
    }

    @Override
    public void planifier() {
        this.planifie = true;
        System.out.println("\\n" + nom + " créé avec succès.");
    }

    @Override
    public void inscrireJoueur(String nomJoueur) {
        if (!participants.contains(nomJoueur)) {
            participants.add(nomJoueur);
            System.out.println("\\n" + nomJoueur + " inscrit au tournoi.");
        } else {
            System.out.println("\\n" + nomJoueur + " est déjà inscrit à ce tournoi.");
        }
    }

    /**
     * Démarre le tournoi et lance une exception si le nombre minimum requis n'est pas atteint.
     * @throws EquipeIncompleteException constructeur d'exception personnalisée
     */
    public void demarrerTournoi() throws EquipeIncompleteException {
        if (!planifie) {
            System.out.println("\\nImpossible de démarrer : le tournoi n'est pas encore planifié !");
            return;
        }

        System.out.println("\\nTertiaire : Vérification du nombre minimum de joueurs pour " + nom + "...");
        if (participants.size() < minParticipants) {
            System.out.println("Impossible de démarrer le tournoi.");
            System.err.println("Erreur :");
            throw new EquipeIncompleteException("Equipe incomplète.");
        }

        System.out.println("\\nDémarre avec succès ! Le tournoi " + nom + " commence avec " + participants.size() + " participants.");
    }

    public void afficherParticipants() {
        System.out.println("- " + nom + " : " + (planifie ? "Créé" : "Non créé"));
        if (participants.isEmpty()) {
            System.out.println("  Aucun participant inscrit.");
        } else {
            for (int i = 0; i < participants.size(); i++) {
                System.out.println("  " + (i + 1) + ". " + participants.get(i));
            }
        }
    }
}
`,
  },
  {
    name: "AgeInvalideException.java",
    path: "AgeInvalideException.java",
    description: "Classe d'exception personnalisée pour interdire l'inscription de joueurs de moins de 10 ans.",
    content: `/**
 * Exception personnalisée jetée quand l'âge d'un joueur est inférieur au minimum requis de 10 ans.
 */
public class AgeInvalideException extends Exception {
    public AgeInvalideException(String message) {
        super(message);
    }
}
`,
  },
  {
    name: "EquipeIncompleteException.java",
    path: "EquipeIncompleteException.java",
    description: "Classe d'exception personnalisée levée lorsqu'un tournoi tente de démarrer sans le quorum minimum requis de 2 joueurs.",
    content: `/**
 * Exception personnalisée jetée lorsque le quorum minimum de participants à un tournoi n'est pas atteint.
 */
public class EquipeIncompleteException extends Exception {
    public EquipeIncompleteException(String message) {
        super(message);
    }
}
`,
  }
];
