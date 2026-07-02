import React, { useState, useEffect } from "react";
import { fetchForumThreads, createForumThread, fetchThreadReplies, submitThreadReply, toggleThreadLike } from "../lib/api";
import { ForumThread, ForumReply, MACRO_CATEGORIES } from "../types";
import { MessageSquare, Users, ThumbsUp, Plus, ArrowRight, User, CornerDownRight, Send } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface CategoryForumsProps {
  userName: string;
}

export default function CategoryForums({ userName }: CategoryForumsProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>(MACRO_CATEGORIES[0]);
  const [threads, setThreads] = useState<ForumThread[]>([]);
  const [activeThread, setActiveThread] = useState<ForumThread | null>(null);
  const [replies, setReplies] = useState<ForumReply[]>([]);
  const [loadingThreads, setLoadingThreads] = useState(true);
  const [loadingReplies, setLoadingReplies] = useState(false);

  // Post Thread Form State
  const [showAddThread, setShowAddThread] = useState(false);
  const [threadTitle, setThreadTitle] = useState("");
  const [threadAuthor, setThreadAuthor] = useState(userName);
  const [threadContent, setThreadContent] = useState("");

  // Post Reply Form State
  const [replyAuthor, setReplyAuthor] = useState(userName);
  const [replyContent, setReplyContent] = useState("");

  useEffect(() => {
    loadCategoryThreads(selectedCategory);
    setActiveThread(null);
  }, [selectedCategory]);

  const loadCategoryThreads = async (cat: string) => {
    setLoadingThreads(true);
    try {
      const data = await fetchForumThreads(cat);
      setThreads(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingThreads(false);
    }
  };

  const handleSelectThread = async (thread: ForumThread) => {
    setActiveThread(thread);
    setLoadingReplies(true);
    try {
      const reps = await fetchThreadReplies(thread.id);
      setReplies(reps);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingReplies(false);
    }
  };

  const handleCreateThread = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!threadTitle.trim() || !threadContent.trim()) return;

    try {
      await createForumThread(selectedCategory, {
        title: threadTitle,
        author: threadAuthor || userName,
        content: threadContent
      });

      setThreadTitle("");
      setThreadContent("");
      setShowAddThread(false);
      loadCategoryThreads(selectedCategory);
    } catch (e) {
      console.error(e);
    }
  };

  const handlePostReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyContent.trim() || !activeThread) return;

    try {
      await submitThreadReply(activeThread.id, {
        author: replyAuthor || userName,
        content: replyContent
      });

      setReplyContent("");
      // Refresh replies
      const updatedReps = await fetchThreadReplies(activeThread.id);
      setReplies(updatedReps);
      
      // Update repliesCount in local state for threads
      setThreads(threads.map(t => t.id === activeThread.id ? { ...t, repliesCount: t.repliesCount + 1 } : t));
    } catch (err) {
      console.error(err);
    }
  };

  const handleLikeThread = async (e: React.MouseEvent, threadId: string) => {
    e.stopPropagation();
    try {
      const res = await toggleThreadLike(threadId, userName);
      // update state
      setThreads(threads.map(t => t.id === threadId ? { ...t, likes: res.likes } : t));
      if (activeThread && activeThread.id === threadId) {
        setActiveThread({ ...activeThread, likes: res.likes });
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6">
      {/* Category Tabs banner */}
      <div className="border-b border-slate-200">
        <h1 className="font-serif text-3xl font-bold text-academic-navy text-left mb-1">Debates Científicos Multidisciplinarios</h1>
        <p className="text-slate-500 text-sm text-left mb-5">Hilos de discusión académica por áreas del saber para colaborar e intercambiar descubrimientos.</p>
        
        {/* Horizontal tabs */}
        <div className="flex flex-wrap gap-2 pb-1 overflow-x-auto">
          {MACRO_CATEGORIES.map((cat, idx) => (
            <button
              key={idx}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all shrink-0 border ${
                selectedCategory === cat
                  ? "bg-academic-navy text-white border-academic-navy shadow-sm"
                  : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:text-slate-800"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left column: List of threads in the selected category */}
        <div className="lg:col-span-5 space-y-4 text-left">
          <div className="flex justify-between items-center bg-slate-50 p-3 rounded-lg border border-slate-100">
            <span className="text-xs font-mono font-bold text-slate-500 uppercase">Hilos de Discusión</span>
            <button
              onClick={() => setShowAddThread(true)}
              className="flex items-center gap-1 bg-academic-gold hover:bg-academic-gold-hover text-white text-[11px] font-semibold px-2.5 py-1.5 rounded transition-all"
            >
              <Plus className="w-3 h-3" /> Nuevo Debate
            </button>
          </div>

          {showAddThread ? (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white p-4 rounded-xl border border-slate-200 space-y-3"
            >
              <h4 className="font-serif font-bold text-sm text-academic-navy">Aperturar un Tema de Debate</h4>
              <form onSubmit={handleCreateThread} className="space-y-3">
                <input
                  type="text"
                  required
                  placeholder="Título provocativo/académico..."
                  value={threadTitle}
                  onChange={(e) => setThreadTitle(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-academic-gold"
                />
                <input
                  type="text"
                  placeholder="Tu Nombre / Credencial (Ej. Dr. Andrés)"
                  value={threadAuthor}
                  onChange={(e) => setThreadAuthor(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-academic-gold bg-slate-50"
                />
                <textarea
                  required
                  rows={4}
                  placeholder="Argumentación, marco de debate, hipótesis planteada..."
                  value={threadContent}
                  onChange={(e) => setThreadContent(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-academic-gold"
                />
                <div className="flex justify-end gap-2 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setShowAddThread(false)}
                    className="px-3 py-1.5 border border-slate-200 text-slate-500 rounded hover:bg-slate-50"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="bg-academic-navy text-white font-semibold px-4 py-1.5 rounded hover:bg-academic-navy-light"
                  >
                    Publicar Debate
                  </button>
                </div>
              </form>
            </motion.div>
          ) : null}

          {loadingThreads ? (
            <div className="text-center py-12">
              <div className="w-6 h-6 border-2 border-academic-gold border-t-academic-navy rounded-full animate-spin mx-auto mb-2"></div>
              <p className="text-slate-400 text-xs font-mono">Buscando debates...</p>
            </div>
          ) : threads.length === 0 ? (
            <div className="p-8 bg-white border border-dashed rounded-xl text-center text-xs text-slate-400">
              No hay debates activos en esta área. ¿Por qué no formulas el primer planteamiento heurístico?
            </div>
          ) : (
            <div className="space-y-3">
              {threads.map((thread) => (
                <div
                  key={thread.id}
                  onClick={() => handleSelectThread(thread)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    activeThread?.id === thread.id
                      ? "bg-slate-100 border-academic-gold"
                      : "bg-white border-slate-100 hover:border-slate-300"
                  }`}
                >
                  <h4 className="font-serif font-bold text-slate-800 text-sm leading-snug">
                    {thread.title}
                  </h4>
                  <p className="text-slate-500 text-xs line-clamp-2 mt-1 italic">
                    "{thread.content}"
                  </p>

                  <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-100/60 text-[10px] text-slate-400 font-mono">
                    <span className="flex items-center gap-1"><User className="w-3 h-3 text-academic-gold" /> {thread.author}</span>
                    <div className="flex gap-3">
                      <button
                        onClick={(e) => handleLikeThread(e, thread.id)}
                        className="hover:text-academic-navy flex items-center gap-1"
                      >
                        <ThumbsUp className="w-3 h-3 text-slate-400 hover:text-academic-navy" /> {thread.likes}
                      </button>
                      <span className="flex items-center gap-1"><MessageSquare className="w-3 h-3" /> {thread.repliesCount}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right column: Thread debate replies area */}
        <div className="lg:col-span-7">
          {activeThread ? (
            <div className="bg-white p-6 rounded-2xl border border-slate-100 space-y-6 text-left">
              {/* Thread header op */}
              <div className="border-b pb-5 space-y-3">
                <div className="flex justify-between items-start">
                  <span className="text-[10px] font-mono tracking-wider uppercase text-academic-gold font-bold">Tema de Debate Activo</span>
                  <button
                    onClick={(e) => handleLikeThread(e, activeThread.id)}
                    className="flex items-center gap-1 border border-slate-200 px-3 py-1 rounded text-xs text-slate-500 hover:bg-slate-50 font-mono"
                  >
                    <ThumbsUp className="w-3 h-3 text-slate-400" /> Votar Ideas ({activeThread.likes})
                  </button>
                </div>
                <h2 className="font-serif text-xl font-bold text-academic-navy leading-snug">{activeThread.title}</h2>
                <div className="flex items-center gap-2 text-[11px] text-slate-400 font-mono">
                  <span>Iniciado por: <strong className="text-slate-700">{activeThread.author}</strong></span>
                  <span>•</span>
                  <span>{new Date(activeThread.createdAt).toLocaleDateString("es-ES")}</span>
                </div>
                <p className="text-slate-600 text-xs italic bg-slate-50 p-3 rounded-lg border leading-relaxed text-justify">
                  "{activeThread.content}"
                </p>
              </div>

              {/* Replies list */}
              <div className="space-y-4">
                <h3 className="font-mono text-xs font-bold text-slate-400 uppercase tracking-wider">Intervenciones Colegiales</h3>

                {loadingReplies ? (
                  <div className="text-center py-4">
                    <div className="w-5 h-5 border-2 border-academic-gold border-t-academic-navy rounded-full animate-spin mx-auto"></div>
                  </div>
                ) : replies.length === 0 ? (
                  <p className="text-xs text-slate-400 font-mono text-center py-4">No hay respuestas aún. Registra tu debate reflexivo abajo.</p>
                ) : (
                  <div className="space-y-3">
                    {replies.map((rep) => (
                      <div key={rep.id} className="flex gap-2">
                        <CornerDownRight className="w-4 h-4 text-slate-300 mt-2 shrink-0" />
                        <div className="bg-slate-50/75 p-3.5 rounded-xl border border-slate-100 flex-1">
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-xs font-bold text-slate-800 flex items-center gap-1">
                              <User className="w-3 h-3 text-academic-gold" /> {rep.author}
                            </span>
                            <span className="text-[9px] text-slate-400 font-mono">
                              {new Date(rep.createdAt).toLocaleTimeString("es-ES")}
                            </span>
                          </div>
                          <p className="text-slate-600 text-xs leading-relaxed text-justify">
                            {rep.content}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Post reply form */}
              <div className="border-t pt-5">
                <form onSubmit={handlePostReply} className="space-y-3">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="Tu credencial científica (Ej. Dra. Montes)"
                      value={replyAuthor}
                      onChange={(e) => setReplyAuthor(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-academic-gold bg-slate-50"
                    />
                    <div className="text-[10px] text-slate-400 flex items-center">
                      Recuerda debatir respetando el método fáctico y epistemológico de las ciencias sociales.
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <textarea
                      required
                      rows={2}
                      placeholder="Escribe tu contraargumento o respaldo basado en fuentes..."
                      value={replyContent}
                      onChange={(e) => setReplyContent(e.target.value)}
                      className="flex-1 px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-academic-gold"
                    />
                    <button
                      type="submit"
                      className="bg-academic-navy hover:bg-academic-navy-light text-white px-4 rounded-lg flex items-center justify-center shrink-0 transition-all"
                      title="Enviar réplica"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </div>
                </form>
              </div>
            </div>
          ) : (
            <div className="bg-white p-12 rounded-2xl border border-slate-100 text-center shadow-xs">
              <MessageSquare className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <h3 className="font-serif text-xl font-bold text-academic-navy">Panel de Contraargumentación</h3>
              <p className="text-slate-500 text-sm max-w-sm mx-auto mt-2">
                Seleccione cualquier debate activo de la barra lateral izquierda para leer las ponencias y contraargumentos de la comunidad científica.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
