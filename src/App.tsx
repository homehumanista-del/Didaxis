import React, { useState } from "react";
import { BookOpen, FileText, Users, MessageSquare, Calendar, TrendingUp, ShieldCheck, Edit3, User, Award, CheckCircle, Heart } from "lucide-react";
import ArticlesExplorer from "./components/ArticlesExplorer";
import PeerReviewCenter from "./components/PeerReviewCenter";
import RealTimeCollab from "./components/RealTimeCollab";
import CategoryForums from "./components/CategoryForums";
import AcademicEvents from "./components/AcademicEvents";
import ImpactMetrics from "./components/ImpactMetrics";
import CommunityCenter from "./components/CommunityCenter";
import { motion, AnimatePresence } from "motion/react";

type ActiveTab = "explorer" | "collab" | "peerReview" | "forums" | "events" | "metrics" | "community";

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("explorer");
  const [selectedReviewArticleId, setSelectedReviewArticleId] = useState<string | null>(null);
  
  // Profile State (Pre-filled with verified user email from metadata!)
  const [researcherName, setResearcherName] = useState("Investigador Independiente");
  const [researcherEmail] = useState("dihuman.org@gmail.com");
  const [researcherInstitution, setResearcherInstitution] = useState("Asociación de Investigadores Libres");
  const [showProfileModal, setShowProfileModal] = useState(false);

  const handleSelectArticleReview = (id: string) => {
    setSelectedReviewArticleId(id);
    setActiveTab("peerReview");
  };

  const handleSelectArticleCollab = (id: string) => {
    setActiveTab("collab");
  };

  const getActiveView = () => {
    switch (activeTab) {
      case "explorer":
        return (
          <ArticlesExplorer
            userName={researcherName}
            onSelectArticle={(id) => {}}
            onNavigateToReviews={handleSelectArticleReview}
            onNavigateToCollab={handleSelectArticleCollab}
          />
        );
      case "peerReview":
        return (
          <PeerReviewCenter
            selectedArticleId={selectedReviewArticleId}
            onSelectArticle={setSelectedReviewArticleId}
            userName={researcherName}
          />
        );
      case "collab":
        return <RealTimeCollab userName={researcherName} />;
      case "forums":
        return <CategoryForums userName={researcherName} />;
      case "events":
        return <AcademicEvents userName={researcherName} />;
      case "metrics":
        return <ImpactMetrics />;
      case "community":
        return <CommunityCenter userName={researcherName} userEmail={researcherEmail} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#fcfbfa] flex flex-col antialiased">
      {/* Top Professional Header Bar */}
      <header className="bg-white border-b border-slate-200/80 sticky top-0 z-40 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex justify-between items-center">
          {/* Branding */}
          <div className="flex items-center gap-2.5">
            <div className="bg-academic-navy text-white p-2 rounded-lg border border-academic-gold/20 shadow-xs">
              <Award className="w-5 h-5 text-academic-gold" />
            </div>
            <div className="text-left">
              <h1 className="font-serif text-lg font-bold text-academic-navy tracking-tight leading-none">DIDAXIS.ORG</h1>
              <p className="text-[10px] text-slate-400 font-mono mt-0.5 tracking-wider uppercase font-semibold">Plataforma de Investigación Científica</p>
            </div>
          </div>

          {/* Navigation Links (Desktop) */}
          <nav className="hidden md:flex items-center gap-1 text-xs font-semibold text-slate-600">
            <button
              onClick={() => setActiveTab("explorer")}
              className={`px-3 py-2 rounded-lg flex items-center gap-1.5 transition-all ${
                activeTab === "explorer" ? "bg-slate-100 text-academic-navy font-bold" : "hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <BookOpen className="w-4 h-4 text-academic-gold" /> Repositorio
            </button>
            <button
              onClick={() => setActiveTab("collab")}
              className={`px-3 py-2 rounded-lg flex items-center gap-1.5 transition-all ${
                activeTab === "collab" ? "bg-slate-100 text-academic-navy font-bold" : "hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <Edit3 className="w-4 h-4 text-academic-gold" /> Co-Autoría
            </button>
            <button
              onClick={() => {
                setSelectedReviewArticleId(null);
                setActiveTab("peerReview");
              }}
              className={`px-3 py-2 rounded-lg flex items-center gap-1.5 transition-all ${
                activeTab === "peerReview" ? "bg-slate-100 text-academic-navy font-bold" : "hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <ShieldCheck className="w-4 h-4 text-academic-gold" /> Revisión por Pares
            </button>
            <button
              onClick={() => setActiveTab("forums")}
              className={`px-3 py-2 rounded-lg flex items-center gap-1.5 transition-all ${
                activeTab === "forums" ? "bg-slate-100 text-academic-navy font-bold" : "hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <MessageSquare className="w-4 h-4 text-academic-gold" /> Foros de Debate
            </button>
            <button
              onClick={() => setActiveTab("events")}
              className={`px-3 py-2 rounded-lg flex items-center gap-1.5 transition-all ${
                activeTab === "events" ? "bg-slate-100 text-academic-navy font-bold" : "hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <Calendar className="w-4 h-4 text-academic-gold" /> Congresos
            </button>
            <button
              onClick={() => setActiveTab("metrics")}
              className={`px-3 py-2 rounded-lg flex items-center gap-1.5 transition-all ${
                activeTab === "metrics" ? "bg-slate-100 text-academic-navy font-bold" : "hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <TrendingUp className="w-4 h-4 text-academic-gold" /> Métricas
            </button>
            <button
              onClick={() => setActiveTab("community")}
              className={`px-3 py-2 rounded-lg flex items-center gap-1.5 transition-all ${
                activeTab === "community" ? "bg-slate-100 text-academic-navy font-bold" : "hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <Heart className="w-4 h-4 text-rose-500" /> Comunidad
            </button>
          </nav>

          {/* Verified Profile Badge */}
          <div
            onClick={() => setShowProfileModal(true)}
            className="flex items-center gap-2 bg-slate-50 hover:bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200/80 cursor-pointer transition-all shrink-0"
          >
            <div className="w-7 h-7 rounded-full bg-academic-navy text-white flex items-center justify-center font-bold text-xs">
              {researcherName.substring(0, 1)}
            </div>
            <div className="text-left hidden sm:block">
              <p className="text-xs font-bold text-slate-800 leading-none">{researcherName}</p>
              <p className="text-[9px] text-emerald-600 font-mono flex items-center gap-0.5 mt-0.5 font-bold">
                <CheckCircle className="w-2.5 h-2.5 shrink-0" /> {researcherEmail}
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation for Mobile Devices */}
      <div className="md:hidden bg-white border-b border-slate-200/60 overflow-x-auto py-2 px-4 flex gap-1 scrollbar-none">
        <button
          onClick={() => setActiveTab("explorer")}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap ${
            activeTab === "explorer" ? "bg-academic-navy text-white" : "text-slate-600 bg-slate-50"
          }`}
        >
          Repositorio
        </button>
        <button
          onClick={() => setActiveTab("collab")}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap ${
            activeTab === "collab" ? "bg-academic-navy text-white" : "text-slate-600 bg-slate-50"
          }`}
        >
          Co-Autoría
        </button>
        <button
          onClick={() => {
            setSelectedReviewArticleId(null);
            setActiveTab("peerReview");
          }}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap ${
            activeTab === "peerReview" ? "bg-academic-navy text-white" : "text-slate-600 bg-slate-50"
          }`}
        >
          Revisión
        </button>
        <button
          onClick={() => setActiveTab("forums")}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap ${
            activeTab === "forums" ? "bg-academic-navy text-white" : "text-slate-600 bg-slate-50"
          }`}
        >
          Foros
        </button>
        <button
          onClick={() => setActiveTab("events")}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap ${
            activeTab === "events" ? "bg-academic-navy text-white" : "text-slate-600 bg-slate-50"
          }`}
        >
          Congresos
        </button>
        <button
          onClick={() => setActiveTab("metrics")}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap ${
            activeTab === "metrics" ? "bg-academic-navy text-white" : "text-slate-600 bg-slate-50"
          }`}
        >
          Métricas
        </button>
        <button
          onClick={() => setActiveTab("community")}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap ${
            activeTab === "community" ? "bg-academic-navy text-white" : "text-slate-600 bg-slate-50"
          }`}
        >
          Comunidad
        </button>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {getActiveView()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 mt-12 py-6 text-center text-xs text-slate-400 font-mono">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-2">
          <p>© 2026 DIDAXIS.ORG. Plataforma de Divulgación y Cooperación Científica Multidisciplinaria.</p>
          <p className="text-[10px]">
            Fundada por <span className="text-slate-600 font-bold">Leonardo Ajenor Rojas Merchán</span>. Respaldando la investigación independiente, el debate ético y el libre flujo del conocimiento con rigor metodológico.
          </p>
        </div>
      </footer>

      {/* User Profile Customization Modal */}
      <AnimatePresence>
        {showProfileModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl border p-6 text-left space-y-4"
            >
              <div>
                <h3 className="font-serif text-lg font-bold text-academic-navy">Perfil de Investigador Verificado</h3>
                <p className="text-xs text-slate-400">Modifica tus credenciales para firmar artículos, revisiones y debates.</p>
              </div>

              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-slate-400 uppercase font-semibold">Correo Institucional (Fijo)</label>
                  <input
                    type="text"
                    disabled
                    value={researcherEmail}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-slate-100 text-slate-500 font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-slate-400 uppercase font-semibold">Nombre y Grado Académico *</label>
                  <input
                    type="text"
                    value={researcherName}
                    onChange={(e) => setResearcherName(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-academic-gold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-slate-400 uppercase font-semibold">Institución Científica / Filiación *</label>
                  <input
                    type="text"
                    value={researcherInstitution}
                    onChange={(e) => setResearcherInstitution(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-academic-gold"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  onClick={() => setShowProfileModal(false)}
                  className="bg-academic-navy hover:bg-academic-navy-light text-white text-xs font-semibold px-4 py-2 rounded-lg transition-all"
                >
                  Guardar Perfil
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
