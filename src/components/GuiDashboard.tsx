import React, { useState } from "react";
import {
  Users, User, Plus, Trash2, Search, Trophy, Calendar, CheckCircle,
  AlertTriangle, Play, Sparkles, BookOpen, Crown, Grid, CircleDot, Activity,
  Info, ShieldCheck, HeartPulse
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
  const [searchQuery, setSearchQuery] = useState("");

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

    // Update Master Players Array
    const addedPlayer: Joueur = { nom: newPlayerName.trim(), age: ageValue };
    setPlayers(prev => [...prev, addedPlayer]);
    setNewPlayerName("");
    setNewPlayerAge("");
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
    setTournaments(prev => prev.map(t => t.id === tournamentId ? { ...t, demarre: false } : t));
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

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              {/* Add player form */}
              <div className="md:col-span-5 bg-slate-950 p-4 rounded-xl border border-slate-800 h-fit">
                <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2 border-b border-slate-850 pb-2">
                  <Plus className="w-4 h-4 text-indigo-400" />
                  Ajouter un nouveau Joueur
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
                      className="w-full bg-slate-900 border border-slate-800 focus:border-indigo-600 focus:outline-none rounded px-3 py-2 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase">Âge (limite de 10 ans)</label>
                    <input
                      type="number"
                      required
                      min="1"
                      max="120"
                      value={newPlayerAge}
                      onChange={(e) => setNewPlayerAge(e.target.value)}
                      placeholder="Ex: 20"
                      className="w-full bg-slate-900 border border-slate-800 focus:border-indigo-600 focus:outline-none rounded px-3 py-2 text-sm text-white"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold py-2 px-4 rounded transition flex items-center justify-center gap-1.5 mt-2"
                  >
                    <Plus className="w-4 h-4" /> Enregistrer le Joueur
                  </button>
                </form>
              </div>

              {/* Roster list */}
              <div className="md:col-span-7 bg-slate-950 p-4 rounded-xl border border-slate-800 flex flex-col">
                <div className="flex justify-between items-center mb-4 border-b border-slate-850 pb-2 flex-wrap gap-2">
                  <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                    <Users className="w-4 h-4 text-emerald-400" />
                    Effectif de l'Académie ({players.length})
                  </h3>
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2.5" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Rechercher..."
                      className="bg-slate-900 border border-slate-850 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-600 placeholder:text-slate-650"
                    />
                  </div>
                </div>

                {filteredPlayers.length === 0 ? (
                  <div className="p-8 text-center text-slate-550 text-xs">
                    Aucun athlète ne correspond aux critères.
                  </div>
                ) : (
                  <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                    {filteredPlayers.map((p) => (
                      <div
                        key={p.nom}
                        className="flex items-center justify-between p-2.5 bg-slate-900/60 border border-slate-850/50 hover:border-slate-800 rounded-lg group transition"
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-indigo-950/80 text-indigo-300 font-bold text-xs flex items-center justify-center border border-indigo-850/50">
                            {p.nom.slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-white font-mono">{p.nom}</p>
                            <p className="text-[10px] text-slate-400">{p.age} ans</p>
                          </div>
                        </div>
                        <button
                          onClick={() => handleDeletePlayer(p.nom)}
                          className="p-1 px-2 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-950/20 transition opacity-80 hover:opacity-100"
                          title="Supprimer de l'effectif"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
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
                  <div key={t.id} className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    
                    {/* Date and Status Information */}
                    <div className="space-y-2 md:max-w-xs">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-rose-400" />
                        <h3 className="text-sm font-bold text-white font-sans">{t.nom}</h3>
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {t.planifie ? (
                          <span className="text-[10px] font-bold bg-indigo-950 text-indigo-400 p-1 px-2 rounded">
                            ⚡ PLANIFIÉ / CRÉÉ
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold bg-slate-900 text-slate-500 p-1 px-2 rounded">
                            ⚪ NON CRÉÉ
                          </span>
                        )}

                        {t.demarre ? (
                          <span className="text-[10px] font-bold bg-emerald-950 text-emerald-400 p-1 px-2 rounded flex items-center gap-1">
                            <CheckCircle className="w-3 h-3" /> COMMENCÉ !
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold bg-slate-900 text-slate-500 p-1 px-2 rounded">
                            En attente
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400">
                        Requiert un minimum de <strong>{t.minParticipants}</strong> participants pour démarrer.
                      </p>
                    </div>

                    {/* Registrations List and Dropdown Enrollment */}
                    <div className="flex-1 bg-slate-900/60 p-3 rounded-lg border border-slate-850/80">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                          Participants ({t.participants.length})
                        </span>
                        
                        {/* Dropdown inscriber */}
                        {t.planifie && !t.demarre && (
                          <div className="flex items-center gap-1.5">
                            <select
                              value={enrollPlayerSelection}
                              onChange={(e) => setEnrollPlayerSelection(e.target.value)}
                              className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-xs text-slate-300 focus:outline-none"
                            >
                              <option value="">Sélectionner...</option>
                              {players.map(p => (
                                <option key={p.nom} value={p.nom}>{p.nom}</option>
                              ))}
                            </select>
                            <button
                              onClick={() => {
                                if (enrollPlayerSelection) {
                                  handleEnrollPlayer(t.id, enrollPlayerSelection);
                                  setEnrollPlayerSelection("");
                                }
                              }}
                              className="bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold py-1 px-2 rounded transition"
                            >
                              Inscrire
                            </button>
                          </div>
                        )}
                      </div>

                      {t.participants.length === 0 ? (
                        <p className="text-[11px] text-slate-550 italic">Aucun joueur inscrit.</p>
                      ) : (
                        <div className="flex flex-wrap gap-1.5">
                          {t.participants.map(name => (
                            <span key={name} className="inline-flex items-center gap-1 text-[11px] font-mono bg-slate-950 text-indigo-300 px-2 py-0.5 rounded border border-indigo-900/20">
                              {name}
                              {!t.demarre && (
                                <button
                                  onClick={() => handleUnenrollPlayer(t.id, name)}
                                  className="text-red-400 hover:text-red-300 text-[9px] ml-1 font-bold"
                                  title="Désinscrire"
                                >
                                  ×
                                </button>
                              )}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Operational Actions */}
                    <div className="flex flex-row md:flex-col justify-end gap-2 shrink-0">
                      <button
                        onClick={() => handlePlanTournament(t.id)}
                        disabled={t.demarre}
                        className={`text-xs font-bold py-2 px-3 rounded transition ${
                          t.planifie
                            ? "bg-slate-800 hover:bg-slate-700 text-slate-300"
                            : "bg-indigo-900/50 hover:bg-indigo-900 text-indigo-300 border border-indigo-850"
                        }`}
                      >
                        {t.planifie ? "Annuler Création" : "Créer le Tournoi"}
                      </button>

                      {t.demarre ? (
                        <button
                          onClick={() => handleResetTournament(t.id)}
                          className="bg-slate-800 hover:bg-red-950 hover:text-red-200 text-slate-400 text-xs font-bold py-2 px-3 rounded transition"
                        >
                          Arrêter / Reset
                        </button>
                      ) : (
                        <button
                          onClick={() => handleStartTournament(t)}
                          className={`text-xs font-bold py-2 px-3 rounded transition flex items-center justify-center gap-1.5 ${
                            canStart && t.planifie
                              ? "bg-emerald-600 hover:bg-emerald-500 text-white"
                              : "bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-750"
                          }`}
                        >
                          <Play className="w-3 h-3" />
                          Démarrer
                        </button>
                      )}
                    </div>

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
