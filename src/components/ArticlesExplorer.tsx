import React, { useState, useEffect } from "react";
import { fetchArticles, createArticle, downloadArticle } from "../lib/api";
import { Article, ArticleType, MACRO_CATEGORIES } from "../types";
import { BookOpen, FileText, Plus, Search, Filter, Download, User, Users, CheckCircle2, AlertCircle, ArrowUpRight, Award, HelpCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ArticlesExplorerProps {
  onSelectArticle: (id: string) => void;
  onNavigateToReviews: (id: string) => void;
  onNavigateToCollab: (id: string) => void;
  userName: string;
}

export default function ArticlesExplorer({ onSelectArticle, onNavigateToReviews, onNavigateToCollab, userName }: ArticlesExplorerProps) {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [selectedType, setSelectedType] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [showSubmitModal, setShowSubmitModal] = useState(false);

  // New Article Form State
  const [newTitle, setNewTitle] = useState("");
  const [newAuthors, setNewAuthors] = useState("");
  const [newAbstract, setNewAbstract] = useState("");
  const [newContent, setNewContent] = useState("");
  const [newCategory, setNewCategory] = useState<string>(MACRO_CATEGORIES[0]);
  const [newType, setNewType] = useState<ArticleType>("theoretical_methodological");
  const [newEpistemology, setNewEpistemology] = useState("");
  const [newMethodology, setNewMethodology] = useState("");
  const [newCitations, setNewCitations] = useState<string[]>([]);
  const [submitError, setSubmitError] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // Detailed article modal (reader view)
  const [readingArticle, setReadingArticle] = useState<Article | null>(null);

  useEffect(() => {
    loadArticles();
  }, [selectedCategory, selectedType, searchQuery]);

  const loadArticles = async () => {
    setLoading(true);
    try {
      const data = await fetchArticles({
        category: selectedCategory || undefined,
        type: selectedType || undefined,
        query: searchQuery || undefined
      });
      setArticles(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    try {
      const res = await downloadArticle(id);
      // Update reading article count if open
      if (readingArticle && readingArticle.id === id) {
        setReadingArticle({
          ...readingArticle,
          downloads: res.downloads,
          altmetricScore: res.altmetricScore
        });
      }
      loadArticles(); // reload to sync counts

      // Simulate download prompt of PDF
      alert(`[Descarga Iniciada] Se está preparando el borrador académico en PDF para "${articles.find(a => a.id === id)?.title}".`);
    } catch (error) {
      console.error(error);
    }
  };

  const handleSubmitArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError("");
    setSubmitSuccess(false);

    if (!newTitle.trim() || !newAbstract.trim() || !newEpistemology.trim() || !newMethodology.trim()) {
      setSubmitError("Por favor, complete todos los campos obligatorios que sustentan la investigación.");
      return;
    }

    const authorsList = newAuthors.split(",").map(a => a.trim()).filter(Boolean);

    try {
      await createArticle({
        title: newTitle,
        authors: authorsList.length ? authorsList : [userName],
        abstract: newAbstract,
        content: newContent || `# ${newTitle}\n\n## 1. Introducción\nIntroduzca el desarrollo fáctico de la investigación...\n\n## 2. Desarrollo Teórico\nFundamentación y argumentación...`,
        category: newCategory,
        type: newType,
        epistemology: newEpistemology,
        methodology: newMethodology,
        citations: newCitations
      });

      setSubmitSuccess(true);
      setNewTitle("");
      setNewAuthors("");
      setNewAbstract("");
      setNewContent("");
      setNewEpistemology("");
      setNewMethodology("");
      setNewCitations([]);
      
      // Reload lists
      setTimeout(() => {
        setShowSubmitModal(false);
        setSubmitSuccess(false);
        loadArticles();
      }, 1500);

    } catch (err: any) {
      setSubmitError(err.message || "Error al subir el artículo");
    }
  };

  const handleToggleCitationSelection = (id: string) => {
    if (newCitations.includes(id)) {
      setNewCitations(newCitations.filter(c => c !== id));
    } else {
      setNewCitations([...newCitations, id]);
    }
  };

  const getArticleTypeBadge = (type: ArticleType) => {
    switch (type) {
      case "theoretical_methodological":
        return <span className="bg-emerald-50 text-emerald-700 text-xs px-2.5 py-1 rounded-full font-medium border border-emerald-100">Sustento Teórico-Metodológico</span>;
      case "opinion_data":
        return <span className="bg-amber-50 text-amber-700 text-xs px-2.5 py-1 rounded-full font-medium border border-amber-100 font-sans">Opinión con Datos Verificables</span>;
      case "social_study":
        return <span className="bg-sky-50 text-sky-700 text-xs px-2.5 py-1 rounded-full font-medium border border-sky-100">Estudio Social / Epistemológico</span>;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "accepted":
        return <span className="flex items-center gap-1 text-emerald-600 text-xs font-semibold"><CheckCircle2 className="w-3.5 h-3.5" /> Aceptado por Pares</span>;
      case "under_review":
        return <span className="flex items-center gap-1 text-amber-600 text-xs font-semibold animate-pulse"><AlertCircle className="w-3.5 h-3.5" /> En Revisión de Pares</span>;
      default:
        return <span className="text-gray-500 text-xs font-semibold">Borrador</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header and Call to Action */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-100 pb-5">
        <div>
          <h1 className="font-serif text-3xl font-bold text-academic-navy">Repositorio Académico de Investigación</h1>
          <p className="text-slate-500 text-sm mt-1">
            Artículos científicos con riguroso respaldo teórico, epistemológico y metodológico, revisados de forma transparente por pares independientes.
          </p>
        </div>
        <button
          onClick={() => setShowSubmitModal(true)}
          className="flex items-center gap-2 bg-academic-navy hover:bg-academic-navy-light text-white text-sm font-semibold px-4 py-2.5 rounded-lg shadow-sm transition-all"
        >
          <Plus className="w-4 h-4" /> Publicar Manuscrito / Estudio
        </button>
      </div>

      {/* Filters & Search */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 bg-white p-4 rounded-xl border border-slate-100 shadow-xs">
        <div className="md:col-span-5 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar por título, abstracto, autor, epistemología..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-academic-gold bg-slate-50/50"
          />
        </div>
        <div className="md:col-span-4 flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full py-2 px-3 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-academic-gold bg-slate-50/50"
          >
            <option value="">Todas las Macro Categorías</option>
            {MACRO_CATEGORIES.map((cat, idx) => (
              <option key={idx} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
        <div className="md:col-span-3">
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="w-full py-2 px-3 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-academic-gold bg-slate-50/50"
          >
            <option value="">Todos los Tipos de Artículos</option>
            <option value="theoretical_methodological">Sustento Teórico-Metodológico</option>
            <option value="opinion_data">Opinión basada en Datos</option>
            <option value="social_study">Estudio Social / Epistemológico</option>
          </select>
        </div>
      </div>

      {/* Articles Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 space-y-4">
          <div className="w-10 h-10 border-4 border-academic-gold border-t-academic-navy rounded-full animate-spin"></div>
          <p className="text-slate-400 text-sm font-mono">Indexando investigaciones...</p>
        </div>
      ) : articles.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-xl border border-dashed border-slate-200">
          <HelpCircle className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-600 font-medium font-serif text-lg">No se encontraron artículos</p>
          <p className="text-slate-400 text-sm max-w-md mx-auto mt-1">
            Intente flexibilizar los filtros o registre la primera investigación para inaugurar esta sección de la academia.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {articles.map((art) => (
            <div
              key={art.id}
              onClick={() => {
                setReadingArticle(art);
                // Increment view count visually
                art.views++;
                onSelectArticle(art.id);
              }}
              className="academic-card p-6 rounded-xl flex flex-col justify-between cursor-pointer border border-slate-100 bg-white"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  {getArticleTypeBadge(art.type)}
                  {getStatusBadge(art.status)}
                </div>

                <div>
                  <span className="text-xs font-mono tracking-wider uppercase text-academic-gold font-semibold block mb-1">
                    {art.category}
                  </span>
                  <h3 className="font-serif text-xl font-bold text-academic-navy leading-tight hover:text-academic-gold transition-colors">
                    {art.title}
                  </h3>
                </div>

                <div className="flex items-center gap-2 text-slate-400 text-xs">
                  <Users className="w-3.5 h-3.5 text-slate-400" />
                  <span className="font-medium text-slate-600">{art.authors.join(", ")}</span>
                  <span>•</span>
                  <span>{new Date(art.createdAt).toLocaleDateString("es-ES", { year: 'numeric', month: 'long' })}</span>
                </div>

                <p className="text-slate-500 text-sm line-clamp-3 leading-relaxed">
                  {art.abstract}
                </p>

                {/* Backing details shown instantly on card for transparent rigor */}
                <div className="bg-slate-50 p-3 rounded-lg text-xs space-y-1 border border-slate-100">
                  <p className="text-slate-700">
                    <strong className="text-academic-navy font-semibold">Respaldo Epistemológico:</strong> {art.epistemology}
                  </p>
                  <p className="text-slate-700">
                    <strong className="text-academic-navy font-semibold">Metodología:</strong> {art.methodology}
                  </p>
                </div>
              </div>

              {/* Card Footer with Citation Metrics */}
              <div className="flex justify-between items-center mt-5 pt-4 border-t border-slate-100 text-xs font-mono text-slate-400">
                <div className="flex gap-4">
                  <span>Vistas: <strong className="text-slate-700 font-semibold">{art.views}</strong></span>
                  <span>Citado por: <strong className="text-academic-navy font-bold">{art.citedByCount}</strong></span>
                  <span>Altmetric: <strong className="text-emerald-600 font-bold">{art.altmetricScore}</strong></span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={(e) => handleDownload(e, art.id)}
                    className="flex items-center gap-1 hover:text-academic-gold bg-slate-100 hover:bg-slate-200 px-2 py-1 rounded text-slate-600 font-sans transition-all"
                    title="Descargar documento completo"
                  >
                    <Download className="w-3.5 h-3.5" /> PDF
                  </button>
                  {art.status === "under_review" && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onNavigateToReviews(art.id);
                      }}
                      className="flex items-center gap-1 bg-amber-50 text-amber-700 hover:bg-amber-100 px-2.5 py-1 rounded font-sans transition-all"
                    >
                      Evaluar
                    </button>
                  )}
                  {art.status === "draft" && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onNavigateToCollab(art.id);
                      }}
                      className="flex items-center gap-1 bg-blue-50 text-blue-700 hover:bg-blue-100 px-2.5 py-1 rounded font-sans transition-all"
                    >
                      Editar en Grupo
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Reader Modal (Visualizes complete paper with full structure) */}
      <AnimatePresence>
        {readingArticle && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden shadow-2xl border border-slate-100 flex flex-col"
            >
              <div className="p-6 border-b border-slate-100 flex justify-between items-start bg-slate-50">
                <div>
                  <div className="flex gap-2 mb-2">
                    {getArticleTypeBadge(readingArticle.type)}
                    {getStatusBadge(readingArticle.status)}
                  </div>
                  <h2 className="font-serif text-2xl font-bold text-academic-navy leading-tight">
                    {readingArticle.title}
                  </h2>
                  <p className="text-xs text-slate-500 font-mono mt-1">
                    Macro Categoría: {readingArticle.category} | Autores: {readingArticle.authors.join(", ")}
                  </p>
                </div>
                <button
                  onClick={() => setReadingArticle(null)}
                  className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-3 py-1 rounded-lg text-sm transition-all shrink-0"
                >
                  Cerrar
                </button>
              </div>

              <div className="p-8 overflow-y-auto flex-1 space-y-6">
                {/* Epistemological & Methodological summary sheet */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-xs font-mono uppercase tracking-wider text-academic-gold font-bold">Consistencia Epistemológica</h4>
                    <p className="text-sm text-slate-700 mt-1">{readingArticle.epistemology}</p>
                  </div>
                  <div>
                    <h4 className="text-xs font-mono uppercase tracking-wider text-academic-gold font-bold">Rigor y Diseño Metodológico</h4>
                    <p className="text-sm text-slate-700 mt-1">{readingArticle.methodology}</p>
                  </div>
                </div>

                <div>
                  <h3 className="font-serif text-lg font-bold text-academic-navy border-b pb-1 mb-2">Resumen Académico (Abstract)</h3>
                  <p className="text-slate-600 text-sm italic leading-relaxed text-justify">{readingArticle.abstract}</p>
                </div>

                <div>
                  <h3 className="font-serif text-lg font-bold text-academic-navy border-b pb-1 mb-3">Manuscrito de Investigación</h3>
                  <div className="scientific-content text-slate-800 text-sm space-y-4 font-sans max-w-none whitespace-pre-wrap">
                    {readingArticle.content}
                  </div>
                </div>

                {/* Citations references */}
                <div className="border-t border-slate-100 pt-6">
                  <h3 className="font-serif text-lg font-bold text-academic-navy mb-2">Citaciones y Referencias en la Red</h3>
                  {readingArticle.citations && readingArticle.citations.length > 0 ? (
                    <ul className="space-y-2">
                      {readingArticle.citations.map((citeId) => {
                        const cited = articles.find(a => a.id === citeId);
                        return (
                          <li key={citeId} className="text-xs flex items-start gap-2 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                            <BookOpen className="w-4 h-4 text-academic-gold mt-0.5 shrink-0" />
                            <div>
                              <p className="font-semibold text-slate-800">
                                {cited ? cited.title : `Artículo con ID [${citeId}]`}
                              </p>
                              <p className="text-slate-500 font-mono">
                                {cited ? cited.authors.join(", ") : "Investigador Independiente"} • Citado en esta obra
                              </p>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <p className="text-slate-400 text-xs font-mono">Esta investigación no registra citaciones hacia otros artículos del repositorio.</p>
                  )}
                </div>
              </div>

              {/* Reader Action bar */}
              <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-between items-center text-xs font-mono text-slate-500">
                <div className="flex gap-4">
                  <span>Vistas: <strong className="text-slate-800">{readingArticle.views}</strong></span>
                  <span>Descargas: <strong className="text-slate-800">{readingArticle.downloads}</strong></span>
                  <span>Impacto: <strong className="text-emerald-600 font-bold">{readingArticle.altmetricScore}</strong></span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={(e) => handleDownload(e, readingArticle.id)}
                    className="bg-academic-navy hover:bg-academic-navy-light text-white font-sans font-semibold px-4 py-2 rounded-lg flex items-center gap-1.5 transition-all"
                  >
                    <Download className="w-3.5 h-3.5" /> Descargar PDF
                  </button>
                  {readingArticle.status === "under_review" && (
                    <button
                      onClick={() => {
                        const id = readingArticle.id;
                        setReadingArticle(null);
                        onNavigateToReviews(id);
                      }}
                      className="bg-academic-gold hover:bg-academic-gold-hover text-white font-sans font-semibold px-4 py-2 rounded-lg transition-all"
                    >
                      Evaluar Artículo
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Upload Manuscrito Modal */}
      <AnimatePresence>
        {showSubmitModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden shadow-2xl border border-slate-100 flex flex-col"
            >
              <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                <div>
                  <h2 className="font-serif text-xl font-bold text-academic-navy">Enviar Manuscrito para Revisión por Pares</h2>
                  <p className="text-xs text-slate-500 mt-1">El artículo ingresará directamente a evaluación ciega en nuestra red multidisciplinaria.</p>
                </div>
                <button
                  onClick={() => setShowSubmitModal(false)}
                  className="text-slate-400 hover:text-slate-600 font-medium text-sm transition-all"
                >
                  Cancelar
                </button>
              </div>

              <form onSubmit={handleSubmitArticle} className="p-6 overflow-y-auto flex-1 space-y-4">
                {submitError && (
                  <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg font-medium">
                    {submitError}
                  </div>
                )}
                {submitSuccess && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-lg font-medium">
                    ¡Manuscrito guardado con éxito! Se está indexando en el repositorio...
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-mono text-slate-500 uppercase font-bold">Título de la Investigación *</label>
                    <input
                      type="text"
                      required
                      placeholder="Ej. Paradigmas Emergentes de..."
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-academic-gold"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-mono text-slate-500 uppercase font-bold">Co-Autores (separados por comas)</label>
                    <input
                      type="text"
                      placeholder="Ej. Dr. Mario Ortiz, Dra. Clara Gómez"
                      value={newAuthors}
                      onChange={(e) => setNewAuthors(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-academic-gold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-mono text-slate-500 uppercase font-bold">Macro Categoría Temática *</label>
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-academic-gold"
                    >
                      {MACRO_CATEGORIES.map((cat, idx) => (
                        <option key={idx} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-mono text-slate-500 uppercase font-bold">Tipo de Sustento Académico *</label>
                    <select
                      value={newType}
                      onChange={(e) => setNewType(e.target.value as ArticleType)}
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-academic-gold"
                    >
                      <option value="theoretical_methodological">Sustento Teórico-Metodológico</option>
                      <option value="opinion_data">Artículo de Opinión basado en Datos</option>
                      <option value="social_study">Estudio Social con Respaldo Epistemológico</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-mono text-slate-500 uppercase font-bold">Sustento Epistemológico *</label>
                    <textarea
                      required
                      rows={2}
                      placeholder="Especifique marcos o postulados filosóficos/sociológicos aplicados (Ej. Foucault, Bhaskar, Morin)"
                      value={newEpistemology}
                      onChange={(e) => setNewEpistemology(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-academic-gold resize-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-mono text-slate-500 uppercase font-bold">Diseño y Rigor Metodológico *</label>
                    <textarea
                      required
                      rows={2}
                      placeholder="Especifique el método (Ej. Etnografía con codificación analítica inductiva, muestreo sistemático cuantitativo)"
                      value={newMethodology}
                      onChange={(e) => setNewMethodology(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-academic-gold resize-none"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-mono text-slate-500 uppercase font-bold">Resumen / Abstract de la Obra *</label>
                  <textarea
                    required
                    rows={3}
                    placeholder="Escriba un resumen analítico con un máximo de 250 palabras..."
                    value={newAbstract}
                    onChange={(e) => setNewAbstract(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-academic-gold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-mono text-slate-500 uppercase font-bold">Manuscrito Completo (Soporta Markdown)</label>
                  <textarea
                    rows={6}
                    placeholder="# Título del Estudio&#10;&#10;## 1. Introducción y Problema&#10;Escriba aquí el contenido científico..."
                    value={newContent}
                    onChange={(e) => setNewContent(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-academic-gold font-mono"
                  />
                </div>

                {/* Citation Map creation */}
                <div className="space-y-2">
                  <label className="text-xs font-mono text-slate-500 uppercase font-bold block">
                    Vincular Citaciones Académicas (Construye el mapa de impacto de la plataforma)
                  </label>
                  <p className="text-slate-400 text-[11px] mb-2">Seleccione qué otros artículos existentes en nuestro repositorio cita esta investigación:</p>
                  <div className="max-h-24 overflow-y-auto border border-slate-200 rounded-lg p-2 space-y-1 bg-slate-50">
                    {articles.map((art) => (
                      <label key={art.id} className="flex items-center gap-2 text-xs text-slate-600 hover:text-slate-800 cursor-pointer p-1 rounded hover:bg-white transition-all">
                        <input
                          type="checkbox"
                          checked={newCitations.includes(art.id)}
                          onChange={() => handleToggleCitationSelection(art.id)}
                          className="rounded text-academic-navy focus:ring-academic-gold focus:ring-0"
                        />
                        <span className="truncate">{art.title} ({art.authors[0]})</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setShowSubmitModal(false)}
                    className="px-4 py-2 border border-slate-200 text-slate-600 rounded-lg text-sm hover:bg-slate-50 transition-all"
                  >
                    Volver
                  </button>
                  <button
                    type="submit"
                    className="bg-academic-navy hover:bg-academic-navy-light text-white text-sm font-semibold px-6 py-2 rounded-lg transition-all"
                  >
                    Enviar Manuscrito
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
