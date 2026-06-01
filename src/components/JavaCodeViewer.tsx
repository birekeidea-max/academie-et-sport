import React, { useState } from "react";
import { Folder, FileCode, Copy, Download, Check, HelpCircle } from "lucide-react";
import { JAVA_FILES, JavaFile } from "../data/javaFiles";

export default function JavaCodeViewer() {
  const [selectedFile, setSelectedFile] = useState<JavaFile>(JAVA_FILES[0]);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(selectedFile.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Échec de la copie", err);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([selectedFile.content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = selectedFile.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 rounded-xl border border-slate-800 overflow-hidden shadow-2xl" id="code-viewer-root">
      {/* IntelliJ Style Header */}
      <div className="bg-slate-950 px-4 py-3 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Folder className="w-4 h-4 text-amber-500 fill-amber-500/20" />
          <span className="text-slate-300 font-mono text-xs">src/main/java/academy/</span>
          <span className="text-white font-mono text-xs font-semibold">{selectedFile.name}</span>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleCopy}
            className="flex items-center gap-1 text-xs font-mono text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 px-2.5 py-1 rounded transition"
            title="Copier le code source dans le presse-papiers"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                Copier [OK]
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copier
              </>
            )}
          </button>
          <button
            onClick={handleDownload}
            className="flex items-center gap-1 text-xs font-mono text-white bg-indigo-600 hover:bg-indigo-500 px-3 py-1 rounded transition font-semibold"
            title="Télécharger le fichier .java"
          >
            <Download className="w-3.5 h-3.5" />
            Télécharger .java
          </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Java Source File List Explorer */}
        <div className="w-56 bg-slate-950 border-r border-slate-800 flex flex-col overflow-y-auto shrink-0">
          <div className="p-3 border-b border-slate-900 flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider font-sans">
              Explorateur Java
            </span>
          </div>
          <div className="p-2 space-y-0.5">
            {JAVA_FILES.map((file) => {
              const works = file.name === selectedFile.name;
              return (
                <button
                  key={file.name}
                  onClick={() => setSelectedFile(file)}
                  className={`w-full text-left flex items-center gap-2 px-2.5 py-2 rounded text-xs font-mono transition group ${
                    works
                      ? "bg-indigo-950/55 text-indigo-300 border-l-2 border-indigo-500"
                      : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/60"
                  }`}
                >
                  <FileCode className={`w-4 h-4 shrink-0 duration-300 ${works ? "text-indigo-400" : "text-slate-500 group-hover:text-slate-400"}`} />
                  <span className="truncate">{file.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Visual Code Reading Panel */}
        <div className="flex-1 flex flex-col bg-slate-900/80 overflow-hidden">
          {/* Concept summary tip box */}
          <div className="bg-indigo-950/20 px-4 py-2 border-b border-slate-850 flex items-start gap-2.5">
            <HelpCircle className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-[11px] font-sans text-indigo-300">
                <strong>Concept illustré :</strong> {selectedFile.description}
              </p>
            </div>
          </div>

          {/* Scollable code display */}
          <div className="flex-1 overflow-y-auto p-4 font-mono text-xs leading-relaxed select-text bg-[#0d1117] text-[#c9d1d9] scrollbar-thin">
            <pre className="whitespace-pre">
              <code>{selectedFile.content}</code>
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
