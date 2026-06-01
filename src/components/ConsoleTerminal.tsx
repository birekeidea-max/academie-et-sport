import React, { useState, useEffect, useRef } from "react";
import { Terminal, Play, RotateCcw, ShieldAlert, CheckCircle, ArrowRight, CornerDownLeft, Sparkles } from "lucide-react";
import { Joueur, TournoiType, DISCIPLINES, DisciplineType } from "../data/academicModel";

interface ConsoleTerminalProps {
  players: Joueur[];
  setPlayers: React.Dispatch<React.SetStateAction<Joueur[]>>;
  tournaments: TournoiType[];
  setTournaments: React.Dispatch<React.SetStateAction<TournoiType[]>>;
}

interface LogLine {
  text: string;
  type: "input" | "info" | "success" | "error" | "header" | "menu" | "regular";
  timestamp: string;
}

export default function ConsoleTerminal({
  players,
  setPlayers,
  tournaments,
  setTournaments
}: ConsoleTerminalProps) {
  const [logs, setLogs] = useState<LogLine[]>([]);
  const [currentInput, setCurrentInput] = useState("");
  const [terminalState, setTerminalState] = useState<
    | "MAIN_MENU"
    | "PLAYERS_MENU"
    | "DISCIPLINES_MENU"
    | "TOURNAMENTS_MENU"
    | "TOURNAMENT_INDIVIDUAL_MENU"
    | "PLAYERS_ADD_NOM"
    | "PLAYERS_ADD_AGE"
    | "PLAYERS_SEARCH"
    | "PLAYERS_DELETE"
    | "TOURNAMENT_REGISTER_PLAYER"
  >("MAIN_MENU");

  // Auxiliary properties for step-by-step inputs
  const [selectedTournamentId, setSelectedTournamentId] = useState<string | null>(null);
  const [tempPlayerName, setTempPlayerName] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const logsEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const getTimestamp = () => {
    return new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  };

  const addLog = (text: string, type: LogLine["type"] = "regular") => {
    setLogs((prev) => [...prev, { text, type, timestamp: getTimestamp() }]);
  };

  // Pre-populate terminal standard welcomes on mount
  useEffect(() => {
    resetTerminal();
  }, []);

  // Sync scroll to details
  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs, isTyping]);

  const resetTerminal = () => {
    setLogs([]);
    setTerminalState("MAIN_MENU");
    setSelectedTournamentId(null);
    setTempPlayerName("");
    
    // Custom welcome logs
    setLogs([
      { text: "Initialisation de l'Académie Sportive... OK", type: "success", timestamp: getTimestamp() },
      { text: "", type: "regular", timestamp: getTimestamp() },
      { text: "=================================", type: "header", timestamp: getTimestamp() },
      { text: "  ACADEMIE ET TOURNOIS SPORTIFS  ", type: "header", timestamp: getTimestamp() },
      { text: "=================================", type: "header", timestamp: getTimestamp() },
      { text: "1. Gérer les joueurs", type: "menu", timestamp: getTimestamp() },
      { text: "2. Gérer les disciplines", type: "menu", timestamp: getTimestamp() },
      { text: "3. Gérer les tournois", type: "menu", timestamp: getTimestamp() },
      { text: "4. Voir les statistiques", type: "menu", timestamp: getTimestamp() },
      { text: "5. Quitter", type: "menu", timestamp: getTimestamp() },
    ]);
  };

  // Render any given state instructions / headers
  const displayMenuText = (state: typeof terminalState, tournamentIdContext: string | null = null) => {
    switch (state) {
      case "MAIN_MENU":
        addLog("=================================", "header");
        addLog("  ACADEMIE ET TOURNOIS SPORTIFS", "header");
        addLog("=================================", "header");
        addLog("1. Gérer les joueurs", "menu");
        addLog("2. Gérer les disciplines", "menu");
        addLog("3. Gérer les tournois", "menu");
        addLog("4. Voir les statistiques", "menu");
        addLog("5. Quitter", "menu");
        break;
      case "PLAYERS_MENU":
        addLog("===== GESTION DES JOUEURS =====", "header");
        addLog("1. Ajouter un joueur", "menu");
        addLog("2. Afficher les joueurs", "menu");
        addLog("3. Rechercher un joueur", "menu");
        addLog("4. Supprimer un joueur", "menu");
        addLog("5. Retour", "menu");
        break;
      case "DISCIPLINES_MENU":
        addLog("===== DISCIPLINES =====", "header");
        addLog("1. Tennis de table", "menu");
        addLog("2. Pétanque", "menu");
        addLog("3. Échecs", "menu");
        addLog("4. Scrabble", "menu");
        addLog("5. Dames", "menu");
        addLog("6. Retour", "menu");
        break;
      case "TOURNAMENTS_MENU": {
        addLog("===== TOURNOIS =====", "header");
        const t0 = tournaments.find(t => t.id === "tournoi-fevrier");
        const t1 = tournaments.find(t => t.id === "tournoi-mars");
        const t2 = tournaments.find(t => t.id === "tournoi-mai");
        addLog(`1. Gérer: ${t0?.nom} ${t0?.planifie ? "[PLANIFIE]" : "[NON CREE]"}`, "menu");
        addLog(`2. Gérer: ${t1?.nom}  ${t1?.planifie ? "[PLANIFIE]" : "[NON CREE]"}`, "menu");
        addLog(`3. Gérer: ${t2?.nom}   ${t2?.planifie ? "[PLANIFIE]" : "[NON CREE]"}`, "menu");
        addLog("4. Voir tous les participants par tournoi", "menu");
        addLog("5. Retour", "menu");
        break;
      }
      case "TOURNAMENT_INDIVIDUAL_MENU": {
        const tournamentSelected = tournaments.find(t => t.id === tournamentIdContext);
        if (tournamentSelected) {
          addLog(`--- ${tournamentSelected.nom.toUpperCase()} ---`, "header");
          addLog(`Statut actuel : ${tournamentSelected.planifie ? "⚡ Planifié" : "⚪ Non créé"}`, "info");
          addLog(`Inscriptions : ${tournamentSelected.participants.length} inscrit(s) (Minimum requis : ${tournamentSelected.minParticipants})`, "info");
          addLog("1. Planifier / Créer le tournoi", "menu");
          addLog("2. Inscrire un joueur", "menu");
          addLog("3. Démarrer le tournoi (Vérifier capacité)", "menu");
          addLog("4. Retour", "menu");
        }
        break;
      }
      default:
        break;
    }
  };

  // Simulated keyboard input parser (Scanner logic)
  const processInput = (userInput: string) => {
    const trimmedInput = userInput.trim();
    if (!trimmedInput) return;

    addLog(`Your input: ${trimmedInput}`, "input");

    // Finite State Machine representing scanner actions
    switch (terminalState) {
      case "MAIN_MENU": {
        const choice = parseInt(trimmedInput);
        if (isNaN(choice)) {
          addLog("Erreur : Veuillez entrer un nombre valide.", "error");
          addLog("Votre choix : ", "regular");
          break;
        }

        switch (choice) {
          case 1:
            setTerminalState("PLAYERS_MENU");
            displayMenuText("PLAYERS_MENU");
            addLog("\nChoix : ", "regular");
            break;
          case 2:
            setTerminalState("DISCIPLINES_MENU");
            displayMenuText("DISCIPLINES_MENU");
            addLog("\nVoir les règles d'une discipline (1-5 ou 6 pour retour) : ", "regular");
            break;
          case 3:
            setTerminalState("TOURNAMENTS_MENU");
            displayMenuText("TOURNAMENTS_MENU");
            addLog("\nChoix : ", "regular");
            break;
          case 4:
            // Stats logic inline
            addLog("===== STATISTIQUES DETAILLEES =====", "header");
            addLog(`Nombre total de joueurs enregistrés : ${players.length}`, "info");
            const countCrees = tournaments.filter(t => t.planifie).length;
            addLog(`Tournois planifiés / créés : ${countCrees} sur 3`, "info");
            tournaments.forEach(t => {
              addLog(`- ${t.nom} : ${t.participants.length} joueur(s) inscrit(s)`, "info");
            });
            addLog("====================================", "header");
            // redisplay main menu
            displayMenuText("MAIN_MENU");
            addLog("\nVotre choix : ", "regular");
            break;
          case 5:
            addLog("Fin du programme. Merci d'avoir utilisé l'application !", "success");
            addLog("System exit code 0. Cliquez sur Réinitialiser pour relancer.", "info");
            break;
          default:
            addLog("Erreur : Choix invalide. Veuillez choisir entre 1 et 5.", "error");
            addLog("\nVotre choix : ", "regular");
        }
        break;
      }

      case "PLAYERS_MENU": {
        const choice = parseInt(trimmedInput);
        if (isNaN(choice)) {
          addLog("Erreur : Entrez un nombre (1 à 5).", "error");
          addLog("\nChoix : ", "regular");
          break;
        }

        switch (choice) {
          case 1:
            setTerminalState("PLAYERS_ADD_NOM");
            addLog("Nom : ", "regular");
            break;
          case 2:
            addLog("===== LISTE DES JOUEURS =====", "header");
            if (players.length === 0) {
              addLog("(Aucun joueur enregistré)", "info");
            } else {
              players.forEach((p, idx) => {
                addLog(`${idx + 1}. ${p.nom} (${p.age} ans)`, "info");
              });
            }
            displayMenuText("PLAYERS_MENU");
            addLog("\nChoix : ", "regular");
            break;
          case 3:
            setTerminalState("PLAYERS_SEARCH");
            addLog("Entrez le nom : ", "regular");
            break;
          case 4:
            setTerminalState("PLAYERS_DELETE");
            addLog("Nom du joueur : ", "regular");
            break;
          case 5:
            setTerminalState("MAIN_MENU");
            displayMenuText("MAIN_MENU");
            addLog("\nVotre choix : ", "regular");
            break;
          default:
            addLog("Choix invalide.", "error");
            addLog("\nChoix : ", "regular");
        }
        break;
      }

      case "PLAYERS_ADD_NOM": {
        if (!trimmedInput) {
          addLog("Le nom ne peut pas être vide. Nom : ", "error");
          break;
        }
        setTempPlayerName(trimmedInput);
        setTerminalState("PLAYERS_ADD_AGE");
        addLog("Age : ", "regular");
        break;
      }

      case "PLAYERS_ADD_AGE": {
        const age = parseInt(trimmedInput);
        if (isNaN(age)) {
          addLog("Erreur : L'âge doit être un numéro entier. Age : ", "error");
          break;
        }

        try {
          // Trigger mock Java Custom Exception AgeInvalideException
          if (age < 10) {
            addLog("\nException in thread \"main\" AgeInvalideException: Age inférieur à 10 ans.", "error");
            addLog("\tat Main.gererJoueurs(Main.java:99)", "error");
            addLog("\tat Main.main(Main.java:42)", "error");
            addLog("\nErreur : Age inférieur à 10 ans.", "error");
            
            // Go back to players menu
            setTerminalState("PLAYERS_MENU");
            displayMenuText("PLAYERS_MENU");
            addLog("\nChoix : ", "regular");
            break;
          }

          // Adds to shared React state
          const newPlayer: Joueur = { nom: tempPlayerName, age };
          setPlayers((prev) => [...prev, newPlayer]);
          addLog("\nJoueur ajouté avec succès.", "success");
        } catch (e) {
          addLog("Une exception est survenue.", "error");
        }

        // Return to selection
        setTempPlayerName("");
        setTerminalState("PLAYERS_MENU");
        displayMenuText("PLAYERS_MENU");
        addLog("\nChoix : ", "regular");
        break;
      }

      case "PLAYERS_SEARCH": {
        const searchNom = trimmedInput.toLowerCase();
        const found = players.find(p => p.nom.toLowerCase() === searchNom);
        if (found) {
          addLog("\nJoueur trouvé :", "success");
          addLog(`Nom : ${found.nom}`, "info");
          addLog(`Age : ${found.age} ans`, "info");
        } else {
          addLog(`\nAucun joueur trouvé avec le nom : ${trimmedInput}`, "error");
        }
        setTerminalState("PLAYERS_MENU");
        displayMenuText("PLAYERS_MENU");
        addLog("\nChoix : ", "regular");
        break;
      }

      case "PLAYERS_DELETE": {
        const deleteNom = trimmedInput.toLowerCase();
        const exists = players.some(p => p.nom.toLowerCase() === deleteNom);
        if (exists) {
          setPlayers(prev => prev.filter(p => p.nom.toLowerCase() !== deleteNom));
          addLog(`\n${trimmedInput} supprimé avec succès.`, "success");
          
          // Also automatically remove player from all tournament registrations for sync consistency
          setTournaments(prev => prev.map(t => ({
            ...t,
            participants: t.participants.filter(name => name.toLowerCase() !== deleteNom)
          })));
        } else {
          addLog("\nAucun joueur portant ce nom.", "error");
        }
        setTerminalState("PLAYERS_MENU");
        displayMenuText("PLAYERS_MENU");
        addLog("\nChoix : ", "regular");
        break;
      }

      case "DISCIPLINES_MENU": {
        const choice = parseInt(trimmedInput);
        if (isNaN(choice)) {
          addLog("Erreur : Veuillez entrer un numéro de 1 à 6.", "error");
          addLog("\nVoir les règles d'une discipline (1-5 ou 6 pour retour) : ", "regular");
          break;
        }

        if (choice >= 1 && choice <= 5) {
          const names = ["Tennis de table", "Pétanque", "Échecs", "Scrabble", "Dames"];
          const discId = ["tennis-table", "petanque", "echecs", "scrabble", "dames"][choice - 1];
          const discipline = DISCIPLINES.find(d => d.id === discId);

          if (discipline) {
            addLog("\n---------------------------------", "info");
            addLog(`Discipline : ${discipline.nom} (${discipline.categorie})`, "success");
            addLog(`Règle : `, "info");
            addLog(discipline.regle, "success");
            addLog("---------------------------------", "info");
          }

          // Keeps in discipline selection
          displayMenuText("DISCIPLINES_MENU");
          addLog("\nVoir les règles d'une discipline (1-5 ou 6 pour retour) : ", "regular");
        } else if (choice === 6) {
          setTerminalState("MAIN_MENU");
          displayMenuText("MAIN_MENU");
          addLog("\nVotre choix : ", "regular");
        } else {
          addLog("Option invalide. Choisissez entre 1 et 6.", "error");
          addLog("\nVoir les règles d'une discipline (1-5 ou 6 pour retour) : ", "regular");
        }
        break;
      }

      case "TOURNAMENTS_MENU": {
        const choice = parseInt(trimmedInput);
        if (isNaN(choice)) {
          addLog("Erreur : Entrez un nombre de 1 à 5.", "error");
          addLog("\nChoix : ", "regular");
          break;
        }

        if (choice >= 1 && choice <= 3) {
          const tIds = ["tournoi-fevrier", "tournoi-mars", "tournoi-mai"];
          const selectedId = tIds[choice - 1];
          setSelectedTournamentId(selectedId);
          setTerminalState("TOURNAMENT_INDIVIDUAL_MENU");
          displayMenuText("TOURNAMENT_INDIVIDUAL_MENU", selectedId);
          addLog("\nVotre choix pour ce tournoi : ", "regular");
        } else if (choice === 4) {
          addLog("===== PARTICIPANTS DES TOURNOIS =====", "header");
          tournaments.forEach(t => {
            addLog(`- ${t.nom} : ${t.planifie ? "Créé / Planifié" : "Non créé"}`, "info");
            if (t.participants.length === 0) {
              addLog("  Aucun participant inscrit.", "info");
            } else {
              t.participants.forEach((name, idx2) => {
                addLog(`  ${idx2 + 1}. ${name}`, "info");
              });
            }
          });
          displayMenuText("TOURNAMENTS_MENU");
          addLog("\nChoix : ", "regular");
        } else if (choice === 5) {
          setTerminalState("MAIN_MENU");
          displayMenuText("MAIN_MENU");
          addLog("\nVotre choix : ", "regular");
        } else {
          addLog("Choix invalide. Entrez de 1 à 5.", "error");
          addLog("\nChoix : ", "regular");
        }
        break;
      }

      case "TOURNAMENT_INDIVIDUAL_MENU": {
        const choice = parseInt(trimmedInput);
        if (isNaN(choice)) {
          addLog("Erreur : Entrez de 1 à 4.", "error");
          addLog("\nVotre choix pour ce tournoi : ", "regular");
          break;
        }

        const tSelected = tournaments.find(t => t.id === selectedTournamentId);
        if (!tSelected) {
          setTerminalState("TOURNAMENTS_MENU");
          displayMenuText("TOURNAMENTS_MENU");
          addLog("\nChoix : ", "regular");
          break;
        }

        switch (choice) {
          case 1: {
            // Planifier/Créer
            setTournaments(prev => prev.map(t => t.id === selectedTournamentId ? { ...t, planifie: true } : t));
            addLog(`\n${tSelected.nom} créé avec succès.`, "success");
            
            // Re-render menu
            setTimeout(() => {
              displayMenuText("TOURNAMENT_INDIVIDUAL_MENU", selectedTournamentId);
              addLog("\nVotre choix pour ce tournoi : ", "regular");
            }, 100);
            break;
          }
          case 2: {
            // Inscrire
            setTerminalState("TOURNAMENT_REGISTER_PLAYER");
            addLog("Nom du joueur : ", "regular");
            break;
          }
          case 3: {
            // Démarrer avec Exception Vérification de quorum !
            if (!tSelected.planifie) {
              addLog("\nImpossible de démarrer : le tournoi n'est pas encore planifié !", "error");
              displayMenuText("TOURNAMENT_INDIVIDUAL_MENU", selectedTournamentId);
              addLog("\nVotre choix pour ce tournoi : ", "regular");
              break;
            }

            addLog(`\nTertiaire : Vérification du nombre minimum de joueurs pour ${tSelected.nom}...`, "info");
            
            if (tSelected.participants.length < tSelected.minParticipants) {
              addLog("Impossible de démarrer le tournoi.", "error");
              addLog("Erreur :", "error");
              addLog("\nException in thread \"main\" EquipeIncompleteException: Equipe incomplète.", "error");
              addLog("\tat TournoiAcademique.demarrerTournoi(TournoiAcademique.java:54)", "error");
              addLog("\tat Main.gererTournoiIndividuel(Main.java:231)", "error");
              addLog("\tat Main.gererTournois(Main.java:188)", "error");
              addLog("\tat Main.main(Main.java:46)", "error");
              addLog("\nErreur : Equipe incomplète.", "error");
            } else {
              setTournaments(prev => prev.map(t => t.id === selectedTournamentId ? { ...t, demarre: true } : t));
              addLog(`\nDémarre avec succès ! Le tournoi ${tSelected.nom} commence avec ${tSelected.participants.length} participants ! 🎉`, "success");
            }

            setTimeout(() => {
              displayMenuText("TOURNAMENT_INDIVIDUAL_MENU", selectedTournamentId);
              addLog("\nVotre choix pour ce tournoi : ", "regular");
            }, 100);
            break;
          }
          case 4: {
            // Back to list of tournaments
            setTerminalState("TOURNAMENTS_MENU");
            setSelectedTournamentId(null);
            displayMenuText("TOURNAMENTS_MENU");
            addLog("\nChoix : ", "regular");
            break;
          }
          default:
            addLog("Option invalide. Entrez de 1 à 4.", "error");
            addLog("\nVotre choix pour ce tournoi : ", "regular");
        }
        break;
      }

      case "TOURNAMENT_REGISTER_PLAYER": {
        const pNomInput = trimmedInput;
        // Check if player exists in master player roster
        const playerExists = players.some(p => p.nom.toLowerCase() === pNomInput.toLowerCase());

        if (playerExists) {
          // Add to tournament participants list synchronously
          setTournaments(prev => {
            return prev.map(t => {
              if (t.id === selectedTournamentId) {
                const formattedName = players.find(p => p.nom.toLowerCase() === pNomInput.toLowerCase())?.nom || pNomInput;
                if (!t.participants.includes(formattedName)) {
                  return { ...t, participants: [...t.participants, formattedName] };
                } else {
                  addLog(`\n${formattedName} est déjà inscrit à ce tournoi.`, "info");
                  return t;
                }
              }
              return t;
            });
          });

          addLog(`\n${pNomInput} inscrit au tournoi.`, "success");
        } else {
          addLog(`\nErreur : Le joueur '${pNomInput}' n'est pas enregistré dans l'académie.`, "error");
          addLog("Veuillez d'abord l'ajouter dans la Gestion des Joueurs.", "info");
        }

        // Return to selection
        setTerminalState("TOURNAMENT_INDIVIDUAL_MENU");
        setTimeout(() => {
          displayMenuText("TOURNAMENT_INDIVIDUAL_MENU", selectedTournamentId);
          addLog("\nVotre choix pour ce tournoi : ", "regular");
        }, 100);
        break;
      }

      default:
        break;
    }
  };

  const executeCommand = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentInput.trim()) return;

    processInput(currentInput);
    setCurrentInput("");
  };

  // Automated Typing Simulation for premium Interactive Clips
  const simulateSequence = async (inputList: string[], clipName: string) => {
    if (isTyping) return;
    setIsTyping(true);
    addLog(`[CLIC SIMULATEUR: ${clipName}] Execution de la sequence automatisée...`, "info");

    // Perform sequential steps with human-like breathing timers
    for (let i = 0; i < inputList.length; i++) {
      const charInput = inputList[i];
      await new Promise(resolve => setTimeout(resolve, 600));
      processInput(charInput);
    }
    
    setIsTyping(false);
    setTimeout(() => {
      inputRef.current?.focus();
    }, 100);
  };

  return (
    <div className="flex flex-col h-full bg-slate-950 rounded-xl overflow-hidden border border-slate-800 shadow-2xl" id="terminal-pane">
      {/* OS Simulation Header Bar */}
      <div className="bg-slate-900 px-4 py-3 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {/* Windows-style micro controls */}
          <div className="flex gap-1.5">
            <span className="w-3 h-3 rounded-full bg-red-500/80 inline-block"></span>
            <span className="w-3 h-3 rounded-full bg-yellow-500/80 inline-block"></span>
            <span className="w-3 h-3 rounded-full bg-green-500/80 inline-block"></span>
          </div>
          <span className="text-slate-400 font-mono text-xs ml-3 border-l border-slate-800 pl-3 flex items-center gap-1.5">
            <Terminal className="w-3.5 h-3.5 text-blue-400 animate-pulse" />
            Main.java (Scanner Console Loop)
          </span>
        </div>
        <div className="flex items-center gap-2">
          {isTyping && (
            <span className="text-yellow-400 text-xs font-mono animate-pulse flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-yellow-400 animate-spin" />
              Saisie en cours...
            </span>
          )}
          <button
            onClick={resetTerminal}
            className="flex items-center gap-1 text-xs font-mono text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 px-2.5 py-1 rounded transition"
            title="Redémarrer le programme Scanner Java JVM"
          >
            <RotateCcw className="w-3 h-3" />
            Reset Console
          </button>
        </div>
      </div>



      {/* Terminal Output Area */}
      <div className="flex-1 overflow-y-auto p-4 font-mono text-sm leading-relaxed space-y-1 bg-slate-950 scrollbar-thin">
        {logs.map((log, index) => {
          let cssClass = "text-slate-300";
          if (log.type === "input") cssClass = "text-yellow-400 font-bold border-l-2 border-yellow-500 pl-2 my-1";
          else if (log.type === "info") cssClass = "text-blue-400";
          else if (log.type === "success") cssClass = "text-emerald-400 font-semibold";
          else if (log.type === "error") cssClass = "text-red-400 font-semibold bg-red-950/20 px-1 rounded block";
          else if (log.type === "header") cssClass = "text-indigo-400 font-bold tracking-wide";
          else if (log.type === "menu") cssClass = "text-slate-400 hover:text-white pl-2 border-l border-slate-800";

          return (
            <div key={index} className="flex flex-col whitespace-pre-wrap">
              <span className={cssClass}>{log.text}</span>
            </div>
          );
        })}
        {isTyping && (
          <div className="flex items-center gap-1.5 text-yellow-400 text-xs py-1">
            <span className="w-2 h-4 bg-yellow-400 animate-pulse inline-block"></span>
            <span>Simulateur en cours de saisie...</span>
          </div>
        )}
        <div ref={logsEndRef} />
      </div>

      {/* Read Line Form (Console Scanner Form) */}
      <form onSubmit={executeCommand} className="bg-slate-900 border-t border-slate-800 p-2.5 flex items-center gap-2">
        <span className="text-slate-500 font-mono text-xs select-none pr-1 pl-2">
          System.in &gt;
        </span>
        <input
          ref={inputRef}
          type="text"
          value={currentInput}
          onChange={(e) => setCurrentInput(e.target.value)}
          disabled={isTyping}
          placeholder={isTyping ? "Attendez la fin de la simulation..." : "Entrez votre choix ou saisie et appuyez sur Entrée..."}
          className="flex-1 bg-slate-950 border border-slate-800 focus:border-indigo-600 focus:outline-none rounded px-3 py-1.5 font-mono text-sm text-yellow-400 placeholder:text-slate-600 transition"
          autoFocus
        />
        <button
          type="submit"
          disabled={isTyping || !currentInput.trim()}
          className="bg-indigo-600 hover:bg-indigo-500 text-white p-2 rounded transition disabled:opacity-40"
        >
          <CornerDownLeft className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
