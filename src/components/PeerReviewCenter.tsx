import React, { useState, useEffect } from "react";
import { fetchArticles, fetchArticleReviews, submitPeerReview } from "../lib/api";
import { Article, PeerReview } from "../types";
import { Award, Star, CheckCircle, MessageSquare, ShieldCheck, ChevronRight, BookOpen, UserCheck, RefreshCw } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface PeerReviewCenterProps {
  selectedArticleId: string | null;
  onSelectArticle: (id: string | null) => void;
  userName: string;
}

export default function PeerReviewCenter({ selectedArticleId, onSelectArticle, userName }: PeerReviewCenterProps) {
  const [reviewableArticles, setReviewableArticles] = useState<Article[]>([]);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [reviews, setReviews] = useState<PeerReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [submittingReview, setSubmittingReview] = useState(false);

  // Review Form State
  const [reviewerName, setReviewerName] = useState(userName);
  const [reviewerInstitution, setReviewerInstitution] = useState("");
  const [originalityScore, setOriginalityScore] = useState(4);
  const [rigorScore, setRigorScore] = useState(4);
  const [methodologyScore, setMethodologyScore] = useState(4);
  const [dataValidityScore, setDataValidityScore] = useState(4);
  const [comments, setComments] = useState("");
  const [recommendation, setRecommendation] = useState<'accept' | 'revisions' | 'reject'>('accept');
  
  const [reviewError, setReviewError] = useState("");
  const [reviewSuccess, setReviewSuccess] = useState(false);

  useEffect(() => {
    loadReviewableArticles();
  }, []);

  useEffect(() => {
    if (selectedArticleId) {
      loadArticleDetail(selectedArticleId);
    } else {
      setSelectedArticle(null);
      setReviews([]);
    }
  }, [selectedArticleId, reviewableArticles]);

  const loadReviewableArticles = async () => {
    setLoading(true);
    try {
      // Fetch articles under review
      const allArticles = await fetchArticles();
      // Keep only those that are under_review
      const underReview = allArticles.filter(a => a.status === "under_review" || a.status === "accepted");
      setReviewableArticles(underReview);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const loadArticleDetail = async (id: string) => {
    const art = reviewableArticles.find(a => a.id === id);
    if (art) {
      setSelectedArticle(art);
      try {
        const revData = await fetchArticleReviews(id);
        setReviews(revData);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handlePostReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewError("");
    setReviewSuccess(false);

    if (!reviewerName || !reviewerInstitution || !comments) {
      setReviewError("Por favor complete su nombre, filiación institucional y comentarios de revisión.");
      return;
    }

    if (comments.length < 50) {
      setReviewError("Para garantizar la rigurosidad científica, los comentarios del par experto deben tener al menos 50 caracteres.");
      return;
    }

    setSubmittingReview(true);
    try {
      const artId = selectedArticle!.id;
      await submitPeerReview(artId, {
        reviewerName,
        reviewerInstitution,
        originalityScore,
        rigorScore,
        methodologyScore,
        dataValidityScore,
        comments,
        recommendation
      });

      setReviewSuccess(true);
      setComments("");
      
      // Reload reviews and articles
      await loadReviewableArticles();
      await loadArticleDetail(artId);
      
      setTimeout(() => {
        setReviewSuccess(false);
      }, 3000);

    } catch (err: any) {
      setReviewError(err.message || "Error al registrar la revisión académica.");
    } finally {
      setSubmittingReview(false);
    }
  };

  const getScoreStars = (score: number) => {
    return (
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((s) => (
          <Star
            key={s}
            className={`w-3.5 h-3.5 ${s <= score ? "text-academic-gold fill-academic-gold" : "text-slate-200"}`}
          />
        ))}
      </div>
    );
  };

  const getRecLabel = (rec: string) => {
    switch (rec) {
      case "accept":
        return <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100 font-sans font-semibold text-[10px]">Aceptar Publicación</span>;
      case "revisions":
        return <span className="text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-100 font-sans font-semibold text-[10px]">Aceptar con Revisiones</span>;
      case "reject":
        return <span className="text-red-700 bg-red-50 px-2 py-0.5 rounded border border-red-100 font-sans font-semibold text-[10px]">Rechazar / Reestructurar</span>;
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left Column: List of under-review manuscripts */}
      <div className="lg:col-span-4 space-y-4">
        <div className="flex justify-between items-center border-b pb-3 border-slate-100">
          <div>
            <h2 className="font-serif text-lg font-bold text-academic-navy">Manuscritos en Proceso</h2>
            <p className="text-slate-400 text-xs">Evaluación y revisión por pares expertos</p>
          </div>
          <button 
            onClick={loadReviewableArticles}
            className="text-slate-400 hover:text-academic-gold p-1.5 rounded transition-all"
            title="Refrescar lista"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        {loading ? (
          <div className="text-center py-10">
            <div className="w-6 h-6 border-2 border-academic-gold border-t-academic-navy rounded-full animate-spin mx-auto mb-2"></div>
            <p className="text-slate-400 text-xs font-mono">Buscando manuscritos...</p>
          </div>
        ) : reviewableArticles.length === 0 ? (
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-center text-xs text-slate-400">
            No hay manuscritos activos en revisión actualmente.
          </div>
        ) : (
          <div className="space-y-3">
            {reviewableArticles.map((art) => (
              <div
                key={art.id}
                onClick={() => onSelectArticle(art.id)}
                className={`p-4 rounded-xl border transition-all cursor-pointer text-left ${
                  selectedArticleId === art.id
                    ? "bg-academic-navy text-white border-academic-navy shadow-md"
                    : "bg-white text-slate-800 border-slate-100 hover:border-slate-300"
                }`}
              >
                <span className={`text-[10px] font-mono block uppercase tracking-wider mb-1 ${selectedArticleId === art.id ? "text-academic-gold" : "text-slate-400"}`}>
                  {art.category}
                </span>
                <h4 className="font-serif font-bold text-sm line-clamp-2 leading-tight">
                  {art.title}
                </h4>
                <div className="flex items-center justify-between mt-3 text-[10px]">
                  <span className={selectedArticleId === art.id ? "text-slate-300" : "text-slate-500"}>
                    {art.authors[0]}
                  </span>
                  <span className={`px-2 py-0.5 rounded font-mono font-bold ${
                    art.status === "accepted" 
                      ? "bg-emerald-100 text-emerald-800" 
                      : "bg-amber-100 text-amber-800"
                  }`}>
                    {art.status === "accepted" ? "Aceptado" : "Borrador"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Right Column: Active Peer-review workspace */}
      <div className="lg:col-span-8">
        {selectedArticle ? (
          <div className="space-y-6">
            {/* Top article intro bar */}
            <div className="bg-white p-6 rounded-xl border border-slate-100 space-y-4 shadow-xs">
              <span className="text-xs font-mono uppercase tracking-wider text-academic-gold font-bold">{selectedArticle.category}</span>
              <h1 className="font-serif text-2xl font-bold text-academic-navy leading-tight">{selectedArticle.title}</h1>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-lg border border-slate-100 text-xs">
                <div>
                  <p className="text-slate-500 font-mono">ENFOQUE EPISTEMOLÓGICO</p>
                  <p className="text-slate-800 font-semibold mt-0.5">{selectedArticle.epistemology}</p>
                </div>
                <div>
                  <p className="text-slate-500 font-mono">DISEÑO METODOLÓGICO</p>
                  <p className="text-slate-800 font-semibold mt-0.5">{selectedArticle.methodology}</p>
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-xs text-slate-400 uppercase tracking-wider font-mono">Abstract Científico</h4>
                <p className="text-slate-600 text-xs italic mt-1 text-justify leading-relaxed">{selectedArticle.abstract}</p>
              </div>
            </div>

            {/* List of current Peer Reviews */}
            <div className="space-y-3">
              <h3 className="font-serif text-lg font-bold text-academic-navy flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-academic-gold" /> Evaluaciones y Dictámenes Emitidos ({reviews.length})
              </h3>

              {reviews.length === 0 ? (
                <div className="bg-white p-6 rounded-xl border border-dashed text-center text-xs text-slate-400">
                  Este manuscrito aún no ha recibido evaluaciones cuantitativas de pares. Sé el primero en auditar su rigor científico.
                </div>
              ) : (
                <div className="space-y-4">
                  {reviews.map((rev) => (
                    <div key={rev.id} className="bg-white p-5 rounded-xl border border-slate-100 space-y-3 relative overflow-hidden">
                      {/* Recommendation indicator */}
                      <div className="absolute right-4 top-4">
                        {getRecLabel(rev.recommendation)}
                      </div>

                      <div className="flex items-center gap-2">
                        <UserCheck className="w-4 h-4 text-academic-gold" />
                        <div>
                          <p className="text-xs font-bold text-slate-800">{rev.reviewerName}</p>
                          <p className="text-[10px] text-slate-400 font-mono">{rev.reviewerInstitution}</p>
                        </div>
                      </div>

                      {/* Score matrix */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50/50 p-3 rounded-lg border border-slate-100 text-[10px]">
                        <div>
                          <span className="text-slate-500 block font-mono">Originalidad:</span>
                          {getScoreStars(rev.originalityScore)}
                        </div>
                        <div>
                          <span className="text-slate-500 block font-mono">Rigor Teórico:</span>
                          {getScoreStars(rev.rigorScore)}
                        </div>
                        <div>
                          <span className="text-slate-500 block font-mono">Metodología:</span>
                          {getScoreStars(rev.methodologyScore)}
                        </div>
                        <div>
                          <span className="text-slate-500 block font-mono">Validez de Datos:</span>
                          {getScoreStars(rev.dataValidityScore)}
                        </div>
                      </div>

                      <p className="text-slate-600 text-xs text-justify leading-relaxed whitespace-pre-wrap italic">
                        "{rev.comments}"
                      </p>

                      <div className="text-[9px] text-slate-400 font-mono text-right border-t pt-2">
                        Emitido el {new Date(rev.createdAt).toLocaleString("es-ES")}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Submit peer review form */}
            <div className="bg-white p-6 rounded-xl border border-slate-100 space-y-4">
              <h3 className="font-serif text-lg font-bold text-academic-navy flex items-center gap-2 border-b pb-2">
                <Award className="w-5 h-5 text-academic-gold" /> Formulario de Evaluación Académica Estructurada
              </h3>

              <form onSubmit={handlePostReview} className="space-y-4 text-left">
                {reviewError && (
                  <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg font-medium">
                    {reviewError}
                  </div>
                )}
                {reviewSuccess && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-lg font-medium">
                    ¡Su evaluación por par ciego ha sido registrada exitosamente y se sumará a la métrica de impacto global!
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-mono text-slate-500 uppercase font-bold">Nombre del Revisor (Par Ciego) *</label>
                    <input
                      type="text"
                      required
                      value={reviewerName}
                      onChange={(e) => setReviewerName(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-academic-gold bg-slate-50"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-mono text-slate-500 uppercase font-bold">Filiación / Institución Científica *</label>
                    <input
                      type="text"
                      required
                      placeholder="Ej. Centro Superior de Estudios Sociales"
                      value={reviewerInstitution}
                      onChange={(e) => setReviewerInstitution(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-academic-gold"
                    />
                  </div>
                </div>

                {/* Score slider grid */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-mono text-slate-600 font-semibold flex justify-between">
                      <span>Originalidad de Propuesta:</span>
                      <strong className="text-academic-navy font-bold">{originalityScore}/5</strong>
                    </label>
                    <input
                      type="range" min="1" max="5" step="1"
                      value={originalityScore}
                      onChange={(e) => setOriginalityScore(Number(e.target.value))}
                      className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-academic-gold"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-mono text-slate-600 font-semibold flex justify-between">
                      <span>Rigor de Sustento Teórico:</span>
                      <strong className="text-academic-navy font-bold">{rigorScore}/5</strong>
                    </label>
                    <input
                      type="range" min="1" max="5" step="1"
                      value={rigorScore}
                      onChange={(e) => setRigorScore(Number(e.target.value))}
                      className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-academic-gold"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-mono text-slate-600 font-semibold flex justify-between">
                      <span>Validez del Diseño Metodológico:</span>
                      <strong className="text-academic-navy font-bold">{methodologyScore}/5</strong>
                    </label>
                    <input
                      type="range" min="1" max="5" step="1"
                      value={methodologyScore}
                      onChange={(e) => setMethodologyScore(Number(e.target.value))}
                      className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-academic-gold"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-mono text-slate-600 font-semibold flex justify-between">
                      <span>Verificabilidad / Validez de Datos:</span>
                      <strong className="text-academic-navy font-bold">{dataValidityScore}/5</strong>
                    </label>
                    <input
                      type="range" min="1" max="5" step="1"
                      value={dataValidityScore}
                      onChange={(e) => setDataValidityScore(Number(e.target.value))}
                      className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-academic-gold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-mono text-slate-500 uppercase font-bold">Recomendación Final *</label>
                    <select
                      value={recommendation}
                      onChange={(e) => setRecommendation(e.target.value as any)}
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-academic-gold bg-white"
                    >
                      <option value="accept">Aceptar para Publicación</option>
                      <option value="revisions">Aceptar con Revisiones Críticas</option>
                      <option value="reject">Rechazar / Reestructurar</option>
                    </select>
                  </div>
                  <div className="text-[11px] text-slate-400 flex items-center bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                    Las calificaciones se promedian públicamente para emitir el dictamen automático de visibilidad del artículo en el repositorio.
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-mono text-slate-500 uppercase font-bold">Fundamentación Cualitativa (Comentarios Críticos) *</label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Escriba los comentarios científicos sobre solidez epistémica, sesgos, correcciones de estilo y aportes..."
                    value={comments}
                    onChange={(e) => setComments(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-academic-gold"
                  />
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="bg-academic-navy hover:bg-academic-navy-light text-white text-xs font-semibold px-6 py-2.5 rounded-lg transition-all disabled:opacity-50"
                  >
                    {submittingReview ? "Enviando Dictamen..." : "Registrar Dictamen Crítico"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        ) : (
          <div className="bg-white p-12 rounded-2xl border border-slate-100 text-center shadow-xs">
            <BookOpen className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <h3 className="font-serif text-xl font-bold text-academic-navy">Consola de Evaluación por Pares</h3>
            <p className="text-slate-500 text-sm max-w-md mx-auto mt-2">
              Seleccione un manuscrito en proceso desde la barra lateral izquierda para auditar sus fuentes, examinar su marco de conocimiento y emitir un dictamen científico.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
