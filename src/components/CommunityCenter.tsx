import React, { useState, useEffect } from "react";
import { 
  Heart, Users, UserCheck, Shield, BookOpen, Globe, MessageSquare, 
  Sparkles, CheckCircle2, AlertCircle, Coins, CreditCard, HelpCircle, 
  Link, ArrowRight, Award, FileText, Code, Languages, Calendar, ShieldCheck,
  Building2, Handshake, Plus, Check, Send, Sparkle
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Donation, CommunityApplication, MACRO_CATEGORIES, Alliance } from "../types";
import { fetchDonations, submitDonation, fetchApplications, submitApplication, fetchAlliances, submitAlliance, proposeAllianceProject } from "../lib/api";

interface CommunityCenterProps {
  userName: string;
  userEmail: string;
}

export default function CommunityCenter({ userName, userEmail }: CommunityCenterProps) {
  // Tabs: 'donations' | 'apply' | 'alliances'
  const [activeSubTab, setActiveSubTab] = useState<"donations" | "apply" | "alliances">("alliances");

  // API State
  const [donations, setDonations] = useState<Donation[]>([]);
  const [applications, setApplications] = useState<CommunityApplication[]>([]);
  const [alliances, setAlliances] = useState<Alliance[]>([]);
  const [loadingDonations, setLoadingDonations] = useState(true);
  const [loadingApps, setLoadingApps] = useState(true);
  const [loadingAlliances, setLoadingAlliances] = useState(true);

  // Donation Form State
  const [donorName, setDonorName] = useState(userName);
  const [donorEmail, setDonorEmail] = useState(userEmail);
  const [donationAmount, setDonationAmount] = useState<number>(50);
  const [customAmount, setCustomAmount] = useState<string>("");
  const [donationMethod, setDonationMethod] = useState<string>("CreditCard");
  const [donationMessage, setDonationMessage] = useState<string>("");
  const [donationSubmitting, setDonationSubmitting] = useState(false);
  const [showDonationSuccessModal, setShowDonationSuccessModal] = useState(false);
  const [lastDonationResult, setLastDonationResult] = useState<Donation | null>(null);

  // Application Form State
  const [appRole, setAppRole] = useState<"reviewer" | "communicator" | "donor" | "volunteer">("reviewer");
  const [appName, setAppName] = useState(userName);
  const [appEmail, setAppEmail] = useState(userEmail);
  const [appAffiliation, setAppAffiliation] = useState("");
  const [appDegree, setAppDegree] = useState("");
  const [appInterest, setAppInterest] = useState<string>(MACRO_CATEGORIES[0]);
  const [appMotivation, setAppMotivation] = useState("");
  const [appOrcid, setAppOrcid] = useState("");
  const [appLinks, setAppLinks] = useState("");
  const [appSkills, setAppSkills] = useState<string[]>([]);
  const [appSubmitting, setAppSubmitting] = useState(false);
  const [appSuccess, setAppSuccess] = useState(false);
  const [appError, setAppError] = useState("");

  // Alliance Form State
  const [allianceOrgName, setAllianceOrgName] = useState("");
  const [allianceType, setAllianceType] = useState<"think_tank" | "public_institution" | "private_institution" | "independent_collective">("think_tank");
  const [allianceDescription, setAllianceDescription] = useState("");
  const [allianceContactName, setAllianceContactName] = useState(userName);
  const [allianceContactEmail, setAllianceContactEmail] = useState(userEmail);
  const [allianceWebsiteUrl, setAllianceWebsiteUrl] = useState("");
  const [allianceCollaborationFocus, setAllianceCollaborationFocus] = useState("");
  const [allianceSubmitting, setAllianceSubmitting] = useState(false);
  const [allianceSuccess, setAllianceSuccess] = useState(false);
  const [allianceError, setAllianceError] = useState("");

  // New Project Title (per alliance ID)
  const [newProjectTitles, setNewProjectTitles] = useState<Record<string, string>>({});
  const [projectSubmitting, setProjectSubmitting] = useState<Record<string, boolean>>({});

  // Load live data from Server database
  useEffect(() => {
    loadDonations();
    loadApplications();
    loadAlliances();
  }, []);

  const loadDonations = async () => {
    setLoadingDonations(true);
    try {
      const data = await fetchDonations();
      setDonations(data);
    } catch (err) {
      console.error("Error loading donations:", err);
    } finally {
      setLoadingDonations(false);
    }
  };

  const loadApplications = async () => {
    setLoadingApps(true);
    try {
      const data = await fetchApplications();
      setApplications(data);
    } catch (err) {
      console.error("Error loading applications:", err);
    } finally {
      setLoadingApps(false);
    }
  };

  const loadAlliances = async () => {
    setLoadingAlliances(true);
    try {
      const data = await fetchAlliances();
      setAlliances(data);
    } catch (err) {
      console.error("Error loading alliances:", err);
    } finally {
      setLoadingAlliances(false);
    }
  };

  // Get current active tier based on amount
  const getDonationTier = (amount: number) => {
    if (amount >= 500) return "Socio Fundador";
    if (amount >= 200) return "Mecenas Excelencia";
    if (amount >= 100) return "Mecenas Científico";
    if (amount >= 50) return "Patrocinador de Investigación";
    return "Donante de Apoyo";
  };

  // Get current impact description based on amount
  const getDonationImpact = (amount: number) => {
    if (amount >= 500) {
      return "Financia el alojamiento en la nube, dominios oficiales y copias de seguridad de la red por todo un semestre académico.";
    }
    if (amount >= 200) {
      return "Patrocina los recursos de co-autoría en tiempo real para 15 investigadores independientes durante 3 meses.";
    }
    if (amount >= 100) {
      return "Cubre el costo de almacenamiento y procesamiento de 10 artículos científicos y sus respectivas evaluaciones por pares de forma indefinida.";
    }
    if (amount >= 50) {
      return "Sustenta los costos de infraestructura y servidores para sincronizar las salas de debate e investigación por un mes completo.";
    }
    return "Financia el registro criptográfico y firma digital de constancias de revisión académica oficiales (DIDAXIS-CERT).";
  };

  const handleAmountSelect = (amount: number) => {
    setDonationAmount(amount);
    setCustomAmount("");
  };

  const handleCustomAmountChange = (val: string) => {
    setCustomAmount(val);
    const num = Number(val);
    if (!isNaN(num) && num > 0) {
      setDonationAmount(num);
    }
  };

  // Handle Donation submit
  const handleDonateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!donorName.trim() || !donorEmail.trim() || donationAmount <= 0) {
      alert("Por favor completa los campos de nombre, correo y un monto válido.");
      return;
    }

    setDonationSubmitting(true);

    try {
      const payload = {
        donorName: donorName.trim(),
        email: donorEmail.trim(),
        amount: donationAmount,
        currency: "USD",
        tier: getDonationTier(donationAmount),
        method: donationMethod === "CreditCard" ? "Tarjeta de Crédito" : donationMethod === "Crypto" ? "Criptomoneda" : "Transferencia Bancaria",
        message: donationMessage.trim() || undefined
      };

      const result = await submitDonation(payload);
      setLastDonationResult(result);
      setShowDonationSuccessModal(true);
      
      // Reset custom state but keep name/email
      setDonationMessage("");
      setCustomAmount("");
      setDonationAmount(50);
      
      // Reload lists
      await loadDonations();
    } catch (err) {
      console.error("Error submitting donation:", err);
      alert("Ocurrió un error al procesar la donación en el servidor.");
    } finally {
      setDonationSubmitting(false);
    }
  };

  // Handle Application submit
  const handleApplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAppError("");
    setAppSuccess(false);

    if (!appName.trim() || !appEmail.trim() || !appAffiliation.trim() || !appDegree.trim() || !appMotivation.trim()) {
      setAppError("Por favor, completa todos los campos obligatorios del formulario.");
      return;
    }

    setAppSubmitting(true);

    try {
      const payload = {
        name: appName.trim(),
        email: appEmail.trim(),
        affiliation: appAffiliation.trim(),
        degree: appDegree.trim(),
        role: appRole,
        interestArea: appInterest,
        motivation: appMotivation.trim(),
        orcid: appRole === "reviewer" ? appOrcid.trim() || undefined : undefined,
        links: appRole === "communicator" ? appLinks.trim() || undefined : undefined,
        skills: appRole === "volunteer" ? appSkills : []
      };

      await submitApplication(payload);
      setAppSuccess(true);
      
      // Clear specific form fields
      setAppMotivation("");
      setAppOrcid("");
      setAppLinks("");
      setAppSkills([]);
      
      // Reload community applications
      await loadApplications();
    } catch (err) {
      console.error("Error submitting application:", err);
      setAppError("Error al enviar la postulación. Por favor inténtalo de nuevo.");
    } finally {
      setAppSubmitting(false);
    }
  };

  const toggleSkill = (skill: string) => {
    if (appSkills.includes(skill)) {
      setAppSkills(appSkills.filter(s => s !== skill));
    } else {
      setAppSkills([...appSkills, skill]);
    }
  };

  // Handle Alliance submission
  const handleAllianceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAllianceError("");
    setAllianceSuccess(false);

    if (!allianceOrgName.trim() || !allianceDescription.trim() || !allianceContactName.trim() || !allianceContactEmail.trim() || !allianceCollaborationFocus.trim()) {
      setAllianceError("Por favor completa todos los campos obligatorios del formulario de alianza.");
      return;
    }

    setAllianceSubmitting(true);

    try {
      const payload = {
        organizationName: allianceOrgName.trim(),
        type: allianceType,
        description: allianceDescription.trim(),
        contactName: allianceContactName.trim(),
        contactEmail: allianceContactEmail.trim(),
        websiteUrl: allianceWebsiteUrl.trim() || undefined,
        collaborationFocus: allianceCollaborationFocus.trim()
      };

      await submitAlliance(payload);
      setAllianceSuccess(true);
      
      // Clear form inputs
      setAllianceOrgName("");
      setAllianceDescription("");
      setAllianceWebsiteUrl("");
      setAllianceCollaborationFocus("");

      // Reload alliances
      await loadAlliances();
    } catch (err) {
      console.error("Error submitting alliance:", err);
      setAllianceError("Ocurrió un error al proponer la alianza en el servidor.");
    } finally {
      setAllianceSubmitting(false);
    }
  };

  // Handle Proposing/Dynamizing a project inside an Alliance
  const handleProposeProject = async (allianceId: string, e: React.FormEvent) => {
    e.preventDefault();
    const projectTitle = newProjectTitles[allianceId];
    if (!projectTitle || !projectTitle.trim()) return;

    setProjectSubmitting(prev => ({ ...prev, [allianceId]: true }));

    try {
      await proposeAllianceProject(allianceId, projectTitle.trim());
      
      // Clear input
      setNewProjectTitles(prev => ({ ...prev, [allianceId]: "" }));
      
      // Reload alliances
      await loadAlliances();
    } catch (err) {
      console.error("Error proposing project:", err);
      alert("Error al agregar el proyecto colaborativo.");
    } finally {
      setProjectSubmitting(prev => ({ ...prev, [allianceId]: false }));
    }
  };

  return (
    <div className="space-y-8" id="community-center">
      {/* Intro Hero banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-32 h-32 bg-academic-gold/5 rounded-full -mr-8 -mt-8" />
        <div className="space-y-3 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-academic-gold/10 text-academic-navy text-[10px] font-mono uppercase tracking-wider font-bold">
            <Sparkles className="w-3.5 h-3.5 text-academic-gold animate-pulse" /> Comunidad DIDAXIS.ORG
          </div>
          <h2 className="font-serif text-2xl md:text-3xl font-bold text-academic-navy tracking-tight">
            Sustenta el Pensamiento Científico Libre
          </h2>
          <p className="text-slate-600 text-xs md:text-sm leading-relaxed">
            DIDAXIS.ORG es una plataforma académica de carácter altruista y no comercial fundada por 
            <span className="font-semibold text-academic-navy"> Leonardo Ajenor Rojas Merchán</span>. 
            Facilitamos la co-autoría académica descentralizada, foros científicos libres de sesgo comercial y 
            la revisión por pares de alta rigurosidad. Únete como miembro de nuestra comunidad científica o 
            contribuye financieramente para salvaguardar estos recursos libres para todo el mundo.
          </p>
        </div>
        <div className="flex shrink-0 w-full md:w-auto gap-2 bg-slate-100 p-1.5 rounded-xl border border-slate-200 overflow-x-auto">
          <button
            onClick={() => setActiveSubTab("alliances")}
            className={`flex-1 md:flex-initial flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${
              activeSubTab === "alliances" 
                ? "bg-white text-academic-navy shadow-xs border border-slate-200" 
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            <Handshake className="w-4 h-4 text-amber-500" /> Alianzas Estratégicas
          </button>
          <button
            onClick={() => setActiveSubTab("donations")}
            className={`flex-1 md:flex-initial flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${
              activeSubTab === "donations" 
                ? "bg-white text-academic-navy shadow-xs border border-slate-200" 
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            <Heart className="w-4 h-4 text-rose-500" /> Donar / Mecenazgo
          </button>
          <button
            onClick={() => setActiveSubTab("apply")}
            className={`flex-1 md:flex-initial flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${
              activeSubTab === "apply" 
                ? "bg-white text-academic-navy shadow-xs border border-slate-200" 
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            <Users className="w-4 h-4 text-indigo-500" /> Unirse a la Red
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main interactive forms column (takes 2 cols on desktop) */}
        <div className="lg:col-span-2 space-y-6">
          <AnimatePresence mode="wait">
            {activeSubTab === "alliances" ? (
              <motion.div
                key="alliances-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                {/* Alliance Form / Call to action */}
                <div className="bg-white rounded-2xl border border-slate-200/80 p-6 md:p-8 space-y-6 shadow-sm">
                  <div>
                    <h3 className="font-serif text-xl font-bold text-academic-navy flex items-center gap-2">
                      <Handshake className="w-5 h-5 text-academic-gold" /> Proponer Alianza o Convenio Científico
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">
                      Conecta tu Think Tank, Organismo Público, Empresa o Colectivo de investigación independiente con la infraestructura descentralizada de DIDAXIS.
                    </p>
                  </div>

                  {allianceSuccess ? (
                    <motion.div
                      initial={{ scale: 0.95, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="p-6 border border-emerald-100 bg-emerald-50/50 rounded-2xl text-center space-y-4"
                    >
                      <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                        <Check className="w-6 h-6" />
                      </div>
                      <div className="space-y-1">
                        <h4 className="font-serif text-base font-bold text-slate-800">¡Alianza Propuesta con Éxito!</h4>
                        <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                          La postulación de convenio para cooperar científicamente ha sido registrada. Nuestro comité académico, liderado por el fundador, evaluará los términos de co-autoría o difusión para dinamizar este lazo lo antes posible.
                        </p>
                      </div>
                      <div className="p-3 bg-white border rounded-xl max-w-xs mx-auto text-left space-y-1 font-mono text-[10px]">
                        <span className="text-slate-400 block uppercase font-bold text-[8px] tracking-widest">Código de Registro</span>
                        <p className="text-slate-800 font-bold">DIDAXIS-COOP-{Math.floor(Math.random() * 900000) + 100000}</p>
                        <p className="text-slate-500 font-medium">Estado: <span className="text-amber-600 font-bold">Evaluación de Convenio</span></p>
                      </div>
                      <button
                        onClick={() => setAllianceSuccess(false)}
                        className="text-xs font-semibold text-academic-navy hover:text-academic-navy-light underline pt-1"
                      >
                        Registrar otra Alianza
                      </button>
                    </motion.div>
                  ) : (
                    <form onSubmit={handleAllianceSubmit} className="space-y-4">
                      {allianceError && (
                        <div className="p-3 bg-rose-50 border border-rose-100 text-rose-600 text-xs rounded-lg flex items-center gap-2">
                          <AlertCircle className="w-4 h-4 shrink-0" />
                          <span>{allianceError}</span>
                        </div>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-[10px] font-mono text-slate-400 uppercase font-semibold block">
                            Nombre de la Entidad / Organización *
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="Ej. Centro de Pensamiento Crítico"
                            value={allianceOrgName}
                            onChange={(e) => setAllianceOrgName(e.target.value)}
                            className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-academic-gold"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-mono text-slate-400 uppercase font-semibold block">
                            Tipo de Institución *
                          </label>
                          <select
                            value={allianceType}
                            onChange={(e) => setAllianceType(e.target.value as any)}
                            className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-academic-gold bg-white"
                          >
                            <option value="think_tank">Centro de Pensamiento (Think Tank)</option>
                            <option value="public_institution">Institución Pública / Gubernamental</option>
                            <option value="private_institution">Institución Privada / Corporativa</option>
                            <option value="independent_collective">Colectivo Independiente / Comunitario</option>
                          </select>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-slate-400 uppercase font-semibold block">
                          Descripción de la Entidad y su Misión Científica *
                        </label>
                        <textarea
                          required
                          rows={2}
                          placeholder="Describe brevemente el objeto social, líneas de investigación o actividades principales de tu colectivo u organización..."
                          value={allianceDescription}
                          onChange={(e) => setAllianceDescription(e.target.value)}
                          className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-academic-gold"
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="space-y-1">
                          <label className="text-[10px] font-mono text-slate-400 uppercase font-semibold block">
                            Persona de Contacto *
                          </label>
                          <input
                            type="text"
                            required
                            value={allianceContactName}
                            onChange={(e) => setAllianceContactName(e.target.value)}
                            className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-academic-gold"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-mono text-slate-400 uppercase font-semibold block">
                            Correo de Contacto Oficial *
                          </label>
                          <input
                            type="email"
                            required
                            value={allianceContactEmail}
                            onChange={(e) => setAllianceContactEmail(e.target.value)}
                            className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-academic-gold"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-mono text-slate-400 uppercase font-semibold block">
                            Sitio Web de Referencia (Opcional)
                          </label>
                          <input
                            type="url"
                            placeholder="https://entidad.org"
                            value={allianceWebsiteUrl}
                            onChange={(e) => setAllianceWebsiteUrl(e.target.value)}
                            className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-academic-gold font-mono"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-slate-400 uppercase font-semibold block">
                          Enfoque de la Colaboración Deseada *
                        </label>
                        <textarea
                          required
                          rows={2}
                          placeholder="Ej. Deseamos dinamizar foros de debate conjunto, co-autoría de metodologías libres, traducción recíproca, o seminarios web..."
                          value={allianceCollaborationFocus}
                          onChange={(e) => setAllianceCollaborationFocus(e.target.value)}
                          className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-academic-gold"
                        />
                      </div>

                      <div className="flex justify-end pt-1">
                        <button
                          type="submit"
                          disabled={allianceSubmitting}
                          className="bg-academic-navy hover:bg-academic-navy-light text-white text-xs font-bold px-6 py-2.5 rounded-xl transition-all shadow-xs flex items-center gap-1.5 disabled:opacity-50"
                        >
                          <Handshake className="w-4 h-4 text-academic-gold" />
                          {allianceSubmitting ? "Registrando Alianza..." : "Proponer Convenio / Alianza"}
                        </button>
                      </div>
                    </form>
                  )}
                </div>

                {/* Alliances List Section */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center px-1">
                    <div>
                      <h4 className="font-serif text-lg font-bold text-academic-navy">Alianzas Registradas y Dinamizadas</h4>
                      <p className="text-[11px] text-slate-500">
                        Cooperación mutua activa. Propon nuevos proyectos en tiempo real para dinamizar cada lazo.
                      </p>
                    </div>
                    <span className="text-[10px] font-mono text-slate-400 bg-slate-100 px-2.5 py-1 rounded-lg border">
                      {alliances.length} Entidades
                    </span>
                  </div>

                  {loadingAlliances ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="h-44 bg-slate-100 rounded-2xl animate-pulse" />
                      <div className="h-44 bg-slate-100 rounded-2xl animate-pulse" />
                    </div>
                  ) : alliances.length === 0 ? (
                    <div className="text-center p-12 bg-slate-50 rounded-2xl border border-dashed text-slate-400 italic text-xs">
                      No hay convenios vigentes en la red académica.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {alliances.map((al) => (
                        <div 
                          key={al.id} 
                          className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between hover:border-academic-gold/40 transition-all gap-4"
                        >
                          <div className="space-y-2.5">
                            {/* Card header */}
                            <div className="flex justify-between items-start gap-2">
                              <div>
                                <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-md uppercase ${
                                  al.type === "think_tank" 
                                    ? "bg-amber-50 text-amber-700 border border-amber-100" 
                                    : al.type === "public_institution" 
                                    ? "bg-indigo-50 text-indigo-700 border border-indigo-100" 
                                    : al.type === "private_institution" 
                                    ? "bg-emerald-50 text-emerald-700 border border-emerald-100" 
                                    : "bg-slate-50 text-slate-700 border border-slate-100"
                                }`}>
                                  {al.type === "think_tank" ? "Think Tank" : al.type === "public_institution" ? "Inst. Pública" : al.type === "private_institution" ? "Inst. Privada" : "Colectivo"}
                                </span>
                                <h5 className="font-serif text-sm font-bold text-academic-navy mt-1 leading-tight">
                                  {al.organizationName}
                                </h5>
                              </div>
                              
                              <span className={`text-[8px] font-mono font-bold px-1.5 py-0.5 rounded-full uppercase shrink-0 ${
                                al.status === "active" 
                                  ? "bg-emerald-50 text-emerald-600 border border-emerald-100" 
                                  : "bg-amber-50 text-amber-600 border border-amber-100"
                              }`}>
                                {al.status === "active" ? "Activa" : "Pendiente"}
                              </span>
                            </div>

                            {/* Card description */}
                            <p className="text-[11px] text-slate-500 leading-relaxed">
                              {al.description}
                            </p>

                            <div className="text-[10px] text-slate-400 bg-[#faf9f8] p-2 rounded-lg border-l-2 border-academic-gold">
                              <span className="font-semibold text-slate-600 block text-[9px] uppercase font-mono">Enfoque de Convenio:</span>
                              "{al.collaborationFocus}"
                            </div>

                            {/* Proposed projects / Dynamizers */}
                            <div className="space-y-1.5 pt-1">
                              <span className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block font-bold flex items-center gap-1">
                                <Sparkle className="w-3 h-3 text-academic-gold animate-spin" /> Proyectos Colaborativos Dinamizados:
                              </span>
                              {al.proposedProjects && al.proposedProjects.length > 0 ? (
                                <ul className="space-y-1 pl-1">
                                  {al.proposedProjects.map((p, idx) => (
                                    <li key={idx} className="text-[10px] text-slate-700 flex items-start gap-1.5 font-medium">
                                      <span className="text-emerald-500 font-bold">✓</span>
                                      <span>{p}</span>
                                    </li>
                                  ))}
                                </ul>
                              ) : (
                                <p className="text-[10px] text-slate-400 italic pl-1">Ninguno propuesto aún. ¡Inicia una idea abajo!</p>
                              )}
                            </div>
                          </div>

                          {/* Inline Dynamizer Form */}
                          <div className="border-t border-slate-100 pt-3">
                            <form 
                              onSubmit={(e) => handleProposeProject(al.id, e)} 
                              className="flex gap-1.5 items-center"
                            >
                              <input 
                                type="text"
                                placeholder="Proponer idea para dinamizar..."
                                required
                                value={newProjectTitles[al.id] || ""}
                                onChange={(e) => setNewProjectTitles(prev => ({ ...prev, [al.id]: e.target.value }))}
                                className="flex-1 px-2 py-1 text-[11px] border border-slate-200 rounded-md focus:outline-none focus:border-academic-gold"
                              />
                              <button
                                type="submit"
                                disabled={projectSubmitting[al.id]}
                                className="bg-academic-navy hover:bg-amber-600 text-white text-[10px] font-bold px-2.5 py-1.5 rounded-md transition-all flex items-center gap-1 shrink-0 disabled:opacity-50"
                              >
                                <Send className="w-3 h-3 text-white" />
                                {projectSubmitting[al.id] ? "..." : "Dinamizar"}
                              </button>
                            </form>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            ) : activeSubTab === "donations" ? (
              <motion.div
                key="donations-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="bg-white rounded-2xl border border-slate-200/80 p-6 md:p-8 space-y-6 shadow-sm"
              >
                <div>
                  <h3 className="font-serif text-xl font-bold text-academic-navy flex items-center gap-2">
                    <Coins className="w-5 h-5 text-academic-gold" /> Pasarela de Mecenazgo Científico
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Cada centavo es destinado exclusivamente al mantenimiento técnico de DIDAXIS.ORG, garantizando el libre acceso a la ciencia.
                  </p>
                </div>

                <form onSubmit={handleDonateSubmit} className="space-y-6">
                  {/* Donation Tiers / Quick Selector */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-mono text-slate-400 uppercase font-semibold tracking-wider block">
                      Selecciona un Monto de Patrocinio (USD)
                    </label>
                    <div className="grid grid-cols-3 md:grid-cols-5 gap-2.5">
                      {[10, 25, 50, 100, 500].map((amount) => (
                        <button
                          key={amount}
                          type="button"
                          onClick={() => handleAmountSelect(amount)}
                          className={`py-3 px-1 rounded-xl text-xs font-bold border transition-all text-center flex flex-col items-center justify-center ${
                            donationAmount === amount && !customAmount
                              ? "bg-academic-navy text-white border-academic-navy scale-[1.02]"
                              : "bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200"
                          }`}
                        >
                          <span className="text-sm font-mono">${amount}</span>
                          <span className="text-[9px] opacity-75 mt-0.5">
                            {amount === 10 ? "Soporte" : amount === 25 ? "Difusión" : amount === 50 ? "Servidor" : amount === 100 ? "Mecenas" : "Fundador"}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Custom amount */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-slate-400 uppercase font-semibold block">
                        Otro Monto Personalizado (USD)
                      </label>
                      <div className="relative">
                        <span className="absolute left-3.5 top-2 text-slate-400 font-mono text-xs font-bold">$</span>
                        <input
                          type="number"
                          placeholder="Monto personalizado"
                          min="1"
                          value={customAmount}
                          onChange={(e) => handleCustomAmountChange(e.target.value)}
                          className="w-full pl-7 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-academic-gold font-mono"
                        />
                      </div>
                    </div>

                    {/* Payment method */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-slate-400 uppercase font-semibold block">
                        Método de Transferencia / Pago
                      </label>
                      <select
                        value={donationMethod}
                        onChange={(e) => setDonationMethod(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-academic-gold bg-white"
                      >
                        <option value="CreditCard">Tarjeta de Crédito (Simulada)</option>
                        <option value="Crypto">Criptomoneda (BTC / ETH / USDC)</option>
                        <option value="Bank">Transferencia Bancaria Internacional</option>
                      </select>
                    </div>
                  </div>

                  {/* Dynamic Impact Box */}
                  <div className="bg-[#fcfbfa] border border-slate-200/60 p-4 rounded-xl flex items-start gap-3">
                    <div className="p-1.5 bg-academic-gold/10 text-academic-gold rounded-lg">
                      <Award className="w-4 h-4" />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-academic-gold font-bold">
                        Impacto estimado de tu aporte ({getDonationTier(donationAmount)}):
                      </span>
                      <p className="text-xs text-slate-600 leading-relaxed italic">
                        "{getDonationImpact(donationAmount)}"
                      </p>
                    </div>
                  </div>

                  {/* Donor Info */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-slate-400 uppercase font-semibold block">
                        Nombre completo de Mecenas / Institución
                      </label>
                      <input
                        type="text"
                        required
                        value={donorName}
                        onChange={(e) => setDonorName(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-academic-gold"
                        placeholder="Nombre para el certificado/créditos"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-slate-400 uppercase font-semibold block">
                        Correo de Contacto *
                      </label>
                      <input
                        type="email"
                        required
                        value={donorEmail}
                        onChange={(e) => setDonorEmail(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-academic-gold"
                        placeholder="tucorreo@ejemplo.com"
                      />
                    </div>
                  </div>

                  {/* Message */}
                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <label className="text-[10px] font-mono text-slate-400 uppercase font-semibold">
                        Mensaje de dedicatoria / Justificación Científica (Opcional)
                      </label>
                      <span className="text-[10px] text-slate-400">{donationMessage.length}/150</span>
                    </div>
                    <textarea
                      maxLength={150}
                      rows={3}
                      value={donationMessage}
                      onChange={(e) => setDonationMessage(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-academic-gold resize-none"
                      placeholder="Ej. 'Por una ciencia democrática libre de suscripciones editoriales corporativas...'"
                    />
                  </div>

                  {/* Submission and simulated action button */}
                  <div className="flex justify-between items-center pt-2">
                    <div className="text-left">
                      <p className="text-[10px] text-slate-400 font-mono uppercase font-semibold">Total a transferir</p>
                      <p className="text-lg font-mono font-extrabold text-academic-navy">${donationAmount} USD</p>
                    </div>
                    <button
                      type="submit"
                      disabled={donationSubmitting}
                      className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold px-6 py-3 rounded-xl transition-all flex items-center gap-2 shadow-xs disabled:opacity-50"
                    >
                      <Heart className="w-4 h-4 fill-white" />
                      {donationSubmitting ? "Procesando..." : "Proceder con la Donación"}
                    </button>
                  </div>
                </form>
              </motion.div>
            ) : (
              <motion.div
                key="apply-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="bg-white rounded-2xl border border-slate-200/80 p-6 md:p-8 space-y-6 shadow-sm"
              >
                <div>
                  <h3 className="font-serif text-xl font-bold text-academic-navy flex items-center gap-2">
                    <UserCheck className="w-5 h-5 text-academic-gold" /> Convocatoria de Membresía e Integración
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Presenta tu solicitud formal para integrarte a DIDAXIS como par evaluador calificado, divulgador o colaborador general.
                  </p>
                </div>

                {appSuccess ? (
                  <motion.div
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="p-8 border border-emerald-100 bg-emerald-50/50 rounded-2xl text-center space-y-4"
                  >
                    <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="font-serif text-lg font-bold text-slate-800">¡Postulación Enviada con Rigor!</h4>
                      <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                        Tu solicitud para ser parte de DIDAXIS.ORG en calidad de{" "}
                        <span className="font-bold text-academic-navy">
                          {appRole === "reviewer" ? "Par Académico" : appRole === "communicator" ? "Divulgador" : appRole === "donor" ? "Donante Recurrente" : "Voluntario Colaborador"}
                        </span>{" "}
                        ha sido registrada y guardada de forma segura en la base de datos de nuestra comunidad científica.
                      </p>
                    </div>
                    <div className="p-4 bg-white border rounded-xl max-w-xs mx-auto text-left space-y-1.5 font-mono text-[10px]">
                      <span className="text-slate-400 block uppercase font-bold text-[8px] tracking-widest">Código de Trámite Académico</span>
                      <p className="text-slate-800 font-bold">DIDAXIS-APP-{Math.floor(Math.random() * 900000) + 100000}</p>
                      <p className="text-slate-500 font-medium">Estado: <span className="text-amber-600 font-bold">Bajo Revisión del Comité</span></p>
                      <p className="text-slate-500 font-medium">Fecha: {new Date().toLocaleDateString()}</p>
                    </div>
                    <button
                      onClick={() => setAppSuccess(false)}
                      className="text-xs font-semibold text-academic-navy hover:text-academic-navy-light underline pt-2"
                    >
                      Enviar otra postulación
                    </button>
                  </motion.div>
                ) : (
                  <form onSubmit={handleApplySubmit} className="space-y-5">
                    {appError && (
                      <div className="p-3 bg-rose-50 border border-rose-100 text-rose-600 text-xs rounded-lg flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{appError}</span>
                      </div>
                    )}

                    {/* Role selector */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-mono text-slate-400 uppercase font-semibold">
                        Selecciona el rol al que deseas postular *
                      </label>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                        {[
                          { id: "reviewer", label: "Par Evaluador", icon: ShieldCheck, desc: "Revisar artículos" },
                          { id: "communicator", label: "Divulgador", icon: Globe, desc: "Traducir ciencia" },
                          { id: "donor", label: "Donante", icon: Heart, desc: "Aportar fondos" },
                          { id: "volunteer", label: "Voluntario", icon: Users, desc: "Soporte y traducción" }
                        ].map((role) => {
                          const IconComp = role.icon;
                          return (
                            <button
                              key={role.id}
                              type="button"
                              onClick={() => setAppRole(role.id as any)}
                              className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between h-24 ${
                                appRole === role.id
                                  ? "border-academic-navy bg-slate-50 shadow-xs"
                                  : "border-slate-200 bg-white hover:bg-slate-50/50"
                              }`}
                            >
                              <IconComp className={`w-4 h-4 ${appRole === role.id ? "text-academic-gold" : "text-slate-400"}`} />
                              <div>
                                <span className="text-xs font-bold text-slate-800 block leading-tight">{role.label}</span>
                                <span className="text-[9px] text-slate-400 block mt-0.5 leading-none">{role.desc}</span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Basic personal info */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-slate-400 uppercase font-semibold block">
                          Nombre Completo *
                        </label>
                        <input
                          type="text"
                          required
                          value={appName}
                          onChange={(e) => setAppName(e.target.value)}
                          className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-academic-gold"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-slate-400 uppercase font-semibold block">
                          Correo Académico / Contacto *
                        </label>
                        <input
                          type="email"
                          required
                          value={appEmail}
                          onChange={(e) => setAppEmail(e.target.value)}
                          className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-academic-gold"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-slate-400 uppercase font-semibold block">
                          Filiación Institucional / Organización *
                        </label>
                        <input
                          type="text"
                          required
                          value={appAffiliation}
                          onChange={(e) => setAppAffiliation(e.target.value)}
                          className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-academic-gold"
                          placeholder="Ej. Universidad del Norte / Independiente"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-slate-400 uppercase font-semibold block">
                          Grado Académico / Profesión *
                        </label>
                        <input
                          type="text"
                          required
                          value={appDegree}
                          onChange={(e) => setAppDegree(e.target.value)}
                          className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-academic-gold"
                          placeholder="Ej. Dr. en Epistemología, Estudiante, etc."
                        />
                      </div>
                    </div>

                    {/* Interest Area */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-slate-400 uppercase font-semibold block">
                        Área de Especialidad / Mayor Interés en la Plataforma *
                      </label>
                      <select
                        value={appInterest}
                        onChange={(e) => setAppInterest(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-academic-gold bg-white"
                      >
                        {MACRO_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Role-specific dynamic fields */}
                    <AnimatePresence mode="wait">
                      {appRole === "reviewer" && (
                        <motion.div
                          key="reviewer-fields"
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="space-y-1 overflow-hidden"
                        >
                          <label className="text-[10px] font-mono text-slate-400 uppercase font-semibold block">
                            Identificador ORCID o Enlace a ResearchGate (Recomendado para Pares)
                          </label>
                          <div className="relative">
                            <span className="absolute left-3 top-2 text-slate-400 text-[10px] font-mono">orcid.org/</span>
                            <input
                              type="text"
                              value={appOrcid}
                              onChange={(e) => setAppOrcid(e.target.value)}
                              className="w-full pl-20 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-academic-gold font-mono"
                              placeholder="0000-0002-1825-0097"
                            />
                          </div>
                        </motion.div>
                      )}

                      {appRole === "communicator" && (
                        <motion.div
                          key="communicator-fields"
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="space-y-1 overflow-hidden"
                        >
                          <label className="text-[10px] font-mono text-slate-400 uppercase font-semibold block">
                            Enlace a Blog, Portafolio o Perfil de Divulgación
                          </label>
                          <div className="relative">
                            <Link className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-400" />
                            <input
                              type="url"
                              value={appLinks}
                              onChange={(e) => setAppLinks(e.target.value)}
                              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-academic-gold font-mono"
                              placeholder="https://tuportal.org"
                            />
                          </div>
                        </motion.div>
                      )}

                      {appRole === "volunteer" && (
                        <motion.div
                          key="volunteer-fields"
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="space-y-1.5 overflow-hidden"
                        >
                          <label className="text-[10px] font-mono text-slate-400 uppercase font-semibold block">
                            Habilidades de Soporte en las que deseas contribuir (Multiselección)
                          </label>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                            {[
                              { id: "trans", label: "Traducción de papers y resúmenes", icon: Languages },
                              { id: "dev", label: "Desarrollo web y administración TI", icon: Code },
                              { id: "mod", label: "Moderación ética en foros de debate", icon: Shield },
                              { id: "event", label: "Organización de congresos y seminarios", icon: Calendar }
                            ].map((skill) => {
                              const SkillIcon = skill.icon;
                              const isSelected = appSkills.includes(skill.id);
                              return (
                                <button
                                  key={skill.id}
                                  type="button"
                                  onClick={() => toggleSkill(skill.id)}
                                  className={`p-2.5 rounded-lg border text-left flex items-center gap-2.5 transition-all text-xs ${
                                    isSelected 
                                      ? "border-academic-gold bg-amber-50/20 text-academic-navy font-semibold" 
                                      : "border-slate-200 bg-white hover:bg-slate-50 text-slate-600"
                                  }`}
                                >
                                  <SkillIcon className="w-4 h-4 text-academic-gold" />
                                  <span>{skill.label}</span>
                                </button>
                              );
                            })}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Motivation / Purpose */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-slate-400 uppercase font-semibold block">
                        Declaración de Motivación e Intereses *
                      </label>
                      <textarea
                        required
                        rows={3}
                        value={appMotivation}
                        onChange={(e) => setAppMotivation(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-academic-gold"
                        placeholder="Describe brevemente tu trayectoria, por qué te entusiasma DIDAXIS y qué aportaciones esperas realizar al flujo de saber científico."
                      />
                    </div>

                    {/* Form Submit */}
                    <div className="flex justify-end pt-2">
                      <button
                        type="submit"
                        disabled={appSubmitting}
                        className="bg-academic-navy hover:bg-academic-navy-light text-white text-xs font-bold px-6 py-2.5 rounded-xl transition-all shadow-xs flex items-center gap-1.5 disabled:opacity-50"
                      >
                        <UserCheck className="w-4 h-4" />
                        {appSubmitting ? "Enviando Solicitud..." : "Enviar Postulación Formal"}
                      </button>
                    </div>
                  </form>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Info & Side logs column (takes 1 col on desktop) */}
        <div className="space-y-6">
          {/* Founder Acknowledgement Block */}
          <div className="bg-gradient-to-br from-academic-navy to-slate-900 text-white rounded-2xl p-6 shadow-sm border border-academic-gold/20 relative overflow-hidden space-y-4">
            <div className="absolute right-0 bottom-0 w-24 h-24 bg-academic-gold/10 rounded-full -mr-6 -mb-6" />
            <div className="w-10 h-10 bg-academic-gold/20 text-academic-gold rounded-full flex items-center justify-center border border-academic-gold/40">
              <Award className="w-5 h-5 text-academic-gold" />
            </div>
            <div className="space-y-1.5">
              <span className="text-[8px] font-mono uppercase tracking-widest text-academic-gold block font-semibold">Créditos de Fundación</span>
              <h4 className="font-serif text-lg font-bold text-white">Ecosistema DIDAXIS</h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                Este ecosistema es impulsado y sostenido gracias a la visión metodológica y filantropía científica de su fundador, el profesor e investigador:
              </p>
              <p className="text-sm font-bold text-academic-gold font-serif pt-1">
                Leonardo Ajenor Rojas Merchán
              </p>
              <p className="text-[10px] text-slate-400 font-mono italic">
                "Por una ciencia abierta al servicio humano y no supeditada a oligopolios editoriales comerciales."
              </p>
            </div>
          </div>

          {/* Recent list column (Donations or applications log) */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-sm">
            {activeSubTab === "alliances" ? (
              <>
                <div className="flex justify-between items-center">
                  <h4 className="font-serif text-sm font-bold text-academic-navy flex items-center gap-1.5">
                    <Handshake className="w-4 h-4 text-amber-500" /> Alianzas de la Red
                  </h4>
                  <span className="text-[9px] bg-amber-50 text-amber-600 font-mono px-2 py-0.5 rounded-full font-bold">
                    {alliances.length} Entidades
                  </span>
                </div>

                {loadingAlliances ? (
                  <div className="space-y-3 py-4">
                    <div className="h-10 bg-slate-100 rounded-lg animate-pulse" />
                    <div className="h-10 bg-slate-100 rounded-lg animate-pulse" />
                  </div>
                ) : alliances.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-6 italic">Ninguna alianza registrada aún.</p>
                ) : (
                  <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
                    {alliances.map((al) => (
                      <div key={al.id} className="text-xs border-b border-slate-100 pb-3 last:border-0 last:pb-0 space-y-1">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="font-bold text-slate-800 block leading-tight">{al.organizationName}</span>
                            <span className="text-[9px] font-mono text-slate-400 mt-0.5 block leading-tight uppercase font-semibold">
                              {al.type === "think_tank" ? "Think Tank" : al.type === "public_institution" ? "Inst. Pública" : al.type === "private_institution" ? "Inst. Privada" : "Colectivo"}
                            </span>
                          </div>
                          <span className={`text-[8px] font-mono font-bold px-1.5 py-0.5 rounded-full uppercase shrink-0 ${
                            al.status === "active" 
                              ? "bg-emerald-50 text-emerald-600" 
                              : "bg-amber-50 text-amber-600"
                          }`}>
                            {al.status === "active" ? "Activa" : "Pendiente"}
                          </span>
                        </div>
                        {al.proposedProjects && al.proposedProjects.length > 0 && (
                          <div className="pt-1">
                            <span className="text-[8px] font-mono text-slate-400 uppercase tracking-wider block font-semibold">Último Proyecto Dinamizado:</span>
                            <p className="text-[10px] text-slate-600 italic">
                              "{al.proposedProjects[al.proposedProjects.length - 1]}"
                            </p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </>
            ) : activeSubTab === "donations" ? (
              <>
                <div className="flex justify-between items-center">
                  <h4 className="font-serif text-sm font-bold text-academic-navy flex items-center gap-1.5">
                    <Heart className="w-4 h-4 text-rose-500 fill-rose-500" /> Benefactores Recientes
                  </h4>
                  <span className="text-[9px] bg-rose-50 text-rose-600 font-mono px-2 py-0.5 rounded-full font-bold">
                    {donations.length} Mecenas
                  </span>
                </div>

                {loadingDonations ? (
                  <div className="space-y-3 py-4">
                    <div className="h-10 bg-slate-100 rounded-lg animate-pulse" />
                    <div className="h-10 bg-slate-100 rounded-lg animate-pulse" />
                  </div>
                ) : donations.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-6 italic">Ninguna donación registrada aún. Sé el primero.</p>
                ) : (
                  <div className="space-y-3.5 max-h-[350px] overflow-y-auto pr-1">
                    {donations.map((don) => (
                      <div key={don.id} className="text-xs border-b border-slate-100 pb-3 last:border-0 last:pb-0 space-y-1">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="font-bold text-slate-800 block leading-tight">{don.donorName}</span>
                            <span className="text-[9px] text-academic-gold font-mono block mt-0.5 font-semibold">
                              {don.tier}
                            </span>
                          </div>
                          <div className="text-right shrink-0">
                            <span className="font-mono font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-lg">
                              ${don.amount} {don.currency}
                            </span>
                            <span className="text-[8px] text-slate-400 block mt-1 font-mono">
                              {new Date(don.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                        {don.message && (
                          <p className="text-[11px] text-slate-500 bg-slate-50/50 p-2 rounded-lg italic border-l-2 border-slate-200 mt-1.5">
                            "{don.message}"
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="flex justify-between items-center">
                  <h4 className="font-serif text-sm font-bold text-academic-navy flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-academic-gold" /> Postulantes Registrados
                  </h4>
                  <span className="text-[9px] bg-amber-50 text-amber-600 font-mono px-2 py-0.5 rounded-full font-bold">
                    {applications.length} Solicitudes
                  </span>
                </div>

                {loadingApps ? (
                  <div className="space-y-3 py-4">
                    <div className="h-10 bg-slate-100 rounded-lg animate-pulse" />
                    <div className="h-10 bg-slate-100 rounded-lg animate-pulse" />
                  </div>
                ) : applications.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-6 italic">No hay postulaciones cargadas en la red.</p>
                ) : (
                  <div className="space-y-3.5 max-h-[350px] overflow-y-auto pr-1">
                    {applications.map((app) => (
                      <div key={app.id} className="text-xs border-b border-slate-100 pb-3 last:border-0 last:pb-0 space-y-1">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="font-bold text-slate-800 block leading-tight">{app.name}</span>
                            <span className="text-[9px] font-mono text-slate-400 mt-0.5 block leading-tight">
                              {app.degree} ({app.affiliation})
                            </span>
                          </div>
                          <span className={`text-[8px] font-mono font-bold px-1.5 py-0.5 rounded-full uppercase shrink-0 ${
                            app.role === "reviewer" 
                              ? "bg-indigo-50 text-indigo-600" 
                              : app.role === "communicator" 
                              ? "bg-teal-50 text-teal-600" 
                              : app.role === "donor" 
                              ? "bg-rose-50 text-rose-600" 
                              : "bg-slate-100 text-slate-600"
                          }`}>
                            {app.role === "reviewer" ? "Evaluador" : app.role === "communicator" ? "Divulgador" : app.role === "donor" ? "Donante" : "Voluntario"}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-500 font-mono tracking-tight line-clamp-2">
                          <span className="font-semibold text-slate-700">Motivación:</span> {app.motivation}
                        </p>
                        <div className="flex justify-between items-center text-[9px] text-slate-400 pt-1 font-mono">
                          <span>Estado: <span className="text-amber-500 font-bold">{app.status === "accepted" ? "Aceptado" : "Bajo Evaluación"}</span></span>
                          <span>{new Date(app.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Simulated Secure Payment gateway modal */}
      <AnimatePresence>
        {showDonationSuccessModal && lastDonationResult && (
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
              className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl border p-6 text-left space-y-5"
            >
              <div className="text-center space-y-2">
                <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                  <CreditCard className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[9px] font-mono uppercase tracking-widest text-emerald-600 font-bold">Comprobante de Transferencia Oficial</span>
                  <h3 className="font-serif text-lg font-bold text-academic-navy mt-0.5">¡Aporte Científico Procesado!</h3>
                </div>
              </div>

              <div className="border border-slate-100 rounded-xl p-4 bg-slate-50/50 space-y-2.5 text-xs font-mono">
                <div className="flex justify-between border-b border-slate-200/60 pb-2">
                  <span className="text-slate-400">Mecenas:</span>
                  <span className="font-bold text-slate-800">{lastDonationResult.donorName}</span>
                </div>
                <div className="flex justify-between border-b border-slate-200/60 pb-2">
                  <span className="text-slate-400">Correo Electrónico:</span>
                  <span className="font-bold text-slate-800">{lastDonationResult.email}</span>
                </div>
                <div className="flex justify-between border-b border-slate-200/60 pb-2">
                  <span className="text-slate-400">Monto Aportado:</span>
                  <span className="font-bold text-emerald-600">${lastDonationResult.amount} USD</span>
                </div>
                <div className="flex justify-between border-b border-slate-200/60 pb-2">
                  <span className="text-slate-400">Categoría del Patrón:</span>
                  <span className="font-bold text-academic-gold">{lastDonationResult.tier}</span>
                </div>
                <div className="flex justify-between border-b border-slate-200/60 pb-2">
                  <span className="text-slate-400">Pasarela Utilizada:</span>
                  <span className="font-bold text-slate-700">{lastDonationResult.method}</span>
                </div>
                <div className="flex justify-between pt-1">
                  <span className="text-slate-400">Código de Recibo:</span>
                  <span className="font-bold text-slate-800">{lastDonationResult.id.toUpperCase()}</span>
                </div>
              </div>

              <div className="text-[10px] text-slate-400 leading-relaxed text-center italic">
                "DIDAXIS.ORG agradece enormemente tu patrocinio desinteresado. El conocimiento académico libre es un pilar invaluable de la democracia humana."
              </div>

              <div className="flex justify-center">
                <button
                  onClick={() => setShowDonationSuccessModal(false)}
                  className="bg-academic-navy hover:bg-academic-navy-light text-white text-xs font-semibold px-5 py-2 rounded-lg transition-all"
                >
                  Concluir Transacción
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
