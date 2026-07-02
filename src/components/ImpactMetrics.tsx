import React, { useState, useEffect } from "react";
import { fetchImpactMetrics } from "../lib/api";
import { TrendingUp, BookOpen, Users, Award, Eye, Download, Share2, HelpCircle } from "lucide-react";
import { motion } from "motion/react";

interface MetricStats {
  topCited: { id: string; title: string; count: number }[];
  topViewed: { id: string; title: string; views: number }[];
  categoryStats: { name: string; articleCount: number; views: number; citations: number }[];
  authorMetrics: { author: string; papersCount: number; totalCitations: number; hIndex: number }[];
  network: {
    nodes: { id: string; label: string; category: string; citationsCount: number; author: string }[];
    links: { source: string; target: string }[];
  };
}

export default function ImpactMetrics() {
  const [metrics, setMetrics] = useState<MetricStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  useEffect(() => {
    loadMetrics();
  }, []);

  const loadMetrics = async () => {
    setLoading(true);
    try {
      const data = await fetchImpactMetrics();
      setMetrics(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const getCategoryColor = (cat: string) => {
    const colors: Record<string, string> = {
      "Epistemología y Metodología de la Ciencia": "#e2a65e", // Goldish
      "Sociología y Fenómenos Sociales Contemporáneos": "#3b82f6", // Blue
      "Economía Política y Desarrollo Sostenible": "#10b981", // Emerald
      "Ciencia Cognitiva y Comportamiento Humano": "#ec4899", // Pink
      "Tecnología, Ética y Sociedad": "#8b5cf6", // Purple
      "Educación, Pedagogía y Políticas Públicas": "#f43f5e" // Rose
    };
    return colors[cat] || "#94a3b8";
  };

  return (
    <div className="space-y-6 text-left">
      {/* Header */}
      <div className="border-b border-slate-100 pb-5">
        <h1 className="font-serif text-3xl font-bold text-academic-navy">Métricas de Impacto Científico</h1>
        <p className="text-slate-500 text-sm mt-1">
          Seguimiento analítico de citaciones cruzadas, visualización de redes de co-citación e indicadores de impacto independiente (índice h y altmetrics).
        </p>
      </div>

      {loading || !metrics ? (
        <div className="text-center py-20">
          <div className="w-10 h-10 border-4 border-academic-gold border-t-academic-navy rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-400 text-xs font-mono">Generando mapa de citaciones...</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Top Level Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-white p-5 rounded-xl border border-slate-100 flex items-center gap-4">
              <div className="bg-amber-50 p-3 rounded-lg border border-amber-100 text-academic-gold shrink-0">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-mono text-slate-400 uppercase">Artículos Citados en la Red</span>
                <p className="text-2xl font-bold text-academic-navy mt-0.5">{metrics.topCited.reduce((acc, c) => acc + (c.count > 0 ? 1 : 0), 0)}</p>
                <p className="text-[10px] text-slate-400 font-mono">Con conexiones activas</p>
              </div>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-100 flex items-center gap-4">
              <div className="bg-emerald-50 p-3 rounded-lg border border-emerald-100 text-emerald-600 shrink-0">
                <BookOpen className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-mono text-slate-400 uppercase">Macro Áreas Científicas</span>
                <p className="text-2xl font-bold text-academic-navy mt-0.5">{metrics.categoryStats.length}</p>
                <p className="text-[10px] text-slate-400 font-mono">Líneas de investigación activas</p>
              </div>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-100 flex items-center gap-4">
              <div className="bg-sky-50 p-3 rounded-lg border border-sky-100 text-sky-600 shrink-0">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-mono text-slate-400 uppercase">Índice H Promedio de la Red</span>
                <p className="text-2xl font-bold text-academic-navy mt-0.5">
                  {(metrics.authorMetrics.reduce((sum, a) => sum + a.hIndex, 0) / Math.max(1, metrics.authorMetrics.length)).toFixed(1)}
                </p>
                <p className="text-[10px] text-slate-400 font-mono">Consistencia teórica e impacto</p>
              </div>
            </div>
          </div>

          {/* Interactive Scientific Co-Citation Network Graph */}
          <div className="bg-white p-6 rounded-2xl border border-slate-100 space-y-4">
            <div>
              <h3 className="font-serif text-lg font-bold text-academic-navy">Mapa de Co-Citaciones e Influencia Teórica</h3>
              <p className="text-xs text-slate-400">
                Representación visual interactiva de los artículos de la plataforma. Las líneas representan citaciones bibliográficas activas (de origen a destino de citación). Haz clic en un nodo para examinar su influencia.
              </p>
            </div>

            {/* SVG Interactive network viewport */}
            <div className="bg-slate-900 rounded-xl h-80 relative overflow-hidden flex items-center justify-center border border-slate-800">
              <svg className="w-full h-full absolute inset-0">
                {/* Connections (Links) */}
                {metrics.network.links.map((link, idx) => {
                  // Find source and target node positions
                  const sourceIndex = metrics.network.nodes.findIndex(n => n.id === link.source);
                  const targetIndex = metrics.network.nodes.findIndex(n => n.id === link.target);

                  if (sourceIndex === -1 || targetIndex === -1) return null;

                  // Distribute nodes circular-like style inside 320x320 radius
                  const nodeCount = metrics.network.nodes.length;
                  const centerX = 400;
                  const centerY = 160;
                  const radius = 105;

                  const srcAngle = (sourceIndex / nodeCount) * 2 * Math.PI;
                  const tgtAngle = (targetIndex / nodeCount) * 2 * Math.PI;

                  const x1 = centerX + radius * Math.cos(srcAngle);
                  const y1 = centerY + radius * Math.sin(srcAngle);
                  const x2 = centerX + radius * Math.cos(tgtAngle);
                  const y2 = centerY + radius * Math.sin(tgtAngle);

                  return (
                    <g key={idx}>
                      {/* Connection Line */}
                      <line
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke="rgba(198, 156, 109, 0.45)"
                        strokeWidth="1.5"
                        strokeDasharray={selectedNodeId === link.source ? "0" : "3,3"}
                        className="transition-all duration-300"
                      />
                      {/* Direction Arrow */}
                      <circle
                        cx={(x1 + x2) / 2}
                        cy={(y1 + y2) / 2}
                        r="3.5"
                        fill="#c69c6d"
                      />
                    </g>
                  );
                })}

                {/* Nodes */}
                {metrics.network.nodes.map((node, idx) => {
                  const nodeCount = metrics.network.nodes.length;
                  const centerX = 400;
                  const centerY = 160;
                  const radius = 105;

                  const angle = (idx / nodeCount) * 2 * Math.PI;
                  const x = centerX + radius * Math.cos(angle);
                  const y = centerY + radius * Math.sin(angle);
                  const isSelected = selectedNodeId === node.id;

                  return (
                    <g
                      key={node.id}
                      onClick={() => setSelectedNodeId(node.id === selectedNodeId ? null : node.id)}
                      className="cursor-pointer group"
                    >
                      {/* Outer pulse */}
                      <circle
                        cx={x}
                        cy={y}
                        r={isSelected ? 16 : 10}
                        fill={getCategoryColor(node.category)}
                        opacity={isSelected ? "0.3" : "0.15"}
                        className="transition-all duration-300 group-hover:scale-125"
                      />
                      {/* Core circle */}
                      <circle
                        cx={x}
                        cy={y}
                        r={isSelected ? 8 : 6}
                        fill={getCategoryColor(node.category)}
                        className="transition-all duration-300"
                      />
                    </g>
                  );
                })}
              </svg>

              {/* Node selection info panel */}
              <div className="absolute left-4 top-4 bg-slate-950/80 backdrop-blur-xs p-3.5 rounded-lg border border-slate-800 text-xs text-white max-w-xs space-y-2 pointer-events-none">
                {selectedNodeId ? (
                  (() => {
                    const node = metrics.network.nodes.find(n => n.id === selectedNodeId);
                    if (!node) return <p className="text-slate-400">Selecciona un nodo para examinar su influencia.</p>;
                    return (
                      <div>
                        <span className="text-[9px] font-mono text-academic-gold font-bold uppercase block">{node.category}</span>
                        <p className="font-semibold text-slate-100 line-clamp-2 mt-0.5">{node.label}</p>
                        <p className="text-slate-400 text-[10px] font-mono mt-1">Autor: {node.author}</p>
                        <p className="text-slate-400 text-[10px] font-mono">Citaciones Recibidas: <strong className="text-academic-gold font-bold">{node.citationsCount}</strong></p>
                      </div>
                    );
                  })()
                ) : (
                  <div>
                    <h5 className="font-semibold text-slate-200">Leyenda del Grafo</h5>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {metrics.categoryStats.slice(0, 3).map((cat, i) => (
                        <span key={i} className="flex items-center gap-1 text-[9px] text-slate-300 font-mono">
                          <span className="w-1.5 h-1.5 rounded-full inline-block" style={{ backgroundColor: getCategoryColor(cat.name) }}></span>
                          {cat.name.split(" ")[0]}...
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Detailed Lists: Category Breakdown & Top Researchers */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Category Breakdown list */}
            <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-xs space-y-4">
              <h3 className="font-serif text-lg font-bold text-academic-navy">Impacto de Líneas de Investigación (Macro Categorías)</h3>
              <div className="space-y-3">
                {metrics.categoryStats.map((cat, idx) => (
                  <div key={idx} className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/60 flex justify-between items-center text-xs">
                    <div>
                      <span className="font-semibold text-slate-800 block truncate max-w-xs">{cat.name}</span>
                      <span className="text-[10px] text-slate-400 font-mono">{cat.articleCount} manuscritos publicados</span>
                    </div>
                    <div className="flex gap-4 font-mono text-right text-slate-500">
                      <div>
                        <span className="text-[9px] block text-slate-400">VISTAS</span>
                        <strong className="text-slate-700 font-semibold">{cat.views}</strong>
                      </div>
                      <div>
                        <span className="text-[9px] block text-slate-400">CITAS</span>
                        <strong className="text-academic-navy font-bold">{cat.citations}</strong>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Researchers Ranking / Index H */}
            <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-xs space-y-4">
              <h3 className="font-serif text-lg font-bold text-academic-navy flex items-center gap-1.5">
                Ranking de Investigadores Independientes
              </h3>
              <div className="space-y-3">
                {metrics.authorMetrics.slice(0, 5).map((auth, idx) => (
                  <div key={idx} className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/60 flex justify-between items-center text-xs">
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-academic-gold font-mono">#{idx + 1}</span>
                      <div>
                        <span className="font-semibold text-slate-800 block">{auth.author}</span>
                        <span className="text-[10px] text-slate-400 font-mono">{auth.papersCount} estudios registrados</span>
                      </div>
                    </div>
                    <div className="flex gap-4 font-mono text-right text-slate-500">
                      <div>
                        <span className="text-[9px] block text-slate-400">CITAS</span>
                        <strong className="text-slate-700 font-semibold">{auth.totalCitations}</strong>
                      </div>
                      <div className="bg-academic-navy/5 px-2 py-1 rounded border border-academic-navy/10">
                        <span className="text-[9px] block text-academic-navy font-bold">ÍNDICE H</span>
                        <strong className="text-academic-navy font-bold">{auth.hIndex}</strong>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
