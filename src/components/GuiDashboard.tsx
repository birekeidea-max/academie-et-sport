import React, { useState } from "react";
import {
  Users, User, Plus, Trash2, Search, Trophy, Calendar, CheckCircle,
  AlertTriangle, Play, Sparkles, BookOpen, Crown, Grid, CircleDot, Activity,
  Info, ShieldCheck, HeartPulse, Award
} from "lucide-react";
import { Joueur, TournoiType, DISCIPLINES, DisciplineType } from "../data/academicModel";

interface GuiDashboardProps {
  players: Joueur[];
  setPlayers: React.Dispatch<React.SetStateAction<Joueur[]>>;
  tournaments: TournoiType[];
  setTournaments: React.Dispatch<React.SetStateAction<TournoiType[]>>;
}

export default function GuiDashboard({
  players,
  setPlayers,
  tournaments,
  setTournaments
}: GuiDashboardProps) {
  // Input states
  const [newPlayerName, setNewPlayerName] = useState("");
  const [newPlayerAge, setNewPlayerAge] = useState("");
  const [newPlayerMaillot, setNewPlayerMaillot] = useState("emerald");
  const [newPlayerNumero, setNewPlayerNumero] = useState("");
  const [newPlayerPhoto, setNewPlayerPhoto] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPlayerNom, setSelectedPlayerNom] = useState<string>("theophile");

  // File Upload Helper
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewPlayerPhoto(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Dialogue exceptions states
  const [showAgeException, setShowAgeException] = useState<string | null>(null); // message if age < 10
  const [showTeamException, setShowTeamException] = useState<string | null>(null); // message of EquipeIncompleteException

  const [activeTab, setActiveTab] = useState<"players" | "disciplines" | "tournaments" | "stats">("players");
  const [selectedDisciplineId, setSelectedDisciplineId] = useState<string>("echecs");

  // Tournament inscription temp state
  const [enrollPlayerSelection, setEnrollPlayerSelection] = useState<string>("");

  // Synchronised state interactions
  const handleAddPlayerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlayerName.trim() || !newPlayerAge.trim()) return;

    const ageValue = parseInt(newPlayerAge);
    if (isNaN(ageValue)) {
      alert("L'âge doit être un entier valide.");
      return;
    }

    // Java Custom Exception Simulation: AgeInvalideException
    if (ageValue < 10) {
      setShowAgeException(`Age '${ageValue}' est inférieur à 10 ans !`);
      setNewPlayerAge("");
      return;
    }

    const compiledNumber = newPlayerNumero.trim() ? parseInt(newPlayerNumero) : Math.floor(Math.random() * 98) + 1;

    // Update Master Players Array
    const addedPlayer: Joueur = { 
      nom: newPlayerName.trim(), 
      age: ageValue,
      maillot: newPlayerMaillot,
      numero: isNaN(compiledNumber) ? 10 : compiledNumber,
      photo: newPlayerPhoto || undefined
    };
    setPlayers(prev => [...prev, addedPlayer]);
    setSelectedPlayerNom(addedPlayer.nom);
    setNewPlayerName("");
    setNewPlayerAge("");
    setNewPlayerNumero("");
    setNewPlayerMaillot("emerald");
    setNewPlayerPhoto("");
  };

  const handleDeletePlayer = (nom: string) => {
    setPlayers(prev => prev.filter(p => p.nom.toLowerCase() !== nom.toLowerCase()));
    
    // Auto un-register from all tournaments
    setTournaments(prev => prev.map(t => ({
      ...t,
      participants: t.participants.filter(pName => pName.toLowerCase() !== nom.toLowerCase())
    })));
  };

  const handlePlanTournament = (tournamentId: string) => {
    setTournaments(prev => prev.map(t => {
      if (t.id === tournamentId) {
        return { ...t, planifie: !t.planifie };
      }
      return t;
    }));
  };

  const handleEnrollPlayer = (tournamentId: string, playerName: string) => {
    if (!playerName) return;
    setTournaments(prev => prev.map(t => {
      if (t.id === tournamentId) {
        if (!t.participants.includes(playerName)) {
          return { ...t, participants: [...t.participants, playerName] };
        }
      }
      return t;
    }));
  };

  const handleUnenrollPlayer = (tournamentId: string, playerName: string) => {
    setTournaments(prev => prev.map(t => {
      if (t.id === tournamentId) {
        return { ...t, participants: t.participants.filter(p => p !== playerName) };
      }
      return t;
    }));
  };

  const handleStartTournament = (tournament: TournoiType) => {
    if (!tournament.planifie) {
      alert("Veuillez d'abord planifier / créer le tournoi.");
      return;
    }

    // EquipeIncompleteException triggers on less than 2 players
    if (tournament.participants.length < tournament.minParticipants) {
      setShowTeamException(`Impossible de démarrer '${tournament.nom}' : Équipe incomplète. Le tournoi requiert un minimum de ${tournament.minParticipants} participants.`);
      return;
    }

    // Start with success
    setTournaments(prev => prev.map(t => t.id === tournament.id ? { ...t, demarre: true } : t));
  };

  const handleResetTournament = (tournamentId: string) => {
    setTournaments(prev => prev.map(t => t.id === tournamentId ? { 
      ...t, 
      demarre: false, 
      matchDemarre: false, 
      matchLogs: [], 
      scores: {} 
    } : t));
  };

  const handleOrderMatchStart = (tournamentId: string) => {
    setTournaments(prev => prev.map(t => {
      if (t.id === tournamentId) {
        const initialScores: Record<string, number> = {};
        t.participants.forEach(name => {
          initialScores[name] = 0;
        });

        return {
          ...t,
          matchDemarre: true,
          scores: initialScores,
          matchLogs: [
            "🏟️ Entrée solennelle des équipes sur la pelouse du Stade de l'Académie !",
            "📢 Coup d'envoi donné par l'arbitre officiel ! Le public retient son souffle.",
            "🧘 Phase d'échauffement terminée, place à la compétition active !"
          ]
        };
      }
      return t;
    }));
  };

  const handleGenerateMatchAction = (tournamentId: string) => {
    setTournaments(prev => prev.map(t => {
      if (t.id === tournamentId && t.matchDemarre) {
        const pList = t.participants;
        if (pList.length === 0) return t;

        const randomPlayerName = pList[Math.floor(Math.random() * pList.length)];
        const matchedPlayer = players.find(p => p.nom.toLowerCase() === randomPlayerName.toLowerCase());
        const finalDisplayName = matchedPlayer 
          ? `${matchedPlayer.nom.toUpperCase()} (#${matchedPlayer.numero || 10})` 
          : randomPlayerName.toUpperCase();

        const templates = [
          `⚽ Splendide BUT marqué par ${finalDisplayName} ! Quel geste de classe mondiale !`,
          `🧤 Arrêt acrobatique du gardien sur un tir en pivot tendu de ${finalDisplayName} !`,
          `🟨 Carton jaune d'avertissement pour ${finalDisplayName} après un tacle appuyé.`,
          `👟 Succession de dribbles et débordement rapide de ${finalDisplayName} l'académicien !`,
          `🥵 ${finalDisplayName} boit une boisson énergisante de récupération sur la ligne de touche.`,
          `⏱️ Pressing impressionnant de ${finalDisplayName} qui récupère la balle dans l'axe.`,
          `💥 Frappe puissante de ${finalDisplayName} sur la barre transversale du stade !`
        ];

        const randomLog = templates[Math.floor(Math.random() * templates.length)];
        const scoreUpdated = { ...(t.scores || {}) };
        
        if (randomLog.startsWith("⚽")) {
          scoreUpdated[randomPlayerName] = (scoreUpdated[randomPlayerName] || 0) + 1;
        }

        return {
          ...t,
          scores: scoreUpdated,
          matchLogs: [randomLog, ...((t.matchLogs && Array.isArray(t.matchLogs)) ? t.matchLogs : [])].slice(0, 15)
        };
      }
      return t;
    }));
  };

  // Help discipline icon mapping
  const getDisciplineIcon = (illu: string) => {
    switch (illu) {
      case "TableTennis": return <Activity className="w-5 h-5 text-sky-400" />;
      case "CircleDot": return <CircleDot className="w-5 h-5 text-amber-400" />;
      case "Sword": return <Crown className="w-5 h-5 text-rose-400" />;
      case "Type": return <BookOpen className="w-5 h-5 text-teal-400" />;
      case "Grid": return <Grid className="w-5 h-5 text-indigo-400" />;
      default: return <Trophy className="w-5 h-5 text-indigo-400" />;
    }
  };

  // Filter players list
  const filteredPlayers = players.filter(p =>
    p.nom.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const selectedDisciplineObj = DISCIPLINES.find(d => d.id === selectedDisciplineId) || DISCIPLINES[0];

  return (
    <div className="flex flex-col h-full bg-slate-900 rounded-xl border border-slate-800 overflow-hidden shadow-xl" id="gui-root">
      
      {/* Java Exception Simulation Alerts */}
      {showAgeException && (
        <div className="bg-red-950/90 border-b border-red-800 p-4 text-red-200 text-xs font-mono relative flex items-start gap-3 animate-fade-in z-50">
          <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <div className="flex-1">
            <h4 className="text-red-300 font-bold uppercase tracking-wider mb-1 flex items-center gap-1.5 text-[11px]">
              ⚠️ AgeInvalideException Déclenchée dans JVM
            </h4>
            <p className="mb-2 text-slate-300">
              L'âge saisi ({showAgeException}) est inférieur à la limite réglementaire de <strong>10 ans</strong>.
              L'application instancie la classe personnalisée <strong><code>class AgeInvalideException extends Exception</code></strong> et refuse l'enregistrement de l'athlète.
            </p>
            <div className="bg-black/40 p-2.5 rounded border border-red-900/30 font-mono text-[11px] text-red-400 leading-snug">
              Exception in thread "main" AgeInvalideException: Age inférieur à 10 ans.<br/>
              &nbsp;&nbsp;at Main.gererJoueurs(Main.java:99)<br/>
              &nbsp;&nbsp;at Main.main(Main.java:42)
            </div>
          </div>
          <button
            onClick={() => setShowAgeException(null)}
            className="text-red-400 hover:text-white bg-red-900/30 hover:bg-red-900/60 px-2.5 py-1 rounded text-[10px] font-sans font-bold absolute top-3 right-3 transition"
          >
            Fermer X
          </button>
        </div>
      )}

      {showTeamException && (
        <div className="bg-amber-950/90 border-b border-amber-800 p-4 text-amber-200 text-xs font-mono relative flex items-start gap-3 animate-fade-in z-50">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="flex-1">
            <h4 className="text-amber-300 font-bold uppercase tracking-wider mb-1 flex items-center gap-1.5 text-[11px]">
              ⚠️ EquipeIncompleteException Déclenchée dans JVM
            </h4>
            <p className="mb-2 text-slate-300">
              Cette exception est levée lorsque le quorum minimum d'inscriptions à un tournoi n'est pas atteint avant de démarrer.
              Le tournoi requiert au moins <strong>2 joueurs distincts</strong>.
            </p>
            <div className="bg-black/40 p-2.5 rounded border border-amber-900/35 font-mono text-[11px] text-amber-400 leading-snug">
              Exception in thread "main" EquipeIncompleteException: Equipe incomplète.<br/>
              &nbsp;&nbsp;at TournoiAcademique.demarrerTournoi(TournoiAcademique.java:54)<br/>
              &nbsp;&nbsp;at Main.gererTournoiIndividuel(Main.java:231)
            </div>
          </div>
          <button
            onClick={() => setShowTeamException(null)}
            className="text-amber-400 hover:text-white bg-amber-900/30 hover:bg-amber-900/60 px-2.5 py-1 rounded text-[10px] font-sans font-bold absolute top-3 right-3 transition"
          >
            Fermer X
          </button>
        </div>
      )}

      {/* GUI Inner Workspace Tabs */}
      <div className="bg-slate-950 px-4 pt-1.5 border-b border-slate-800 flex justify-between items-center flex-wrap gap-2">
        <div className="flex gap-1">
          <button
            onClick={() => setActiveTab("players")}
            className={`px-4 py-3 text-xs font-semibold border-b-2 transition flex items-center gap-2 ${
              activeTab === "players"
                ? "border-indigo-500 text-white"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <Users className="w-4 h-4 text-indigo-400" />
            1. Joueurs
          </button>
          <button
            onClick={() => setActiveTab("disciplines")}
            className={`px-4 py-3 text-xs font-semibold border-b-2 transition flex items-center gap-2 ${
              activeTab === "disciplines"
                ? "border-indigo-500 text-white"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <BookOpen className="w-4 h-4 text-sky-400" />
            2. Disciplines
          </button>
          <button
            onClick={() => setActiveTab("tournaments")}
            className={`px-4 py-3 text-xs font-semibold border-b-2 transition flex items-center gap-2 ${
              activeTab === "tournaments"
                ? "border-indigo-500 text-white"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <Trophy className="w-4 h-4 text-rose-450" />
            3. Tournois
          </button>
          <button
            onClick={() => setActiveTab("stats")}
            className={`px-4 py-3 text-xs font-semibold border-b-2 transition flex items-center gap-2 ${
              activeTab === "stats"
                ? "border-indigo-500 text-white"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <Sparkles className="w-4 h-4 text-amber-400" />
            4. Statistiques 📊
          </button>
        </div>

      </div>

      {/* GUI BODY CONTENT WRAPPER */}
      <div className="flex-1 p-5 overflow-y-auto bg-slate-900/60">

        {/* TAB 1: PLAYERS MANAGEMENT */}
        {activeTab === "players" && (
          <div className="space-y-6">
            <div className="bg-indigo-950/15 border border-indigo-900/30 rounded-lg p-3 text-xs text-indigo-300 flex items-start gap-2.5">
              <Info className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
              <div>
                Gestion des joueurs de l'académie sportive. L'âge minimum de recrutement requis est de <strong>10 ans</strong>.
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* COL 1: Add player form with jersey & optional photo upload (4 cols) */}
              <div className="lg:col-span-4 bg-slate-950 p-4 rounded-xl border border-slate-800 h-fit space-y-4">
                <h3 className="text-sm font-semibold text-white flex items-center gap-2 border-b border-slate-850 pb-2">
                  <Plus className="w-4 h-4 text-emerald-400" />
                  Nouveau Recrutement
                </h3>
                <form onSubmit={handleAddPlayerSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase">Nom de l'athlète</label>
                    <input
                      type="text"
                      required
                      value={newPlayerName}
                      onChange={(e) => setNewPlayerName(e.target.value)}
                      placeholder="Ex: BIREKE"
                      className="w-full bg-slate-900 border border-slate-800 focus:border-emerald-500 focus:outline-none rounded px-3 py-2 text-sm text-white capitalize font-mono"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase">Âge (Min: 10)</label>
                      <input
                        type="number"
                        required
                        min="1"
                        max="120"
                        value={newPlayerAge}
                        onChange={(e) => setNewPlayerAge(e.target.value)}
                        placeholder="Ex: 20"
                        className="w-full bg-slate-900 border border-slate-800 focus:border-emerald-500 focus:outline-none rounded px-3 py-2 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase">N° Maillot</label>
                      <input
                        type="number"
                        min="1"
                        max="99"
                        value={newPlayerNumero}
                        onChange={(e) => setNewPlayerNumero(e.target.value)}
                        placeholder="Ex: 10"
                        className="w-full bg-slate-900 border border-slate-800 focus:border-emerald-500 focus:outline-none rounded px-3 py-2 text-sm text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase">Maillot d'Équipe</label>
                    <select
                      value={newPlayerMaillot}
                      onChange={(e) => setNewPlayerMaillot(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 focus:border-emerald-500 focus:outline-none rounded px-3 py-2 text-sm text-slate-300"
                    >
                      <option value="emerald">Vert Émeraude (Titulaire)</option>
                      <option value="blue">Bleu Impérial (Olympique)</option>
                      <option value="red">Rouge Élite (Challenger)</option>
                      <option value="amber">Jaune Mandarine (Académie)</option>
                      <option value="violet">Fuchsia Violet (Premium)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase flex items-center justify-between">
                      <span>Photo de l'athlète (Optionnelle)</span>
                      {newPlayerPhoto && <span className="text-[10px] text-emerald-400 font-bold font-mono">Chargée ✓</span>}
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="w-full bg-slate-900 border border-slate-800 focus:border-emerald-500 focus:outline-none rounded p-1.5 text-xs text-slate-300 file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-[10px] file:font-semibold file:bg-slate-800 file:text-slate-300 hover:file:bg-slate-700 cursor-pointer"
                    />
                    {newPlayerPhoto && (
                      <div className="mt-2 flex items-center gap-2 bg-slate-900/60 p-1.5 rounded border border-slate-850">
                        <img src={newPlayerPhoto} alt="Aperçu" className="w-8 h-8 rounded-full object-cover border border-slate-700" />
                        <span className="text-[9px] text-slate-400 font-mono truncate max-w-[120px]">Image prête</span>
                        <button type="button" onClick={() => setNewPlayerPhoto("")} className="text-red-400 hover:text-red-300 font-bold text-xs ml-auto px-1">×</button>
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-emerald-600 hover:bg-emerald-500 text-slate-950 text-xs font-bold py-2 px-4 rounded transition flex items-center justify-center gap-1.5 mt-2"
                  >
                    <Plus className="w-4 h-4 text-slate-950 stroke-[3]" /> Enregistrer le Joueur
                  </button>
                </form>
              </div>

              {/* COL 2: Roster list with interactive elements (4 cols) */}
              <div className="lg:col-span-4 bg-slate-950 p-4 rounded-xl border border-slate-800 flex flex-col h-[520px]">
                <div className="flex justify-between items-center mb-4 border-b border-slate-850 pb-2 flex-wrap gap-2">
                  <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                    <Users className="w-4 h-4 text-emerald-400" />
                    Effectif ({players.length})
                  </h3>
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2.5" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        // Auto-select first matched player
                        const matched = players.find(p => p.nom.toLowerCase().includes(e.target.value.toLowerCase()));
                        if (matched) setSelectedPlayerNom(matched.nom);
                      }}
                      placeholder="Rechercher..."
                      className="bg-slate-900 border border-slate-850 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500 placeholder:text-slate-600 w-32"
                    />
                  </div>
                </div>

                {filteredPlayers.length === 0 ? (
                  <div className="flex-1 flex items-center justify-center text-slate-550 text-xs italic">
                    Aucun athlète trouvé.
                  </div>
                ) : (
                  <div className="space-y-2 max-h-[440px] overflow-y-auto pr-1">
                    {filteredPlayers.map((p) => {
                      const isSelected = selectedPlayerNom.toLowerCase() === p.nom.toLowerCase();
                      const theme = (() => {
                        switch (p.maillot) {
                          case "blue":
                            return {
                              bg: isSelected ? "bg-blue-950/30 border-blue-500" : "bg-blue-950/10 border-blue-900/30",
                              avatarBg: "from-blue-600 to-indigo-500",
                              badge: "bg-blue-500/15 text-blue-400 border border-blue-500/20"
                            };
                          case "red":
                            return {
                              bg: isSelected ? "bg-red-950/30 border-red-500" : "bg-red-950/10 border-red-900/30",
                              avatarBg: "from-red-600 to-rose-500",
                              badge: "bg-red-500/15 text-red-400 border border-red-500/20"
                            };
                          case "amber":
                            return {
                              bg: isSelected ? "bg-amber-950/30 border-amber-500" : "bg-amber-950/10 border-amber-900/30",
                              avatarBg: "from-amber-600 to-yellow-500",
                              badge: "bg-amber-500/15 text-amber-450 border border-amber-500/20"
                            };
                          case "violet":
                            return {
                              bg: isSelected ? "bg-violet-950/30 border-violet-500" : "bg-violet-950/10 border-violet-900/30",
                              avatarBg: "from-violet-600 to-fuchsia-500",
                              badge: "bg-violet-500/15 text-violet-400 border border-violet-500/20"
                            };
                          default: // emerald
                            return {
                              bg: isSelected ? "bg-emerald-950/30 border-emerald-500" : "bg-emerald-950/10 border-emerald-900/30",
                              avatarBg: "from-emerald-600 to-teal-500",
                              badge: "bg-emerald-500/15 text-emerald-400 border border-emerald-500/20"
                            };
                        }
                      })();

                      return (
                        <div
                          key={p.nom}
                          onClick={() => setSelectedPlayerNom(p.nom)}
                          className={`flex items-center justify-between p-2 rounded-lg border ${theme.bg} cursor-pointer hover:border-slate-550 hover:bg-slate-900/30 transition-all duration-150`}
                        >
                          <div className="flex items-center gap-2">
                            {/* Shortened relative badge */}
                            <div className="relative shrink-0">
                              {p.photo ? (
                                <img src={p.photo} alt={p.nom} className="w-8 h-8 rounded-full object-cover border border-slate-700 shadow-sm" />
                              ) : (
                                <div className={`w-8 h-8 rounded-full bg-gradient-to-tr ${theme.avatarBg} text-white font-bold text-[11px] flex items-center justify-center border border-slate-700`}>
                                  {p.nom.slice(0, 2).toUpperCase()}
                                </div>
                              )}
                              <span className="absolute -bottom-1 -right-1 bg-slate-950 text-white font-mono font-black text-[8px] px-1 rounded-full border border-slate-800">
                                #{p.numero || 10}
                              </span>
                            </div>

                            <div className="min-w-0">
                              <p className="text-xs font-bold text-white font-mono capitalize truncate">{p.nom}</p>
                              <p className="text-[10px] text-slate-400">{p.age} ans</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeletePlayer(p.nom);
                              }}
                              className="p-1.5 rounded-md text-slate-550 hover:text-red-400 hover:bg-red-950/20 transition"
                              title="Renvoyer le joueur"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* COL 3: Deep Athlete inspector & integrated tournament status (4 cols) */}
              <div className="lg:col-span-4 bg-slate-950 p-4 rounded-xl border border-slate-800 flex flex-col justify-between h-[520px] overflow-hidden">
                {(() => {
                  const selectedPlayer = players.find(p => p.nom.toLowerCase() === selectedPlayerNom.toLowerCase()) || players[0];
                  
                  if (!selectedPlayer) {
                    return (
                      <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-slate-500 italic text-xs">
                        <Users className="w-12 h-12 text-slate-700 mb-3" />
                        <p>Aucun athlète disponible pour l'inspection.</p>
                        <p className="text-[10px] mt-1 text-slate-600">Veuillez inscrire un joueur pour voir ses identicités.</p>
                      </div>
                    );
                  }

                  // Find which tournaments this player is enrolled in
                  const enrolledTournaments = tournaments.filter(t =>
                    t.participants.some(name => name.toLowerCase() === selectedPlayer.nom.toLowerCase())
                  );

                  // Colors
                  const maillotTheme = (() => {
                    switch (selectedPlayer.maillot) {
                      case "blue": return { border: "border-blue-500", text: "text-blue-300", bg: "bg-blue-950/10", tag: "Bleu Impérial (Olympique)", accent: "bg-blue-500/20" };
                      case "red": return { border: "border-red-500", text: "text-red-300", bg: "bg-red-950/10", tag: "Rouge Élite (Challenger)", accent: "bg-red-500/20" };
                      case "amber": return { border: "border-amber-500", text: "text-amber-450", bg: "bg-amber-950/10", tag: "Jaune Mandarine (Académie)", accent: "bg-amber-500/20" };
                      case "violet": return { border: "border-violet-500", text: "text-violet-300", bg: "bg-violet-950/10", tag: "Fuchsia Violet (Premium)", accent: "bg-violet-500/20" };
                      default: return { border: "border-emerald-500", text: "text-emerald-300", bg: "bg-emerald-950/10", tag: "Vert Émeraude (Titulaire)", accent: "bg-emerald-500/20" };
                    }
                  })();

                  return (
                    <div className="flex flex-col h-full justify-between space-y-4">
                      {/* Identity Card Block */}
                      <div className="space-y-4">
                        <h3 className="text-sm font-semibold text-white flex items-center justify-between border-b border-slate-850 pb-2">
                          <span className="flex items-center gap-2">
                            <Activity className="w-4 h-4 text-emerald-400" />
                            Identité Complète
                          </span>
                          <span className="text-[10px] font-mono text-slate-500 uppercase">Détails de Licence</span>
                        </h3>

                        {/* Jersey big display */}
                        <div className={`p-4 rounded-xl border border-slate-800 ${maillotTheme.bg} flex items-center gap-4 relative overflow-hidden backdrop-blur-md`}>
                          <div className={`absolute -right-3 -bottom-5 text-slate-900 font-mono font-black text-7xl select-none opacity-40`}>
                            #{selectedPlayer.numero || 10}
                          </div>

                          <div className="relative shrink-0 z-10">
                            {selectedPlayer.photo ? (
                              <img 
                                src={selectedPlayer.photo} 
                                alt={selectedPlayer.nom} 
                                className={`w-16 h-16 rounded-xl object-cover border-2 shadow-lg ${maillotTheme.border}`} 
                              />
                            ) : (
                              <div className={`w-16 h-16 rounded-xl bg-gradient-to-tr from-slate-800 to-slate-900 border-2 ${maillotTheme.border} flex items-center justify-center font-mono font-extrabold text-xl ${maillotTheme.text} shadow-lg`}>
                                {selectedPlayer.nom.slice(0, 2).toUpperCase()}
                              </div>
                            )}
                            <span className="absolute -bottom-1 -right-1 bg-slate-950 text-white font-mono font-bold text-[9px] px-1.5 py-0.5 rounded border border-slate-700">
                              PRO
                            </span>
                          </div>

                          <div className="z-10 min-w-0">
                            <h4 className="text-base font-black text-white font-mono capitalize truncate">{selectedPlayer.nom}</h4>
                            <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1">
                              <Award className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                              <span>{selectedPlayer.age} ans • Académicien</span>
                            </p>
                            <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded mt-2 inline-block ${maillotTheme.accent} ${maillotTheme.text}`}>
                              {maillotTheme.tag}
                            </span>
                          </div>
                        </div>

                        {/* Tournament inscriptions */}
                        <div className="space-y-2">
                          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">
                            Statut de Tournoi & Compétitions
                          </span>

                          {enrolledTournaments.length === 0 ? (
                            <div className="bg-slate-900/50 p-4 rounded-xl border border-dashed border-red-500/10 text-center space-y-2.5">
                              <AlertTriangle className="w-6 h-6 text-red-400/80 mx-auto" />
                              <div>
                                <p className="text-xs font-bold text-red-300">⚠️ Pas encore inscrit dans des tournois !</p>
                                <p className="text-[10px] text-slate-500 mt-0.5">Cet athlète doit rejoindre un tournoi planifié pour jouer au stade.</p>
                              </div>

                              {/* Quick register buttons inside inspector */}
                              <div className="space-y-1.5 pt-2">
                                <span className="text-[9px] uppercase font-bold text-slate-400 block">S'inscrire rapidement :</span>
                                {tournaments.map(t => {
                                  if (t.demarre) return null;
                                  return (
                                    <button
                                      key={t.id}
                                      onClick={() => handleEnrollPlayer(t.id, selectedPlayer.nom)}
                                      className="w-full text-[10px] bg-emerald-950/20 text-emerald-400 border border-emerald-900/30 hover:bg-emerald-900/10 py-1.5 px-2 rounded-lg transition font-mono"
                                    >
                                      + Rejoindre : {t.nom}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-1.5 max-h-[160px] overflow-y-auto">
                              {enrolledTournaments.map(t => (
                                <div key={t.id} className="bg-slate-900 p-2.5 rounded-lg border border-slate-850 flex items-center justify-between">
                                  <div className="min-w-0">
                                    <p className="text-xs font-bold text-slate-200 truncate">{t.nom}</p>
                                    <p className="text-[9px] text-slate-500 font-mono mt-0.5">ID: {t.id}</p>
                                  </div>
                                  <div className="shrink-0">
                                    {t.demarre ? (
                                      t.matchDemarre ? (
                                        <span className="text-[9px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full flex items-center gap-1 animate-pulse">
                                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span> MATCH LIVE !
                                        </span>
                                      ) : (
                                        <span className="text-[9px] font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded-full flex items-center gap-1">
                                          <span className="w-1.5 h-1.5 rounded-full bg-indigo-400"></span> Échauffements
                                        </span>
                                      )
                                    ) : (
                                      <span className="text-[9px] font-bold bg-slate-800 text-slate-400 border border-slate-700 px-2 py-0.5 rounded-full">
                                        Inscrit ✓
                                      </span>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Small disclaimer */}
                      <div className="bg-slate-900/40 p-2.5 rounded-lg border border-slate-850 text-[10px] text-slate-500 leading-snug">
                        Sélectionnez un athlète dans la liste pour charger son dossier administratif, authentifier sa photo et vérifier ses engagements sportifs en temps réel.
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: ABSTRACT DISCIPLINES INFORMATION */}
        {activeTab === "disciplines" && (
          <div className="space-y-6">
            <div className="bg-sky-950/15 border border-sky-900/30 rounded-lg p-3 text-xs text-sky-300 flex items-start gap-2.5">
              <Info className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
              <div>
                <strong>Concepts OOP de Gestion de Discipline :</strong> L'application implémente la classe abstraite <strong><code>abstract class Discipline</code></strong> dont héritent 5 sous-classes concrètes pour instancier les règles par polymorphisme dynamique !
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              {/* Left Selector items list */}
              <div className="md:col-span-5 space-y-2">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest pl-1">
                  Disciplines Supportées
                </span>
                {DISCIPLINES.map((d) => {
                  const checkObj = d.id === selectedDisciplineId;
                  return (
                    <button
                      key={d.id}
                      onClick={() => setSelectedDisciplineId(d.id)}
                      className={`w-full flex items-center justify-between p-3 rounded-lg border text-left transition ${
                        checkObj
                          ? "bg-slate-950 border-indigo-600 shadow-md text-white"
                          : "bg-slate-950/50 border-slate-850 text-slate-400 hover:text-slate-100 hover:border-slate-800"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        {getDisciplineIcon(d.illustration)}
                        <div>
                          <p className="text-xs font-semibold">{d.nom}</p>
                          <p className="text-[10px] opacity-75">{d.categorie}</p>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono bg-slate-900 p-1 px-1.5 rounded text-slate-500">
                        {d.id === "echecs" || d.id === "dames" ? "Esprit" : "Action"}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Rules Viewer panel representing polymorphic call */}
              <div className="md:col-span-7 bg-slate-950 p-6 rounded-xl border border-slate-800 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="flex items-center gap-2 mb-2">
                    <ShieldCheck className="w-5 h-5 text-indigo-400" />
                    <span className="text-xs text-slate-400 uppercase tracking-widest font-semibold">
                      Appel Polymorphique JVM
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-white mb-1 flex items-center gap-2">
                      {selectedDisciplineObj.nom}
                    </h3>
                    <p className="text-xs text-indigo-400 font-semibold mb-4 bg-slate-900 w-fit px-2.5 py-1 rounded">
                      Catégorie : {selectedDisciplineObj.categorie}
                    </p>
                  </div>

                  <div className="bg-slate-900 p-4 rounded-lg border border-slate-800 relative">
                    <span className="absolute right-3 top-3 text-[10px] font-mono text-indigo-500">
                      @Override
                    </span>
                    <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-2">
                      Règle de jeu (discipline.afficherRegle())
                    </label>
                    <p className="text-sm text-slate-200 font-medium font-sans">
                      "{selectedDisciplineObj.regle}"
                    </p>
                  </div>
                </div>

                <div className="bg-slate-900/40 p-3 rounded-lg border border-slate-800 mt-6 space-y-1.5">
                  <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-450">
                    Structure Java instanciée & Polymorphisme :
                  </h4>
                  <pre className="text-[11px] font-mono text-cyan-400">
                    Discipline d = new {selectedDisciplineObj.id.replace("-", "").slice(0, 1).toUpperCase() + selectedDisciplineObj.id.replace("-", "").slice(1)}();<br/>
                    d.afficherRegle(); // Affiche la règle redéfinie
                  </pre>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: TOURNAMENTS WORKFLOW */}
        {activeTab === "tournaments" && (
          <div className="space-y-6">
            <div className="bg-rose-950/10 border border-rose-900/20 rounded-lg p-3 text-xs text-rose-350 flex items-start gap-2.5">
              <Info className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <div>
                <strong>Implémentation de `interface Tournoi` :</strong> Inscrire un joueur à un tournoi vérifie sa présence préalable dans l'effectif. Démarrer déclenchera l'exception <strong><code>EquipeIncompleteException</code></strong> si {`<`} 2 joueurs y participent.
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6">
              {tournaments.map((t) => {
                const canStart = t.participants.length >= t.minParticipants;
                return (
                  <div key={t.id} className="bg-slate-950 p-5 rounded-2xl border border-slate-800 transition-all duration-300">
                    
                    {/* TOURNAMENT HERO STATS ROW */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-850">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="p-1.5 rounded bg-rose-500/10 text-rose-400">
                            <Calendar className="w-4 h-4" />
                          </span>
                          <h3 className="text-sm font-bold text-white font-sans">{t.nom}</h3>
                        </div>
                        <p className="text-[11px] text-slate-400">
                          ID: <span className="font-mono">{t.id}</span> • Requis: <strong>{t.minParticipants} athlètes</strong> minimum.
                        </p>
                      </div>

                      {/* BADGES ROW */}
                      <div className="flex items-center gap-2 flex-wrap">
                        {t.planifie ? (
                          <span className="text-[10px] font-mono font-bold bg-indigo-950/80 text-indigo-400 border border-indigo-900/40 p-1 px-2.5 rounded-full">
                            ⚡ PLANIFIÉ / CRÉÉ
                          </span>
                        ) : (
                          <span className="text-[10px] font-mono font-bold bg-slate-900 text-slate-500 p-1 px-2.5 rounded-full">
                            ⚪ NON CRÉÉ
                          </span>
                        )}

                        {t.demarre ? (
                          t.matchDemarre ? (
                            <span className="text-[10px] font-mono font-bold bg-emerald-950/80 text-emerald-400 border border-emerald-900/40 p-1 px-2.5 rounded-full flex items-center gap-1.5 animate-pulse">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span> MATCH ACTIVE
                            </span>
                          ) : (
                            <span className="text-[10px] font-mono font-bold bg-indigo-950/80 text-indigo-300 border border-indigo-900/40 p-1 px-2.5 rounded-full flex items-center gap-1.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400"></span> RELAXATION & ÉCHAUFFEMENTS
                            </span>
                          )
                        ) : (
                          <span className="text-[10px] font-mono font-bold bg-slate-900 text-slate-500 p-1 px-2.5 rounded-full">
                            En Attente
                          </span>
                        )}
                      </div>

                      {/* QUICK INITIAL OPERATIONAL ACTIONS */}
                      <div className="flex items-center gap-2 shrink-0 md:self-end">
                        <button
                          onClick={() => handlePlanTournament(t.id)}
                          disabled={t.demarre}
                          className={`text-xs font-bold py-1.5 px-3 rounded-lg transition font-mono ${
                            t.planifie
                              ? "bg-slate-800 hover:bg-slate-700 text-slate-300"
                              : "bg-indigo-900/50 hover:bg-indigo-900 text-indigo-300 border border-indigo-850"
                          }`}
                        >
                          {t.planifie ? "Annuler Création" : "Créer le Tournoi"}
                        </button>

                        {!t.demarre ? (
                          <button
                            onClick={() => handleStartTournament(t)}
                            className={`text-xs font-bold py-1.5 px-3 rounded-lg transition font-mono flex items-center justify-center gap-1.5 ${
                              canStart && t.planifie
                                ? "bg-emerald-600 hover:bg-emerald-500 text-slate-950 stroke-[3.5]"
                                : "bg-slate-850 text-slate-500 cursor-not-allowed border border-slate-800"
                            }`}
                          >
                            <Play className="w-3.5 h-3.5 text-slate-950 fill-current" />
                            Démarrer le Tournoi
                          </button>
                        ) : (
                          <button
                            onClick={() => handleResetTournament(t.id)}
                            className="bg-slate-800 hover:bg-red-950 hover:text-red-300 border border-transparent hover:border-red-900/40 text-slate-400 text-xs font-bold py-1.5 px-3 rounded-lg transition"
                          >
                            Réinitialiser / Fin ⏱️
                          </button>
                        )}
                      </div>
                    </div>

                    {/* DYNAMIC PITCH/STADIUM RENDER OR INSCRIPTION SCREEN */}
                    {t.demarre ? (
                      /* ACTIVE STADIUM BOARD */
                      <div className="mt-4 bg-gradient-to-b from-emerald-950 to-teal-900 border border-emerald-500/30 rounded-xl p-4 relative overflow-hidden shadow-xl space-y-4">
                        {/* Stadium pitch markers */}
                        <div className="absolute inset-0 pointer-events-none opacity-5 flex flex-col justify-between">
                          <div className="h-1/2 border-b-2 border-dashed border-white"></div>
                          <div className="w-24 h-24 border-2 border-white rounded-full mx-auto my-auto -mt-12"></div>
                        </div>

                        {/* Stade Title Bar */}
                        <div className="flex justify-between items-center z-10 relative border-b border-emerald-500/20 pb-2 flex-wrap gap-2">
                          <span className="text-xs font-mono font-bold text-emerald-300 flex items-center gap-1.5 uppercase">
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                            🏟️ Stade de l'Académie Sportive
                          </span>
                          <span className="text-[10px] bg-emerald-950 text-emerald-400 font-mono px-2.5 py-0.5 rounded-full border border-emerald-800">
                            Gazon Naturel • Live Session
                          </span>
                        </div>

                        {!t.matchDemarre ? (
                          /* PHASE 1: RELAXATION & ECHAUFFEMENTS (Warm-up / Relax) */
                          <div className="space-y-4 z-10 relative">
                            <div className="flex items-start gap-2.5 bg-emerald-950/70 p-3 rounded-lg border border-emerald-900/30">
                              <span className="text-base text-emerald-400">🧘</span>
                              <div className="text-xs text-emerald-100 leading-relaxed font-sans">
                                <strong className="text-emerald-300">Statut : Phase de Relaxation & Échauffements.</strong> Les joueurs s'acclimatent tranquillement à la pelouse, s'étirent et s'hydratent. Cliquez sur le bouton d'ordonnance ci-dessous pour lancer la rencontre sportive !
                              </div>
                            </div>

                            {/* Athlete Activities list */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                              {t.participants.map((name, idx) => {
                                const matched = players.find(p => p.nom.toLowerCase() === name.toLowerCase());
                                const jersey = matched ? `#${matched.numero || 10}` : `#10`;
                                const maillotColor = matched ? matched.maillot || "emerald" : "emerald";

                                // Custom micro-activities for relaxation phase
                                const relaxActivities = [
                                  "💬 discute tactique amicalement auprès de la tribune",
                                  "🏃 trottine tranquillement sur la pelouse",
                                  "🧘 fait des étirements avec le kinésithérapeute d'Académie",
                                  "💧 boit une gourde d'eau vitaminée aux vestiaires",
                                  "👟 ajuste méticuleusement ses crampons sportifs",
                                  "⚽ effectue de légères jongleries avec le ballon d'échauffement"
                                ];
                                const activityText = relaxActivities[idx % relaxActivities.length];

                                const bulletTheme = (() => {
                                  switch (maillotColor) {
                                    case "blue": return "bg-blue-600";
                                    case "red": return "bg-red-600";
                                    case "amber": return "bg-amber-500";
                                    case "violet": return "bg-violet-600";
                                    default: return "bg-emerald-600";
                                  }
                                })();

                                return (
                                  <div key={name} className="bg-black/30 p-2.5 rounded-lg border border-emerald-900/20 flex items-center gap-3">
                                    <div className="relative shrink-0">
                                      {matched?.photo ? (
                                        <img src={matched.photo} alt={name} className="w-7 h-7 rounded-full object-cover border border-slate-700" />
                                      ) : (
                                        <div className={`w-7 h-7 rounded-full ${bulletTheme} text-slate-950 font-mono font-black text-[10px] flex items-center justify-center`}>
                                          {jersey}
                                        </div>
                                      )}
                                    </div>
                                    <div className="min-w-0">
                                      <p className="text-[11px] text-slate-200 capitalize font-mono truncate">
                                        <strong className="text-white">{name}</strong> {activityText}
                                      </p>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>

                            {/* DIRECT ORDER TO START ACTION BUTTON */}
                            <div className="pt-2 text-center">
                              <button
                                onClick={() => handleOrderMatchStart(t.id)}
                                className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black py-2.5 px-6 rounded-xl transition shadow-md hover:scale-[1.02]"
                              >
                                <span>📣 Ordonner de Commencer le Match !</span>
                              </button>
                              <p className="text-[10px] text-emerald-300 mt-1.5 italic">
                                Sifflez la fin des échauffements pour ordonner le début des hostilités !
                              </p>
                            </div>
                          </div>
                        ) : (
                          /* PHASE 2: MATCH ACTIVE WORKSPACE */
                          <div className="space-y-4 z-10 relative">
                            
                            {/* Scoreboard table */}
                            <div className="bg-black/50 p-3.5 rounded-xl border border-emerald-500/20 text-center space-y-1.5">
                              <span className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-widest block">Tableau d'affichage des scores</span>
                              <div className="flex items-center justify-center gap-8">
                                {t.participants.map((name, i) => {
                                  const score = t.scores?.[name] || 0;
                                  const matched = players.find(p => p.nom.toLowerCase() === name.toLowerCase());
                                  const jersey = matched ? `#${matched.numero || 10}` : ``;
                                  return (
                                    <React.Fragment key={name}>
                                      <div className="text-center min-w-[70px]">
                                        <p className="text-xs font-mono capitalize font-bold text-white flex items-center justify-center gap-1">
                                          <span className="text-[9px] text-slate-400 font-normal">{jersey}</span>
                                          {name}
                                        </p>
                                        <p className="text-2xl font-black font-mono text-emerald-400 mt-1">{score}</p>
                                      </div>
                                      {i < t.participants.length - 1 && <div className="text-slate-700 font-mono text-lg leading-none">-</div>}
                                    </React.Fragment>
                                  );
                                })}
                              </div>
                            </div>

                            {/* Raw Gameplay commentaries logger console */}
                            <div className="bg-black/90 p-3.5 rounded-xl border border-slate-800 font-mono text-xs text-emerald-400 space-y-1.5 max-h-[150px] overflow-y-auto">
                              <p className="text-[10px] text-emerald-600 border-b border-emerald-950 pb-1 mb-2 flex items-center justify-between font-sans">
                                <span>📡 COMMENTATEUR DU COUPOLE INTER-ACADÉMIQUE</span>
                                <span className="animate-pulse text-red-500 font-bold flex items-center gap-1">⏱️ EN DIRECT</span>
                              </p>
                              {(!t.matchLogs || t.matchLogs.length === 0) ? (
                                <p className="text-slate-500 italic text-[11px]">Le match vient de débuter ! Appuyez sur le bouton vert d'action pour envoyer de redoutables tactiques !</p>
                              ) : (
                                t.matchLogs.map((log, idx) => (
                                  <p key={idx} className={`text-[11px] leading-relaxed ${idx === 0 ? "text-white font-semibold" : "opacity-75"}`}>
                                    {log}
                                  </p>
                                ))
                              )}
                            </div>

                            {/* GAMEPLAY SIMULATOR BUTTON TRIGGER */}
                            <div className="flex flex-wrap items-center justify-center gap-3">
                              <button
                                onClick={() => handleGenerateMatchAction(t.id)}
                                className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black py-2 px-5 rounded-lg transition hover:scale-[1.01] flex items-center gap-1.5 shadow-md"
                              >
                                ⚽ Générer une Action de Jeu !
                              </button>

                              <button
                                onClick={() => handleResetTournament(t.id)}
                                className="bg-slate-800 hover:bg-red-950 hover:text-red-300 border border-slate-750 hover:border-red-900/20 text-slate-400 text-xs font-bold py-2 px-4 rounded-lg transition"
                              >
                                Siffler la Fin du Match ⏱️
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      /* STANDARD REGISTRATION LISTS AND DROPDOWNS */
                      <div className="mt-4 flex flex-col lg:flex-row gap-4">
                        {/* Participants list */}
                        <div className="flex-1 bg-slate-900/60 p-3 rounded-lg border border-slate-850">
                          <div className="flex items-center justify-between mb-2 pb-1 border-b border-slate-850/40">
                            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                              Participants inscrits ({t.participants.length})
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono">Requis: {t.minParticipants}</span>
                          </div>

                          {t.participants.length === 0 ? (
                            <p className="text-[11px] text-slate-500 italic py-1">Aucun joueur inscrit pour le moment. Utilisez l'Inscripteur à droite ou l'inspecteur d'athlète.</p>
                          ) : (
                            <div className="flex flex-wrap gap-1.5">
                              {t.participants.map(name => {
                                const matchedPlayer = players.find(p => p.nom.toLowerCase() === name.toLowerCase());
                                const playerNo = matchedPlayer ? matchedPlayer.numero || 10 : 10;
                                const playerMaillot = matchedPlayer ? matchedPlayer.maillot || "emerald" : "emerald";

                                const tagTheme = (() => {
                                  switch (playerMaillot) {
                                    case "blue": return "bg-blue-950/60 text-blue-300 border-blue-900/40";
                                    case "red": return "bg-red-950/60 text-red-300 border-red-900/40";
                                    case "amber": return "bg-amber-950/60 text-amber-350 border-amber-900/40";
                                    case "violet": return "bg-violet-950/60 text-violet-300 border-violet-900/40";
                                    default: return "bg-emerald-950/60 text-emerald-300 border-emerald-900/40";
                                  }
                                })();

                                return (
                                  <span key={name} className={`inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded-lg border capitalize shadow-sm ${tagTheme}`}>
                                    <User className="w-3 h-3 shrink-0" />
                                    <span className="text-[9px] font-bold opacity-75 mr-0.5">#{playerNo}</span>
                                    {name}
                                    <button
                                      onClick={() => handleUnenrollPlayer(t.id, name)}
                                      className="text-red-400 hover:text-red-300 text-[10px] ml-1 font-bold pl-1 hover:bg-black/10 rounded h-3.5 w-3.5 inline-flex items-center justify-center font-sans"
                                      title="Désinscrire"
                                    >
                                      ×
                                    </button>
                                  </span>
                                );
                              })}
                            </div>
                          )}
                        </div>

                        {/* Dropdown fast selection */}
                        {t.planifie && (
                          <div className="lg:w-60 bg-slate-900/60 p-3 rounded-lg border border-slate-850 flex flex-col justify-between">
                            <div>
                              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-2">
                                Inscripteur Direct
                              </span>
                              <select
                                value={enrollPlayerSelection}
                                onChange={(e) => setEnrollPlayerSelection(e.target.value)}
                                className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-xs text-slate-300 focus:outline-none placeholder:text-slate-600 mb-2"
                              >
                                <option value="">Choisir un athlète...</option>
                                {players.map(p => {
                                  const alreadyIn = t.participants.some(name => name.toLowerCase() === p.nom.toLowerCase());
                                  return (
                                    <option key={p.nom} value={p.nom} disabled={alreadyIn}>
                                      {p.nom} (Age: {p.age}){alreadyIn ? " [Inscrit]" : ""}
                                    </option>
                                  );
                                })}
                              </select>
                            </div>
                            <button
                              onClick={() => {
                                if (enrollPlayerSelection) {
                                  handleEnrollPlayer(t.id, enrollPlayerSelection);
                                  setEnrollPlayerSelection("");
                                }
                              }}
                              disabled={!enrollPlayerSelection}
                              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold py-1.5 px-3 rounded transition font-mono disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              Valider l'Inscription
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 4: STATISTICS PANEL */}
        {activeTab === "stats" && (
          <div className="space-y-6">
            <h3 className="text-sm font-bold text-white border-b border-slate-850 pb-2">
              Statistiques Détaillées de l'Académie Sportive
            </h3>

            {/* Bento Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 shadow-md">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-widest block mb-1">
                  Effectif Global
                </span>
                <p className="text-3xl font-extrabold text-indigo-400 font-mono">
                  {players.length}
                </p>
                <p className="text-[10px] text-slate-400 mt-2">
                  Athlètes enregistrés dans ArrayList&lt;Joueur&gt;
                </p>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 shadow-md">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-widest block mb-1">
                  Tournois Créés
                </span>
                <p className="text-3xl font-extrabold text-emerald-400 font-mono">
                  {tournaments.filter(t => t.planifie).length} <span className="text-xs text-slate-500">sur 3</span>
                </p>
                <p className="text-[10px] text-slate-400 mt-2">
                  Planifiés sous contrat interface Tournoi
                </p>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 shadow-md">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-widest block mb-1">
                  Rapport de Risque
                </span>
                <p className="text-xs text-slate-350 mt-1 leading-snug">
                  {tournaments.filter(t => t.planifie && t.participants.length < 2).length > 0 ? (
                    <span className="text-amber-400 font-semibold flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" /> risque EquipeIncompleteException !
                    </span>
                  ) : (
                    <span className="text-emerald-400 font-semibold flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 shrink-0" /> Quorums OK sur tournois créés
                    </span>
                  )}
                </p>
                <p className="text-[10px] text-slate-400 mt-2">
                  Vérification statique de capacité minimum
                </p>
              </div>
            </div>

            {/* Inscriptions ratio bar chart representation */}
            <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-4">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                Graphe de Participation aux Tournois
              </h4>
              <div className="space-y-4">
                {tournaments.map((t) => {
                  const percent = Math.min(100, (t.participants.length / t.minParticipants) * 100);
                  return (
                    <div key={t.id} className="space-y-1">
                      <div className="flex justify-between text-xs font-mono">
                        <span className="text-slate-300 font-medium">{t.nom}</span>
                        <span className="text-indigo-400 font-semibold">
                          {t.participants.length} inscrit(s) / {t.minParticipants} min
                        </span>
                      </div>
                      <div className="h-2.5 w-full bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                        <div
                          style={{ width: `${percent}%` }}
                          className={`h-full rounded-full transition-all duration-500 ${
                            t.participants.length >= t.minParticipants
                              ? "bg-gradient-to-r from-emerald-500 to-teal-400"
                              : "bg-gradient-to-r from-amber-500 to-amber-400"
                          }`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
