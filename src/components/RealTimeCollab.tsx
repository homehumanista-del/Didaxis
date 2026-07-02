import React, { useState, useEffect, useRef } from "react";
import { fetchCollabSession, syncCollabSession, submitCollabComment } from "../lib/api";
import { CollabSession } from "../types";
import { Users, FileEdit, Send, MessageSquare, Save, User, Sparkles, Check, Play } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface RealTimeCollabProps {
  userName: string;
}

export default function RealTimeCollab({ userName }: RealTimeCollabProps) {
  const [session, setSession] = useState<CollabSession | null>(null);
  const [content, setContent] = useState("");
  const [currentSection, setCurrentSection] = useState<'abstract' | 'introduction' | 'methodology' | 'epistemology' | 'findings' | 'conclusions'>('introduction');
  const [commentText, setCommentText] = useState("");
  const [userId] = useState(() => "user-" + Math.floor(Math.random() * 100000));
  const [isTyping, setIsTyping] = useState(false);
  const [lastSavedTime, setLastSavedTime] = useState<string>("");
  const [activeTab, setActiveTab] = useState<'editor' | 'annotations'>('editor');
  const pollInterval = useRef<any>(null);

  useEffect(() => {
    // Initial fetch of our seeded collaborative article "art-collab"
    loadSession();

    // Set up short-polling for real-time state synchronization (3 seconds interval is responsive and robust)
    pollInterval.current = setInterval(() => {
      syncState();
    }, 3000);

    return () => {
      if (pollInterval.current) clearInterval(pollInterval.current);
    };
  }, [content, currentSection]); // Sync whenever state or user coordinates change

  const loadSession = async () => {
    try {
      const data = await fetchCollabSession("art-collab");
      setSession(data);
      setContent(data.content);
      if (data.lastSaved) {
        setLastSavedTime(new Date(data.lastSaved).toLocaleTimeString("es-ES"));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const syncState = async () => {
    try {
      // Sync content only if user is actively writing or to get latest content
      const data = await syncCollabSession("art-collab", {
        userId,
        name: userName,
        content: isTyping ? content : undefined, // only push content if we made edits
        currentSection
      });
      
      setSession(data);
      // If someone else modified the content and we aren't typing, sync it down
      if (!isTyping && data.content !== content) {
        setContent(data.content);
      }
      if (data.lastSaved) {
        setLastSavedTime(new Date(data.lastSaved).toLocaleTimeString("es-ES"));
      }
    } catch (e) {
      console.error("Collab sync error:", e);
    }
  };

  const handleEditorChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);
    setIsTyping(true);
    // Reset typing flag after a brief delay
    setTimeout(() => {
      setIsTyping(false);
    }, 2500);
  };

  const handlePostAnnotation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    try {
      await submitCollabComment("art-collab", {
        author: userName,
        text: commentText,
        section: currentSection
      });
      setCommentText("");
      // Force instant poll to refresh comments
      loadSession();
    } catch (err) {
      console.error(err);
    }
  };

  const getSectionLabel = (sec: string) => {
    const labels: Record<string, string> = {
      abstract: "Resumen Académico",
      introduction: "1. Introducción y Problema",
      methodology: "2. Diseño Metodológico",
      epistemology: "3. Rigor Epistemológico",
      findings: "4. Hallazgos y Datos",
      conclusions: "5. Conclusiones"
    };
    return labels[sec] || sec;
  };

  return (
    <div className="space-y-6">
      {/* Collaboration banner */}
      <div className="bg-gradient-to-r from-academic-navy to-slate-800 p-6 rounded-2xl text-white flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-academic-gold/30 text-academic-gold text-[10px] font-mono uppercase tracking-widest px-2.5 py-1 rounded-full border border-academic-gold/20 flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Entorno de Co-Autoría Activo
            </span>
            <span className="text-slate-300 text-xs">ID: art-collab</span>
          </div>
          <h2 className="font-serif text-2xl font-bold">Estructuración y Crisis Metodológica del Discurso Social</h2>
          <p className="text-slate-300 text-xs mt-1">
            Escribe de forma compartida con pares calificados y coordina la deconstrucción metodológica.
          </p>
        </div>

        {/* Live Active Writers Widget */}
        <div className="flex items-center gap-3 bg-white/5 p-3 rounded-xl border border-white/10 shrink-0">
          <div className="flex -space-x-2">
            {session?.activeWriters.map((writer) => (
              <div
                key={writer.id}
                title={`${writer.name} - enfocado en ${getSectionLabel(writer.section || "")}`}
                className="w-8 h-8 rounded-full bg-slate-100 border-2 border-academic-navy text-academic-navy flex items-center justify-center font-bold text-xs shadow-sm cursor-pointer"
              >
                {writer.name.substring(0, 1)}
              </div>
            ))}
          </div>
          <div className="text-xs">
            <p className="font-semibold text-slate-100 flex items-center gap-1">
              <Users className="w-3.5 h-3.5 text-academic-gold" /> {session?.activeWriters.length || 1} En Línea
            </p>
            <p className="text-slate-400 text-[10px] font-mono">Último guardado: {lastSavedTime || "Ahora"}</p>
          </div>
        </div>
      </div>

      {/* Editor Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Navigation / Section selector */}
        <div className="lg:col-span-3 space-y-3 bg-white p-4 rounded-xl border border-slate-100 shadow-xs text-left">
          <h3 className="font-mono text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Secciones de Co-Autoría</h3>
          {(['abstract', 'introduction', 'methodology', 'epistemology', 'findings', 'conclusions'] as const).map((sec) => (
            <button
              key={sec}
              onClick={() => setCurrentSection(sec)}
              className={`w-full text-left text-xs px-3 py-2.5 rounded-lg flex items-center justify-between transition-all ${
                currentSection === sec
                  ? "bg-academic-gold text-white font-semibold"
                  : "bg-slate-50 text-slate-600 hover:bg-slate-100"
              }`}
            >
              <span>{getSectionLabel(sec)}</span>
              {session?.activeWriters.some(w => w.id !== userId && w.section === sec) && (
                <span className="w-2 h-2 bg-emerald-400 rounded-full animate-ping" title="Colega escribiendo aquí"></span>
              )}
            </button>
          ))}

          <div className="pt-4 border-t border-slate-100 text-xs text-slate-400 space-y-1 font-mono">
            <p className="font-semibold text-slate-500">¿Cómo colaborar?</p>
            <p>1. Selecciona una sección para enfocar tu trabajo.</p>
            <p>2. Escribe en el editor. Tus aportes se guardarán automáticamente en la nube.</p>
            <p>3. Deja anotaciones o sugerencias en la pestaña correspondiente.</p>
          </div>
        </div>

        {/* Editor canvas and Annotations */}
        <div className="lg:col-span-9 bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-xs">
          {/* Workspace Tabs */}
          <div className="bg-slate-50 border-b border-slate-100 px-6 py-3 flex justify-between items-center">
            <div className="flex gap-2">
              <button
                onClick={() => setActiveTab('editor')}
                className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeTab === 'editor'
                    ? "bg-white text-academic-navy shadow-xs border border-slate-200"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <FileEdit className="w-3.5 h-3.5" /> Editor del Manuscrito
              </button>
              <button
                onClick={() => setActiveTab('annotations')}
                className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeTab === 'annotations'
                    ? "bg-white text-academic-navy shadow-xs border border-slate-200"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" /> Anotaciones Científicas ({session?.comments.filter(c => c.section === currentSection).length || 0})
              </button>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono">
              {isTyping ? (
                <span className="text-amber-500 animate-pulse flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-ping"></span> Editando en vivo...
                </span>
              ) : (
                <span className="text-emerald-500 flex items-center gap-1"><Check className="w-3.5 h-3.5" /> Sincronizado</span>
              )}
            </div>
          </div>

          <div className="p-6">
            {activeTab === 'editor' ? (
              <div className="space-y-4">
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 text-xs font-mono text-slate-500 text-left">
                  Sección Enfocada: <strong className="text-academic-navy">{getSectionLabel(currentSection)}</strong>
                </div>
                <textarea
                  value={content}
                  onChange={handleEditorChange}
                  className="w-full h-96 p-4 border border-slate-200 rounded-xl focus:outline-none focus:border-academic-gold text-slate-800 text-sm leading-relaxed font-mono"
                  placeholder="Comienza a escribir de manera colaborativa. Los cambios se sincronizan de inmediato con tus colegas..."
                />
                <div className="flex justify-between items-center text-xs text-slate-400">
                  <span>Soporta sintaxis Markdown para formatear encabezados, listas y negritas.</span>
                  <button
                    onClick={syncState}
                    className="flex items-center gap-1 bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg transition-all font-semibold font-sans"
                  >
                    <Save className="w-3.5 h-3.5" /> Forzar Guardado
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4 text-left">
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 text-xs text-slate-600">
                  Estas anotaciones están ligadas específicamente a la sección <strong className="text-academic-navy">{getSectionLabel(currentSection)}</strong>.
                </div>

                {/* Annotation thread */}
                <div className="space-y-3 max-h-72 overflow-y-auto pr-2">
                  {session?.comments.filter(c => c.section === currentSection).length === 0 ? (
                    <p className="text-center text-slate-400 text-xs py-8">No hay comentarios en esta sección teórica. Añade tus observaciones abajo para coordinar la escritura.</p>
                  ) : (
                    session?.comments
                      .filter(c => c.section === currentSection)
                      .map((comment) => (
                        <div key={comment.id} className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/60">
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-xs font-bold text-academic-navy flex items-center gap-1">
                              <User className="w-3 h-3 text-academic-gold" /> {comment.author}
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono">
                              {new Date(comment.createdAt).toLocaleTimeString("es-ES")}
                            </span>
                          </div>
                          <p className="text-slate-600 text-xs italic leading-relaxed">
                            "{comment.text}"
                          </p>
                        </div>
                      ))
                  )}
                </div>

                {/* Submit annotation comment */}
                <form onSubmit={handlePostAnnotation} className="flex gap-2 border-t pt-4">
                  <input
                    type="text"
                    required
                    placeholder={`Escribe una sugerencia para el ${getSectionLabel(currentSection)}...`}
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    className="flex-1 px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-academic-gold bg-slate-50"
                  />
                  <button
                    type="submit"
                    className="bg-academic-navy hover:bg-academic-navy-light text-white p-2 rounded-lg transition-all"
                    title="Enviar sugerencia"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
