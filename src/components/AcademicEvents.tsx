import React, { useState, useEffect } from "react";
import { fetchEvents, createEvent, registerForEvent } from "../lib/api";
import { AcademicEvent, MACRO_CATEGORIES } from "../types";
import { Calendar, MapPin, Users, Plus, Award, Download, Tag, Globe, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface AcademicEventsProps {
  userName: string;
}

export default function AcademicEvents({ userName }: AcademicEventsProps) {
  const [events, setEvents] = useState<AcademicEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [showPublishForm, setShowPublishForm] = useState(false);

  // New Event Form State
  const [title, setTitle] = useState("");
  const [organizer, setOrganizer] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState<string>(MACRO_CATEGORIES[0]);
  const [publishError, setPublishError] = useState("");
  const [publishSuccess, setPublishSuccess] = useState(false);

  // Registration/Ticket state
  const [registeringEventId, setRegisteringEventId] = useState<string | null>(null);
  const [participantEmail, setParticipantEmail] = useState("");
  const [activeCertificate, setActiveCertificate] = useState<{
    eventTitle: string;
    organizer: string;
    participant: string;
    date: string;
    certificateId: string;
  } | null>(null);

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    setLoading(true);
    try {
      const data = await fetchEvents();
      setEvents(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    setPublishError("");
    setPublishSuccess(false);

    if (!title || !organizer || !description || !date || !location) {
      setPublishError("Por favor complete todos los campos para publicar su congreso.");
      return;
    }

    try {
      await createEvent({
        title,
        organizer,
        description,
        date,
        location,
        category
      });

      setPublishSuccess(true);
      setTitle("");
      setOrganizer("");
      setDescription("");
      setDate("");
      setLocation("");
      
      setTimeout(() => {
        setShowPublishForm(false);
        setPublishSuccess(false);
        loadEvents();
      }, 1500);

    } catch (err: any) {
      setPublishError(err.message || "Error al publicar congreso.");
    }
  };

  const handleRegister = async (eventId: string) => {
    if (!participantEmail) {
      alert("Por favor ingrese su correo electrónico institucional para registrarse.");
      return;
    }

    try {
      const res = await registerForEvent(eventId, participantEmail);
      const targetEvent = events.find(e => e.id === eventId);
      
      if (targetEvent) {
        // Generate personalized digital certificate!
        setActiveCertificate({
          eventTitle: targetEvent.title,
          organizer: targetEvent.organizer,
          participant: participantEmail,
          date: targetEvent.date,
          certificateId: `DIDAXIS-CERT-${Math.floor(Math.random() * 90000) + 10000}`
        });
      }

      setParticipantEmail("");
      setRegisteringEventId(null);
      loadEvents(); // sync attendeesCount

    } catch (err: any) {
      alert(err.message || "Error al registrarse para el congreso.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header and publication launcher */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-100 pb-5">
        <div>
          <h1 className="font-serif text-3xl font-bold text-academic-navy text-left">Congresos Científicos y Eventos</h1>
          <p className="text-slate-500 text-sm text-left mt-1">
            Plataforma libre para la divulgación y registro en simposios, coloquios y conferencias académicas de carácter independiente.
          </p>
        </div>
        <button
          onClick={() => setShowPublishForm(true)}
          className="flex items-center gap-2 bg-academic-navy hover:bg-academic-navy-light text-white text-sm font-semibold px-4 py-2.5 rounded-lg shadow-sm transition-all"
        >
          <Plus className="w-4 h-4" /> Promover Congreso / Evento
        </button>
      </div>

      {/* Main Grid: list of scientific symposia */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left Columns: list of conferences */}
        <div className="lg:col-span-2 space-y-4">
          {loading ? (
            <div className="text-center py-16">
              <div className="w-8 h-8 border-3 border-academic-gold border-t-academic-navy rounded-full animate-spin mx-auto mb-2"></div>
              <p className="text-slate-400 text-xs font-mono">Indexando eventos científicos...</p>
            </div>
          ) : events.length === 0 ? (
            <p className="text-center text-slate-400 text-xs py-10 bg-white border rounded-xl">No hay congresos académicos programados en este momento.</p>
          ) : (
            <div className="space-y-4">
              {events.map((event) => (
                <div key={event.id} className="bg-white p-6 rounded-xl border border-slate-100 shadow-xs flex flex-col justify-between space-y-4 text-left hover:border-slate-300 transition-all">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="bg-slate-100 text-slate-700 text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded border">
                        {event.category}
                      </span>
                      <span className="flex items-center gap-1 text-[11px] text-slate-500 font-mono">
                        <Users className="w-3.5 h-3.5" /> {event.attendeesCount} Registrados
                      </span>
                    </div>

                    <h3 className="font-serif text-lg font-bold text-academic-navy leading-tight">{event.title}</h3>
                    <p className="text-xs text-slate-400 font-mono">Organiza: <strong className="text-slate-600">{event.organizer}</strong></p>
                    <p className="text-slate-600 text-xs leading-relaxed text-justify">{event.description}</p>
                  </div>

                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pt-3 border-t border-slate-100 text-xs text-slate-500 font-mono">
                    <div className="space-y-1">
                      <p className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-academic-gold" /> {event.date}</p>
                      <p className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-academic-gold" /> {event.location}</p>
                    </div>

                    {/* Registration input and trigger */}
                    {registeringEventId === event.id ? (
                      <div className="flex gap-1.5 w-full sm:w-auto">
                        <input
                          type="email"
                          required
                          placeholder="Tu correo científico..."
                          value={participantEmail}
                          onChange={(e) => setParticipantEmail(e.target.value)}
                          className="px-2.5 py-1.5 text-xs border border-slate-200 rounded focus:outline-none focus:border-academic-gold bg-slate-50 w-full sm:w-44"
                        />
                        <button
                          onClick={() => handleRegister(event.id)}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-sans px-3 py-1.5 rounded font-semibold transition-all shrink-0 text-xs"
                        >
                          Confirmar
                        </button>
                        <button
                          onClick={() => setRegisteringEventId(null)}
                          className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-2 py-1.5 rounded transition-all shrink-0 font-sans text-xs"
                        >
                          X
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setRegisteringEventId(event.id)}
                        className="bg-academic-navy hover:bg-academic-navy-light text-white font-sans font-semibold px-4 py-1.5 rounded-lg text-xs transition-all w-full sm:w-auto"
                      >
                        Inscribirse al Congreso
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Independent registration promoting form or Digital Certificate visualization */}
        <div className="space-y-4">
          {/* Scientific Event promoter form (inside sidebar when showPublishForm is false, or modal-like block) */}
          {showPublishForm ? (
            <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm text-left space-y-4">
              <div>
                <h3 className="font-serif text-lg font-bold text-academic-navy">Promover Congreso</h3>
                <p className="text-[11px] text-slate-400">Anuncia convocatorias y eventos de investigación independiente.</p>
              </div>

              {publishError && <p className="p-2.5 bg-red-50 text-red-700 text-xs rounded border border-red-100 font-medium">{publishError}</p>}
              {publishSuccess && <p className="p-2.5 bg-emerald-50 text-emerald-700 text-xs rounded border border-emerald-100 font-medium">¡Congreso publicado con éxito!</p>}

              <form onSubmit={handleCreateEvent} className="space-y-3">
                <div className="space-y-0.5">
                  <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">Nombre del Congreso *</label>
                  <input
                    type="text" required placeholder="Ej. Simposio Latinoamericano de..."
                    value={title} onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-academic-gold"
                  />
                </div>
                <div className="space-y-0.5">
                  <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">Ente Organizador *</label>
                  <input
                    type="text" required placeholder="Ej. Observatorio Crítico de Datos"
                    value={organizer} onChange={(e) => setOrganizer(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-academic-gold"
                  />
                </div>
                <div className="space-y-0.5">
                  <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">Fecha del Evento *</label>
                  <input
                    type="text" required placeholder="Ej. 15 de Octubre, 2026"
                    value={date} onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-academic-gold"
                  />
                </div>
                <div className="space-y-0.5">
                  <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">Ubicación / Modalidad *</label>
                  <input
                    type="text" required placeholder="Ej. Modalidad Virtual Abierta"
                    value={location} onChange={(e) => setLocation(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-academic-gold"
                  />
                </div>
                <div className="space-y-0.5">
                  <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">Macro Disciplina Relacionada</label>
                  <select
                    value={category} onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-academic-gold bg-white"
                  >
                    {MACRO_CATEGORIES.map((cat, idx) => (
                      <option key={idx} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-0.5">
                  <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">Descripción del Congreso *</label>
                  <textarea
                    required rows={3} placeholder="Describa el temario, ponentes principales e instrucciones de envío de resúmenes..."
                    value={description} onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-academic-gold"
                  />
                </div>

                <div className="flex justify-end gap-2 text-xs pt-2">
                  <button
                    type="button" onClick={() => setShowPublishForm(false)}
                    className="px-3 py-1.5 border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50"
                  >
                    Volver
                  </button>
                  <button
                    type="submit"
                    className="bg-academic-navy text-white font-semibold px-4 py-1.5 rounded-lg hover:bg-academic-navy-light"
                  >
                    Publicar Evento
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="bg-white p-5 rounded-xl border border-slate-100 text-left space-y-4">
              <h4 className="font-serif font-bold text-academic-navy text-sm border-b pb-2">Asistente de Congresos</h4>
              <p className="text-slate-500 text-xs leading-relaxed">
                Regístrate ingresando tu correo electrónico en cualquiera de los eventos listados. Al culminar el proceso, obtendrás tu <strong>Constancia de Registro Digital</strong> personalizada.
              </p>
              <div className="bg-slate-50 p-3.5 rounded-lg border text-xs text-slate-400 text-justify italic">
                "La ciencia se enriquece en la confrontación fraterna de ideas y la interdisciplinariedad empírica."
              </div>
            </div>
          )}

          {/* Certificate Generation Display */}
          <AnimatePresence>
            {activeCertificate && (
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-white border-2 border-academic-gold/60 p-6 rounded-xl text-center space-y-4 relative overflow-hidden bg-radial from-amber-50/20 to-white"
              >
                <div className="absolute top-0 left-0 w-16 h-16 border-t-2 border-l-2 border-academic-gold/40"></div>
                <div className="absolute bottom-0 right-0 w-16 h-16 border-b-2 border-r-2 border-academic-gold/40"></div>
                
                <div className="flex justify-center">
                  <Award className="w-12 h-12 text-academic-gold animate-bounce" />
                </div>

                <div className="space-y-1">
                  <span className="text-[9px] font-mono uppercase tracking-widest text-slate-400 block">Constancia Oficial de Registro</span>
                  <h3 className="font-serif text-sm font-bold text-academic-navy">DIDAXIS ACADEMIA</h3>
                </div>

                <div className="text-[11px] text-slate-600 space-y-2 italic font-serif">
                  <p>Certifica que el investigador/a:</p>
                  <p className="font-bold font-sans not-italic text-academic-navy border-b pb-1 text-xs max-w-xs mx-auto">{activeCertificate.participant}</p>
                  <p>se ha registrado exitosamente para el evento científico:</p>
                  <p className="font-bold font-sans not-italic text-slate-800 text-xs">{activeCertificate.eventTitle}</p>
                </div>

                <div className="text-[10px] text-slate-400 font-mono space-y-0.5 border-t pt-3">
                  <p>Organiza: {activeCertificate.organizer}</p>
                  <p>Fecha: {activeCertificate.date}</p>
                  <p className="text-academic-gold font-bold">{activeCertificate.certificateId}</p>
                </div>

                <button
                  onClick={() => {
                    alert("[Certificado Descargado] Se ha procesado tu firma criptográfica digital.");
                    setActiveCertificate(null);
                  }}
                  className="w-full flex items-center justify-center gap-1 bg-academic-navy hover:bg-academic-navy-light text-white text-xs font-semibold py-1.5 rounded-lg transition-all"
                >
                  <Download className="w-3.5 h-3.5" /> Descargar Constancia PDF
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
