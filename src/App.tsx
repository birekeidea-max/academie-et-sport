/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  Trophy, Code2, Activity
} from "lucide-react";
import { INITIAL_JOUEURS, INITIAL_TOURNOIS, Joueur, TournoiType } from "./data/academicModel";
import ConsoleTerminal from "./components/ConsoleTerminal";
import GuiDashboard from "./components/GuiDashboard";
import JavaCodeViewer from "./components/JavaCodeViewer";

export default function App() {
  const [players, setPlayers] = useState<Joueur[]>(INITIAL_JOUEURS);
  const [tournaments, setTournaments] = useState<TournoiType[]>(INITIAL_TOURNOIS);
  const [activeWorkspace, setActiveWorkspace] = useState<"workspace" | "source">("workspace");

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans" id="applet-viewport">
      
      {/* Upper Navigation Header bar with Sports Turf Emerald theme */}
      <header className="bg-slate-900/95 border-b-2 border-emerald-500/20 border-t-4 border-emerald-500 backdrop-blur-md sticky top-0 z-40 px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-4 transition-all">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center shadow-md shadow-emerald-950/40">
            <Trophy className="w-5 h-5 text-slate-950 font-bold" />
          </div>
          <div>
            <h1 className="text-base font-bold text-white tracking-wide flex items-center gap-2">
              Académie & Tournois Sportifs
              <span className="text-[10px] bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full font-semibold uppercase tracking-wider">PRO</span>
            </h1>
            <p className="text-xs text-slate-450 font-mono flex items-center gap-1.5 mt-0.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              JVM Simulator & Athletic Club Roster
            </p>
          </div>
        </div>

        {/* Workspace selector tabs */}
        <div className="flex items-center gap-2 bg-slate-950/60 p-1 rounded-lg border border-slate-800">
          <button
            onClick={() => setActiveWorkspace("workspace")}
            id="tab-workspace"
            className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
              activeWorkspace === "workspace"
                ? "bg-slate-800/95 text-emerald-400 shadow-sm border border-slate-700/60"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Activity className="w-4 h-4 text-emerald-400" />
            Espace d'Administration Sportive
          </button>
          <button
            onClick={() => setActiveWorkspace("source")}
            id="tab-source"
            className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
              activeWorkspace === "source"
                ? "bg-slate-800/95 text-emerald-400 shadow-sm border border-slate-700/60"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Code2 className="w-4 h-4 text-amber-500" />
            Code Java ☕
          </button>
        </div>
      </header>



      {/* MAIN LAYOUT */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 overflow-hidden flex flex-col justify-stretch">
        
        {activeWorkspace === "workspace" ? (
          /* Split Workspace Layout */
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-full flex-1 min-h-[580px]">
            {/* Split Left: Graphical Administration Interface */}
            <div className="flex flex-col min-h-[480px]">
              <GuiDashboard
                players={players}
                setPlayers={setPlayers}
                tournaments={tournaments}
                setTournaments={setTournaments}
              />
            </div>

            {/* Split Right: Simulated Scanner Terminal */}
            <div className="flex flex-col min-h-[480px]">
              <ConsoleTerminal
                players={players}
                setPlayers={setPlayers}
                tournaments={tournaments}
                setTournaments={setTournaments}
              />
            </div>
          </div>
        ) : (
          /* Java Source Code Inspector Workspace */
          <div className="flex-1 min-h-[500px]">
            <JavaCodeViewer />
          </div>
        )}
      </main>

      {/* Footer System Status details */}
      <footer className="bg-slate-900/60 border-t border-slate-850 px-6 py-3 mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 font-mono gap-2">
          <span>
            Projet Java compilable conforme au cahier des charges
          </span>
          <span className="flex items-center gap-1 text-slate-400 bg-slate-950/60 px-2.5 py-1 rounded">
            État : <strong>Terminé {`&`} Fonctionnel</strong>
          </span>
        </div>
      </footer>

    </div>
  );
}

