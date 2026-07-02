import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { Article, PeerReview, ForumThread, ForumReply, AcademicEvent, CollabSession, MACRO_CATEGORIES, Donation, CommunityApplication, Alliance } from "./src/types";

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(process.cwd(), "data.json");

app.use(express.json());

// Helper to load/save database
interface Database {
  articles: Article[];
  reviews: PeerReview[];
  threads: ForumThread[];
  replies: ForumReply[];
  events: AcademicEvent[];
  collabSessions: Record<string, CollabSession>;
  donations: Donation[];
  applications: CommunityApplication[];
  alliances: Alliance[];
}

const DEFAULT_DB: Database = {
  articles: [
    {
      id: "art-1",
      title: "Desigualdad Digital y Hermenéutica de la Exclusión en la Educación Superior Rural",
      authors: ["Dra. Helena Ruiz Castro", "Dr. Mario Soler Valenzuela"],
      abstract: "Este estudio investiga el impacto de las brechas de acceso y apropiación tecnológica en estudiantes universitarios rurales de América Latina. A través de un enfoque hermenéutico y metodologías mixtas, analizamos cómo la exclusión digital reproduce asimetrías sociales históricas y altera la experiencia subjetiva del aprendizaje autónomo.",
      content: `# Desigualdad Digital y Hermenéutica de la Exclusión en la Educación Superior Rural

## Introducción y Planteamiento del Problema
La digitalización acelerada de la educación superior ha prometido la democratización del saber. Sin embargo, en los contextos rurales de América Latina, esta promesa tropieza con infraestructuras deficientes y con la ausencia de una pedagogía situada que entienda las brechas cognitivas e instrumentales de los estudiantes.

## Sustento Epistemológico
Este trabajo se inscribe en la **hermenéutica analógica** (Mauricio Beuchot) y la **teoría crítica** de la tecnología (Andrew Feenberg). Postulamos que la tecnología no es un mero instrumento neutral, sino un portador de sesgos culturales y socioeconómicos. Estudiar la exclusión digital requiere desentrañar las interpretaciones subjetivas que el estudiante rural hace de su propio aislamiento y su frustración metodológica frente al software corporativo estandarizado.

## Diseño Metodológico
Se implementó un diseño de **métodos mixtos concurrentes (QUAN-QUAL)**:
1. **Fase Cuantitativa**: Encuesta estructurada sobre infraestructura y tiempo de conectividad administrada a una muestra probabilística de $N = 340$ estudiantes de zonas periurbanas y rurales.
2. **Fase Cualitativa**: 18 entrevistas semiestructuradas en profundidad y 3 grupos de discusión. Los datos cualitativos se codificaron mediante análisis temático inductivo utilizando software libre de análisis cualitativo.

## Hallazgos Clave
- El **72%** de los participantes experimenta cortes diarios de conexión superiores a 3 horas.
- Se identifica el síndrome de *autoexclusión epistemológica*, donde el estudiante atribuye sus dificultades técnicas a una incapacidad cognitiva personal, minando su autoeficacia académica.
- Las redes de apoyo comunitario suplen el rol institucional, creando microclimas de transferencia tecnológica informal.

## Conclusiones e Implicaciones para Políticas Públicas
El diseño de interfaces y LMS estatales debe responder a arquitecturas *offline-first* para evitar la marginación de los sectores rurales. La conectividad debe ser tratada epistemológicamente como un derecho fundamental habilitante del conocimiento contemporáneo.`,
      category: "Educación, Pedagogía y Políticas Públicas",
      type: "theoretical_methodological",
      epistemology: "Hermenéutica analógica (Beuchot) y teoría crítica de la tecnología (Feenberg). Rechazo a la neutralidad técnica.",
      methodology: "Métodos mixtos de diseño concurrente (QUAN-QUAL). Encuestas probabilísticas (N=340) y codificación temática inductiva.",
      citations: ["art-2"],
      citedByCount: 4,
      status: "accepted",
      createdAt: "2026-03-12T14:32:00Z",
      updatedAt: "2026-05-20T10:00:00Z",
      views: 1240,
      downloads: 412,
      altmetricScore: 88
    },
    {
      id: "art-2",
      title: "Realismo Crítico y Estructuras Algorítmicas: Un Análisis del Sesgo Socioeconómico en Modelos Predictivos Estatales",
      authors: ["Dr. Carlos Benavídez Silva"],
      abstract: "Se presenta un análisis con rigor epistemológico sobre los algoritmos de clasificación socioeconómica utilizados en la asignación de subsidios de vivienda. Empleando el marco del Realismo Crítico de Roy Bhaskar, se desenmascaran los mecanismos causales invisibles que perpetúan la pobreza estructural.",
      content: `# Realismo Crítico y Estructuras Algorítmicas: Un Análisis de Modelos Predictivos

## Introducción
El uso de algoritmos predictivos para la toma de decisiones públicas se ha normalizado bajo una narrativa de objetividad técnica y eficiencia gubernamental. Este artículo desmitifica dicho enfoque mediante el análisis del sistema automatizado de puntuación de hogares.

## Marco Epistemológico
Nos basamos en el **Realismo Crítico** (Roy Bhaskar). Distinguimos entre lo *real* (estructuras sociales y causalidades de la pobreza), lo *actual* (los eventos medidos y los datos de la encuesta de ingresos), y lo *empírico* (los resultados arrojados por el algoritmo). Los modelos estadísticos tradicionales suelen confundir lo empírico con lo real, asumiendo que un ingreso reportado de corto plazo describe el estatus social perenne del sujeto, ignorando los mecanismos causales profundos de opresión social.

## Metodología
Estudio analítico de datos que evalúa la concordancia entre la clasificación automatizada y la situación socioeconómica multidimensional real evaluada mediante paneles expertos. Se analizó un conjunto de datos anonimizados de $N = 15,000$ hogares postulantes, cruzándolo con variables territoriales y de vulnerabilidad familiar no ponderadas por el modelo predictor estatal.

## Resultados y Discusión
El algoritmo exhibe un **sesgo de falsa formalidad**: penaliza severamente los ingresos transitorios de trabajadores informales, asumiéndolos como recurrentes, lo que deja fuera de la cobertura de vivienda de emergencia al 34% de los hogares en pobreza extrema real.

## Conclusión
La gobernanza algorítmica sin supervisión epistemológica actúa como una máquina reproductora de asimetrías de clase. Se requiere una auditoría permanente con perspectiva socio-técnica.`,
      category: "Tecnología, Ética y Sociedad",
      type: "social_study",
      epistemology: "Realismo Crítico de Roy Bhaskar, analizando la diferencia óntica entre estructuras causales reales y eventos empíricos medidos.",
      methodology: "Análisis estadístico secundario de una base de datos de 15,000 hogares y auditoría de concordancia con la vulnerabilidad multidimensional.",
      citations: [],
      citedByCount: 8,
      status: "accepted",
      createdAt: "2026-01-10T09:15:00Z",
      updatedAt: "2026-03-15T16:45:00Z",
      views: 1850,
      downloads: 620,
      altmetricScore: 112
    },
    {
      id: "art-3",
      title: "La Epistemología de la Complejidad y la Transición Energética Justa: El Caso del Litio en la Puna",
      authors: ["Lic. Sofía Montenegro Díaz", "Dr. Hans Neumann"],
      abstract: "Este artículo de opinión sustentado en datos empíricos analiza el extractivismo del litio en el norte argentino. Planteamos que la transición energética global suele ser concebida de manera reduccionista, omitiendo los ciclos hídricos complejos y la soberanía de las comunidades indígenas bajo un prisma epistemológico sistémico.",
      content: `# La Epistemología de la Complejidad y la Transición Energética Justa: El Caso del Litio en la Puna

Este trabajo argumenta la necesidad de reformular la 'transición verde' desde el pensamiento complejo de Edgar Morin, superando la visión simplista y lineal que reduce el cambio ecológico global a un mero reemplazo de combustibles fósiles por baterías de litio sin considerar las asimetrías ecosistémicas locales.

Aportamos datos históricos de salinización del suelo y consumo hídrico de las mineras en los salares andinos, contrastándolos con las dinámicas de pastoreo tradicional. Alentamos una gobernanza holística fundamentada en el diálogo intercultural de saberes científicos y ancestrales.`,
      category: "Economía Política y Desarrollo Sostenible",
      type: "opinion_data",
      epistemology: "Pensamiento Complejo de Edgar Morin e injusticia epistémica (Miranda Fricker).",
      methodology: "Revisión documental de informes de impacto hídrico (2018-2025) y sistematización cualitativa de audiencias públicas ambientales de 4 comunidades.",
      citations: ["art-2"],
      citedByCount: 0,
      status: "under_review",
      createdAt: "2026-06-01T11:00:00Z",
      updatedAt: "2026-06-15T08:30:00Z",
      views: 450,
      downloads: 80,
      altmetricScore: 24
    },
    {
      id: "art-4",
      title: "Cognición Situada y el Fenómeno de Desatención Colectiva en Espacios Públicos Urbanos",
      authors: ["Dra. Camila Ortega Gil"],
      abstract: "Se explora la desatención civil en entornos metropolitanos utilizando el marco de la cognición corporizada y situada. Proponemos un análisis observacional que asocia los patrones de interacción móvil con el debilitamiento de los lazos de empatía colectiva.",
      content: `# Cognición Situada y el Fenómeno de Desatención Colectiva en Espacios Públicos Urbanos

Un estudio sobre la pérdida del contacto intersubjetivo espontáneo en los andenes y transportes públicos metropolitanos. Basándonos en la teoría de la 4E-Cognition (Embodied, Embedded, Enacted, Extended), el artículo presenta datos cuantitativos sobre la fijación de la atención en interfaces digitales y su correlación con la incapacidad de registrar emergencias de baja intensidad en el entorno urbano directo.`,
      category: "Ciencia Cognitiva y Comportamiento Humano",
      type: "social_study",
      epistemology: "Cognición Corporizada y Situada (4E-Cognition) y Fenomenología del Espacio Social (Merleau-Ponty).",
      methodology: "Metodología observacional no intrusiva en 8 estaciones de metro de alto flujo, totalizando 45 horas de registro estructurado.",
      citations: ["art-1", "art-2"],
      citedByCount: 0,
      status: "under_review",
      createdAt: "2026-06-18T15:20:00Z",
      updatedAt: "2026-06-25T12:00:00Z",
      views: 310,
      downloads: 45,
      altmetricScore: 12
    },
    {
      id: "art-collab",
      title: "Manuscrito Colaborativo: Estructuración y Crisis Metodológica del Discurso Social Contemporáneo",
      authors: ["Co-autor Principal (Tú)", "Dra. Helena Ruiz Castro", "Dr. Carlos Benavídez Silva"],
      abstract: "Este es un borrador de investigación activo en el que investigadores independientes colaboran en tiempo real para unificar un enfoque metodológico sobre la posverdad académica. El documento se encuentra en etapa de edición interactiva abierta para debate teórico y refinamiento formal antes del envío formal a revisión por pares.",
      content: `# Estructuración y Crisis Metodológica del Discurso Social Contemporáneo

## 1. El Fenómeno de la Posverdad Epistémica
La proliferación de discursos pseudocientíficos sustentados en retóricas emotivas ha forzado una redefinición de los consensos científicos. ¿Cómo podemos trazar la frontera entre la pluralidad legítima de enfoques y la relativización absoluta de los datos fácticos?

## 2. Abordaje Metodológico Propuesto
[Dra. Helena Ruiz]: Sugiero que incorporemos un análisis de discurso cuantitativo sobre las cámaras de eco en redes sociales.
[Dr. Carlos Benavídez]: Totalmente de acuerdo, pero debe estar enmarcado en el realismo crítico para no quedarnos en la mera superficie textual. Propongo estructurar el análisis en tres capas: lo empírico, lo actual y lo real.

Escribe aquí tus aportes teóricos o metodológicos en tiempo real para colaborar con los doctores...`,
      category: "Epistemología y Metodología de la Ciencia",
      type: "theoretical_methodological",
      epistemology: "Racionalismo crítico (Popper), deconstrucción discursiva (Foucault) y realismo crítico de Bhaskar.",
      methodology: "Análisis de redes y deconstrucción de discursos multimodales enriquecido por IA y metodologías participativas.",
      citations: ["art-1", "art-2"],
      citedByCount: 0,
      status: "draft",
      createdAt: "2026-06-28T09:00:00Z",
      updatedAt: "2026-07-02T08:00:00Z",
      views: 120,
      downloads: 10,
      altmetricScore: 5
    }
  ],
  reviews: [
    {
      id: "rev-1",
      articleId: "art-1",
      reviewerName: "Prof. Alberto Goldstein",
      reviewerInstitution: "Instituto de Ciencias Sociales Integradas",
      originalityScore: 5,
      rigorScore: 4,
      methodologyScore: 5,
      dataValidityScore: 4,
      comments: "Un trabajo de una enorme sensibilidad social y un abordaje impecable. El uso de la hermenéutica analógica de Beuchot le otorga una profundidad teórica inusual para estudios de brecha digital. Recomiendo enfáticamente su publicación sin cambios sustanciales.",
      recommendation: "accept",
      createdAt: "2026-04-10T12:00:00Z"
    },
    {
      id: "rev-2",
      articleId: "art-1",
      reviewerName: "Dra. Lucía Soria Pérez",
      reviewerInstitution: "Universidad Tecnológica Plurinacional",
      originalityScore: 4,
      rigorScore: 5,
      methodologyScore: 4,
      dataValidityScore: 5,
      comments: "El análisis metodológico mixto está sumamente bien documentado. La muestra rural está bien segmentada. Sugiero para el futuro ampliar la perspectiva cualitativa a los docentes de las zonas rurales, quienes también sufren esta exclusión. Un gran aporte.",
      recommendation: "accept",
      createdAt: "2026-05-15T15:30:00Z"
    },
    {
      id: "rev-3",
      articleId: "art-2",
      reviewerName: "Dr. Jorge Luis Borges (H)",
      reviewerInstitution: "Centro de Investigaciones Epistemológicas",
      originalityScore: 5,
      rigorScore: 5,
      methodologyScore: 5,
      dataValidityScore: 5,
      comments: "Es de las aplicaciones del Realismo Crítico a la computación social más lúcidas que he leído en la última década. El autor desnuda con precisión matemática el fetichismo del dato numérico puro que deshumaniza la política social. Imprescindible.",
      recommendation: "accept",
      createdAt: "2026-02-28T18:00:00Z"
    }
  ],
  threads: [
    {
      id: "thr-1",
      category: "Epistemología y Metodología de la Ciencia",
      title: "La falsación popperiana en las ciencias de la conducta: ¿Sigue siendo vigente?",
      author: "Dr. Esteban Quirós",
      content: "Abro este debate para discutir los límites de la falsación popperiana cuando nos enfrentamos a fenómenos psicosociales altamente dependientes del contexto sociocultural. ¿Debemos priorizar el realismo crítico o la fenomenología existencial para mantener el estatus científico?",
      createdAt: "2026-06-25T16:00:00Z",
      repliesCount: 3,
      likes: 18,
      likedBy: []
    },
    {
      id: "thr-2",
      category: "Tecnología, Ética y Sociedad",
      title: "Sesgos raciales e institucionales en los modelos LLM entrenados en español",
      author: "Dra. Valeria Montes",
      content: "Muchos de los LLM actuales heredan la literatura sesgada de las traducciones directas del inglés. He notado asimetrías preocupantes en la categorización de jerarquías sociales al pedirle descripciones de profesiones por género y territorio. Compartamos evidencias.",
      createdAt: "2026-06-29T10:15:00Z",
      repliesCount: 2,
      likes: 24,
      likedBy: []
    },
    {
      id: "thr-3",
      category: "Economía Política y Desarrollo Sostenible",
      title: "La paradoja de Jevons en la era de los vehículos eléctricos urbanos",
      author: "Lic. Felipe Cordero",
      content: "A medida que los motores de batería se vuelven más eficientes económicamente, el volumen de congestión y de asfalto demandado en las periferias se incrementa drásticamente, superando el ahorro calórico ambiental original. ¿Qué opinan del enfoque desde el decrecimiento?",
      createdAt: "2026-07-01T14:00:00Z",
      repliesCount: 1,
      likes: 12,
      likedBy: []
    }
  ],
  replies: [
    {
      id: "rep-1",
      threadId: "thr-1",
      author: "Dra. Camila Ortega Gil",
      content: "Excelente pregunta, Esteban. Desde la perspectiva de la cognición situada, la noción de falsabilidad se complejiza porque las condiciones iniciales del sujeto cognitivo nunca se duplican de forma idéntica. Prefiero el enfoque sistémico de Edgar Morin, donde el desorden forma parte constitutiva de la inteligibilidad del sistema.",
      createdAt: "2026-06-25T18:20:00Z"
    },
    {
      id: "rep-2",
      threadId: "thr-1",
      author: "Dr. Carlos Benavídez Silva",
      content: "Coincido con Camila. El Realismo Crítico de Bhaskar ofrece una solución elegante: admite la existencia de una realidad óntica independiente de nuestras teorías, pero reconoce que nuestro acceso epistemológico a ella es históricamente contingente y estructurado.",
      createdAt: "2026-06-26T09:45:00Z"
    },
    {
      id: "rep-3",
      threadId: "thr-1",
      author: "Dr. Esteban Quirós",
      content: "Brillante aporte, Carlos. El realismo crítico evita caer tanto en el positivismo ingenuo como en el relativismo absoluto de la posmodernidad extrema.",
      createdAt: "2026-06-26T15:30:00Z"
    },
    {
      id: "rep-4",
      threadId: "thr-2",
      author: "Ing. Alejandro Cruz",
      content: "Totalmente de acuerdo, Dra. Valeria. Es urgente que construyamos bases de datos con corpus nativos latinoamericanos que deconstruyan la hegemonía semántica anglosajona, especialmente en sistemas de justicia algorítmica.",
      createdAt: "2026-06-29T14:50:00Z"
    },
    {
      id: "rep-5",
      threadId: "thr-2",
      author: "Dra. Helena Ruiz Castro",
      content: "Es un problema epistemológico mayor: la IA está funcionando como un canon hermenéutico cerrado que retroalimenta sus propios sesgos en un bucle tautológico sin precedente histórico.",
      createdAt: "2026-06-30T11:10:00Z"
    },
    {
      id: "rep-6",
      threadId: "thr-3",
      author: "Lic. Sofía Montenegro Díaz",
      content: "Exactamente, Felipe. La paradoja de Jevons demuestra que el capitalismo verde no soluciona el conflicto biofísico de fondo si la acumulación sigue requiriendo un crecimiento infinito de recursos finitos.",
      createdAt: "2026-07-02T05:00:00Z"
    }
  ],
  events: [
    {
      id: "ev-1",
      title: "I Congreso Latinoamericano de Epistemología y Metodología Cualitativa del Sur",
      organizer: "Asociación de Investigadores Independientes por el Saber Situado",
      description: "Un espacio de encuentro transdisciplinario para discutir metodologías descolonizadoras, hermenéutica crítica y técnicas cualitativas alternativas en el análisis de fenómenos sociales complejos y asimetrías territoriales del sur global.",
      date: "2026-09-15 a 2026-09-18",
      location: "Modalidad Virtual / Transmisión Interactiva",
      category: "Epistemología y Metodología de la Ciencia",
      attendeesCount: 145,
      attendees: ["dihuman.org@gmail.com", "h.ruiz@universidad.edu"],
      createdAt: "2026-06-10T10:00:00Z"
    },
    {
      id: "ev-2",
      title: "Simposio de Ética Algorítmica y Gobernanza de Datos de Interés Público",
      organizer: "Observatorio Crítico de Nuevas Tecnologías (OCNT)",
      description: "Encuentro multidisciplinario enfocado en analizar los sesgos en inteligencia artificial, la soberanía de datos y el diseño epistemológicamente responsable de sistemas automatizados de clasificación social.",
      date: "2026-10-22",
      location: "Virtual Sincrónico",
      category: "Tecnología, Ética y Sociedad",
      attendeesCount: 98,
      attendees: ["c.benavidez@investigacion.org"],
      createdAt: "2026-06-15T12:00:00Z"
    },
    {
      id: "ev-3",
      title: "Coloquio Internacional de Cognición Situada y Neurociencia Social",
      organizer: "Laboratorio de Estudios Cognitivos Avanzados",
      description: "Discusión sobre la teoría de la cognición 4E (corporizada, incrustada, actuada, extendida) aplicada al diseño de espacios urbanos inclusivos y a la comprensión de patologías atencionales modernas en sociedades saturadas de pantallas.",
      date: "2026-11-05 a 2026-11-07",
      location: "Virtual Abierto",
      category: "Ciencia Cognitiva y Comportamiento Humano",
      attendeesCount: 64,
      attendees: [],
      createdAt: "2026-06-20T14:00:00Z"
    }
  ],
  collabSessions: {
    "art-collab": {
      articleId: "art-collab",
      content: `# Estructuración y Crisis Metodológica del Discurso Social Contemporáneo

## 1. El Fenómeno de la Posverdad Epistémica
La proliferación de discursos pseudocientíficos sustentados en retóricas emotivas ha forzado una redefinición de los consensos científicos. ¿Cómo podemos trazar la frontera entre la pluralidad legítima de enfoques y la relativización absoluta de los datos fácticos?

## 2. Abordaje Metodológico Propuesto
[Dra. Helena Ruiz]: Sugiero que incorporemos un análisis de discurso cuantitativo sobre las cámaras de eco en redes sociales.
[Dr. Carlos Benavídez]: Totalmente de acuerdo, pero debe estar enmarcado en el realismo crítico para no quedarnos en la mera superficie textual. Propongo estructurar el análisis en tres capas: lo empírico, lo actual y lo real.

Escribe aquí tus aportes teóricos o metodológicos en tiempo real para colaborar con los doctores...`,
      activeWriters: [
        { id: "writer-helena", name: "Dra. Helena Ruiz Castro", activeAt: "2026-07-02T07:22:33-07:00", section: "methodology" },
        { id: "writer-carlos", name: "Dr. Carlos Benavídez Silva", activeAt: "2026-07-02T07:22:33-07:00", section: "epistemology" }
      ],
      comments: [
        {
          id: "com-1",
          author: "Dra. Helena Ruiz Castro",
          text: "Propongo incluir un muestreo no probabilístico de tuits para el análisis discursivo del capítulo 2.",
          createdAt: "2026-07-02T06:15:00Z",
          section: "methodology"
        },
        {
          id: "com-2",
          author: "Dr. Carlos Benavídez Silva",
          text: "¡Excelente! Asegurémonos de respaldar conceptualmente la categorización con el realismo dialéctico.",
          createdAt: "2026-07-02T06:40:00Z",
          section: "epistemology"
        }
      ],
      lastSaved: "2026-07-02T07:15:00Z"
    }
  },
  donations: [
    {
      id: "don-1",
      donorName: "Leonardo Ajenor Rojas Merchán",
      email: "lrojas@didaxis.org",
      amount: 500,
      currency: "USD",
      tier: "Socio Fundador",
      method: "Transferencia Bancaria",
      message: "Por el florecimiento de la didáctica y la democratización del pensamiento científico.",
      createdAt: "2026-06-15T18:30:00Z"
    },
    {
      id: "don-2",
      donorName: "Dra. Helena Ruiz Castro",
      email: "h.ruiz@universidad.edu",
      amount: 100,
      currency: "USD",
      tier: "Mecenas Científico",
      method: "Tarjeta de Crédito",
      message: "Apoyando la divulgación abierta y rigurosa en América Latina.",
      createdAt: "2026-06-20T10:15:00Z"
    }
  ],
  applications: [
    {
      id: "app-1",
      name: "Dr. Alberto Gómez",
      email: "a.gomez@didaxis.org",
      affiliation: "Universidad Nacional",
      degree: "Doctor en Sociología",
      role: "reviewer",
      interestArea: "Sociología y Fenómenos Sociales Contemporáneos",
      motivation: "Me apasiona la revisión crítica y desinteresada que promueva el verdadero método científico.",
      orcid: "0000-0002-1825-0097",
      createdAt: "2026-06-25T14:20:00Z",
      status: "accepted"
    }
  ],
  alliances: [
    {
      id: "all-1",
      organizationName: "Centro de Estudios Epistemológicos del Sur (CES)",
      type: "think_tank",
      description: "Think tank enfocado en el desarrollo de metodologías participativas y epistemología decolonial en América Latina.",
      contactName: "Dra. Amelia Restrepo",
      contactEmail: "a.restrepo@ces-latam.org",
      websiteUrl: "https://ces-latam.org",
      collaborationFocus: "Co-investigación metodológica y publicación de cuadernos de campo de libre acceso.",
      status: "active",
      createdAt: "2026-06-10T12:00:00Z",
      proposedProjects: ["Seminario Permanente de Epistemologías del Sur 2026", "Publicación de manual de metodologías cualitativas situadas"]
    },
    {
      id: "all-2",
      organizationName: "Secretaría Regional de Ciencia y Saberes Comunitarios",
      type: "public_institution",
      description: "Ente gubernamental de fomento a la investigación pública y descentralización del conocimiento.",
      contactName: "Ing. Javier Ordóñez",
      contactEmail: "j.ordonez@cienciaycomunidad.gob",
      websiteUrl: "https://cienciaycomunidad.gob",
      collaborationFocus: "Divulgación en colegios rurales y articulación de políticas públicas basadas en evidencia científica.",
      status: "active",
      createdAt: "2026-06-18T15:30:00Z",
      proposedProjects: ["Red de Monitores de Ciencia Popular", "Mesa de diálogo: Políticas de Ciencia Abierta"]
    },
    {
      id: "all-3",
      organizationName: "Colectivo Independiente Hack-Academic-Libre",
      type: "independent_collective",
      description: "Red de estudiantes de postgrado y científicos rebeldes promoviendo el desmantelamiento de paywalls y la soberanía del software científico.",
      contactName: "Esteban 'Teo' Miranda",
      contactEmail: "teo@hack-academic.net",
      websiteUrl: "https://hack-academic.net",
      collaborationFocus: "Desarrollo del módulo de co-autoría en tiempo real en DIDAXIS e integraciones metodológicas.",
      status: "active",
      createdAt: "2026-06-22T09:15:00Z",
      proposedProjects: ["Traducción colaborativa de manuscritos en inglés", "Taller de cifrado y firmas digitales para certificar revisiones"]
    }
  ]
};

// Ensure data file exists or load it
function loadDB(): Database {
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(DEFAULT_DB, null, 2), "utf-8");
    return DEFAULT_DB;
  }
  try {
    const raw = fs.readFileSync(DATA_FILE, "utf-8");
    const db = JSON.parse(raw);
    if (!db.donations) {
      db.donations = DEFAULT_DB.donations;
    }
    if (!db.applications) {
      db.applications = DEFAULT_DB.applications;
    }
    if (!db.alliances) {
      db.alliances = DEFAULT_DB.alliances;
    }
    return db;
  } catch (e) {
    console.error("Error reading database file, resetting to default.", e);
    return DEFAULT_DB;
  }
}

function saveDB(db: Database) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2), "utf-8");
  } catch (e) {
    console.error("Error saving database file.", e);
  }
}

// REST endpoints
// 1. Articles
app.get("/api/articles", (req, res) => {
  const db = loadDB();
  const { category, type, query, status } = req.query;
  let list = db.articles;

  if (category) {
    list = list.filter(a => a.category === category);
  }
  if (type) {
    list = list.filter(a => a.type === type);
  }
  if (status) {
    list = list.filter(a => a.status === status);
  } else {
    // By default exclude drafts unless specified or requested
    list = list.filter(a => a.status !== "draft");
  }
  if (query) {
    const q = String(query).toLowerCase();
    list = list.filter(a => 
      a.title.toLowerCase().includes(q) || 
      a.abstract.toLowerCase().includes(q) ||
      a.authors.some(auth => auth.toLowerCase().includes(q))
    );
  }

  res.json(list);
});

app.get("/api/articles/:id", (req, res) => {
  const db = loadDB();
  const article = db.articles.find(a => a.id === req.params.id);
  if (!article) {
    return res.status(404).json({ error: "Artículo no encontrado" });
  }
  // Increment view count dynamically
  article.views += 1;
  saveDB(db);
  res.json(article);
});

app.post("/api/articles", (req, res) => {
  const db = loadDB();
  const { title, authors, abstract, content, category, type, epistemology, methodology, citations } = req.body;
  
  if (!title || !abstract || !category || !type) {
    return res.status(400).json({ error: "Campos requeridos faltantes" });
  }

  const newArticle: Article = {
    id: "art-" + Date.now(),
    title,
    authors: authors && authors.length ? authors : ["Investigador Independiente"],
    abstract,
    content: content || `# ${title}\n\nEscribe el contenido de tu artículo de investigación aquí...`,
    category,
    type,
    epistemology: epistemology || "No detallado",
    methodology: methodology || "No detallado",
    citations: citations || [],
    citedByCount: 0,
    status: "under_review", // By default new uploads enter Peer Review stage
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    views: 0,
    downloads: 0,
    altmetricScore: 10
  };

  // Update target articles citation counts if they are cited
  if (newArticle.citations && newArticle.citations.length) {
    newArticle.citations.forEach(citedId => {
      const citedArt = db.articles.find(a => a.id === citedId);
      if (citedArt) {
        citedArt.citedByCount += 1;
      }
    });
  }

  db.articles.push(newArticle);
  saveDB(db);
  res.status(201).json(newArticle);
});

app.put("/api/articles/:id", (req, res) => {
  const db = loadDB();
  const { title, abstract, content, category, type, epistemology, methodology, status } = req.body;
  const artIndex = db.articles.findIndex(a => a.id === req.params.id);
  if (artIndex === -1) {
    return res.status(404).json({ error: "Artículo no encontrado" });
  }

  const article = db.articles[artIndex];
  if (title) article.title = title;
  if (abstract) article.abstract = abstract;
  if (content) article.content = content;
  if (category) article.category = category;
  if (type) article.type = type;
  if (epistemology) article.epistemology = epistemology;
  if (methodology) article.methodology = methodology;
  if (status) article.status = status;
  article.updatedAt = new Date().toISOString();

  saveDB(db);
  res.json(article);
});

// Increment downloads & Altmetric dynamically
app.post("/api/articles/:id/download", (req, res) => {
  const db = loadDB();
  const article = db.articles.find(a => a.id === req.params.id);
  if (!article) {
    return res.status(404).json({ error: "Artículo no encontrado" });
  }
  article.downloads += 1;
  article.altmetricScore += 5; // A download boosts academic impact metrics
  saveDB(db);
  res.json({ success: true, downloads: article.downloads, altmetricScore: article.altmetricScore });
});

// 2. Peer Reviews
app.get("/api/articles/:id/reviews", (req, res) => {
  const db = loadDB();
  const reviews = db.reviews.filter(r => r.articleId === req.params.id);
  res.json(reviews);
});

app.post("/api/articles/:id/reviews", (req, res) => {
  const db = loadDB();
  const article = db.articles.find(a => a.id === req.params.id);
  if (!article) {
    return res.status(404).json({ error: "Artículo no encontrado" });
  }

  const { reviewerName, reviewerInstitution, originalityScore, rigorScore, methodologyScore, dataValidityScore, comments, recommendation } = req.body;

  if (!reviewerName || !originalityScore || !rigorScore || !methodologyScore || !dataValidityScore || !comments || !recommendation) {
    return res.status(400).json({ error: "Faltan métricas de revisión o comentarios" });
  }

  const newReview: PeerReview = {
    id: "rev-" + Date.now(),
    articleId: req.params.id,
    reviewerName,
    reviewerInstitution: reviewerInstitution || "Investigador Libre",
    originalityScore: Number(originalityScore),
    rigorScore: Number(rigorScore),
    methodologyScore: Number(methodologyScore),
    dataValidityScore: Number(dataValidityScore),
    comments,
    recommendation,
    createdAt: new Date().toISOString()
  };

  db.reviews.push(newReview);

  // Recalculate Altmetric and review-driven status
  article.altmetricScore += 15; // Structured peer reviews strongly boost scientific impact rating
  
  // Custom peer-review status rule:
  // If an article gets at least 2 reviews and average recommendation points are high, auto-accept.
  const articleReviews = db.reviews.filter(r => r.articleId === req.params.id);
  if (articleReviews.length >= 2 && article.status === "under_review") {
    const acceptCount = articleReviews.filter(r => r.recommendation === "accept").length;
    const rejectCount = articleReviews.filter(r => r.recommendation === "reject").length;
    if (acceptCount >= 2) {
      article.status = "accepted";
    } else if (rejectCount >= 2) {
      article.status = "rejected";
    }
  }

  saveDB(db);
  res.status(201).json(newReview);
});

// 3. Forums
app.get("/api/forums/:category", (req, res) => {
  const db = loadDB();
  const categoryThreads = db.threads.filter(t => t.category === req.params.category);
  // Sort threads by date descending
  categoryThreads.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  res.json(categoryThreads);
});

app.post("/api/forums/:category", (req, res) => {
  const db = loadDB();
  const { title, author, content } = req.body;
  if (!title || !author || !content) {
    return res.status(400).json({ error: "Falta título, autor o contenido" });
  }

  const newThread: ForumThread = {
    id: "thr-" + Date.now(),
    category: req.params.category,
    title,
    author,
    content,
    createdAt: new Date().toISOString(),
    repliesCount: 0,
    likes: 0,
    likedBy: []
  };

  db.threads.push(newThread);
  saveDB(db);
  res.status(201).json(newThread);
});

app.get("/api/forums/threads/:threadId/replies", (req, res) => {
  const db = loadDB();
  const threadReplies = db.replies.filter(r => r.threadId === req.params.threadId);
  res.json(threadReplies);
});

app.post("/api/forums/threads/:threadId/replies", (req, res) => {
  const db = loadDB();
  const { author, content } = req.body;
  if (!author || !content) {
    return res.status(400).json({ error: "Autor y contenido del mensaje son requeridos" });
  }

  const thread = db.threads.find(t => t.id === req.params.threadId);
  if (!thread) {
    return res.status(404).json({ error: "Hilo de discusión no encontrado" });
  }

  const newReply: ForumReply = {
    id: "rep-" + Date.now(),
    threadId: req.params.threadId,
    author,
    content,
    createdAt: new Date().toISOString()
  };

  db.replies.push(newReply);
  thread.repliesCount += 1;
  saveDB(db);

  res.status(201).json(newReply);
});

app.post("/api/forums/threads/:threadId/like", (req, res) => {
  const db = loadDB();
  const thread = db.threads.find(t => t.id === req.params.threadId);
  if (!thread) {
    return res.status(404).json({ error: "Hilo de discusión no encontrado" });
  }
  const { userIdentifier } = req.body;
  const userId = userIdentifier || "anonymous";

  if (!thread.likedBy) {
    thread.likedBy = [];
  }

  if (thread.likedBy.includes(userId)) {
    // Unlike
    thread.likedBy = thread.likedBy.filter(id => id !== userId);
    thread.likes = Math.max(0, thread.likes - 1);
  } else {
    // Like
    thread.likedBy.push(userId);
    thread.likes += 1;
  }

  saveDB(db);
  res.json({ likes: thread.likes, liked: thread.likedBy.includes(userId) });
});

// 4. Academic Events & Conferences
app.get("/api/events", (req, res) => {
  const db = loadDB();
  res.json(db.events);
});

app.post("/api/events", (req, res) => {
  const db = loadDB();
  const { title, organizer, description, date, location, category } = req.body;

  if (!title || !organizer || !description || !date || !location || !category) {
    return res.status(400).json({ error: "Faltan campos del evento científico" });
  }

  const newEvent: AcademicEvent = {
    id: "ev-" + Date.now(),
    title,
    organizer,
    description,
    date,
    location,
    category,
    attendeesCount: 0,
    attendees: [],
    createdAt: new Date().toISOString()
  };

  db.events.push(newEvent);
  saveDB(db);
  res.status(201).json(newEvent);
});

app.post("/api/events/:id/register", (req, res) => {
  const db = loadDB();
  const event = db.events.find(e => e.id === req.params.id);
  if (!event) {
    return res.status(404).json({ error: "Evento no encontrado" });
  }

  const { participantEmail } = req.body;
  if (!participantEmail) {
    return res.status(400).json({ error: "Email de participante requerido" });
  }

  if (!event.attendees) {
    event.attendees = [];
  }

  if (event.attendees.includes(participantEmail)) {
    return res.status(400).json({ error: "Ya estás registrado para este congreso científico" });
  }

  event.attendees.push(participantEmail);
  event.attendeesCount += 1;
  saveDB(db);

  res.json({ success: true, attendeesCount: event.attendeesCount, eventTitle: event.title });
});

// 5. Real-Time Collaboration Sessions
app.get("/api/collab/:articleId", (req, res) => {
  const db = loadDB();
  let session = db.collabSessions[req.params.articleId];
  if (!session) {
    const article = db.articles.find(a => a.id === req.params.articleId);
    // Create new session if none exists
    session = {
      articleId: req.params.articleId,
      content: article ? article.content : "",
      activeWriters: [],
      comments: [],
      lastSaved: new Date().toISOString()
    };
    db.collabSessions[req.params.articleId] = session;
    saveDB(db);
  }
  res.json(session);
});

// Polling synchronizer endpoint
app.post("/api/collab/:articleId/sync", (req, res) => {
  const db = loadDB();
  let session = db.collabSessions[req.params.articleId];
  if (!session) {
    session = {
      articleId: req.params.articleId,
      content: "",
      activeWriters: [],
      comments: [],
      lastSaved: new Date().toISOString()
    };
    db.collabSessions[req.params.articleId] = session;
  }

  const { userId, name, content, currentSection } = req.body;

  // Update content if user sent typed content
  if (content !== undefined && content !== null) {
    session.content = content;
    session.lastSaved = new Date().toISOString();

    // Also sync back to main article if the main article is a draft
    const mainArt = db.articles.find(a => a.id === req.params.articleId);
    if (mainArt && mainArt.status === "draft") {
      mainArt.content = content;
      mainArt.updatedAt = new Date().toISOString();
    }
  }

  // Update or insert active writer presence
  if (userId && name) {
    const existingWriterIndex = session.activeWriters.findIndex(w => w.id === userId);
    if (existingWriterIndex > -1) {
      session.activeWriters[existingWriterIndex].activeAt = new Date().toISOString();
      session.activeWriters[existingWriterIndex].section = currentSection || "introduction";
    } else {
      session.activeWriters.push({
        id: userId,
        name,
        activeAt: new Date().toISOString(),
        section: currentSection || "introduction"
      });
    }
  }

  // Prune inactive writers (idle > 12 seconds)
  const nowTime = Date.now();
  session.activeWriters = session.activeWriters.filter(w => {
    // Keep user's own session or any other sessions active within 12 seconds
    if (w.id === userId) return true;
    return (nowTime - new Date(w.activeAt).getTime()) < 12000;
  });

  // Inject a mock active peer co-author if nobody else is there, to simulate a lively interactive collaborative space!
  if (session.activeWriters.length <= 1) {
    const seedWriters = [
      { id: "writer-helena", name: "Dra. Helena Ruiz Castro", activeAt: new Date().toISOString(), section: "methodology" },
      { id: "writer-carlos", name: "Dr. Carlos Benavídez Silva", activeAt: new Date().toISOString(), section: "epistemology" }
    ];
    // Let's add them to the array to simulate live presence
    seedWriters.forEach(sw => {
      if (!session.activeWriters.find(aw => aw.id === sw.id)) {
        session.activeWriters.push(sw);
      }
    });
  }

  db.collabSessions[req.params.articleId] = session;
  saveDB(db);
  res.json(session);
});

// Collaborative annotations/comments endpoint
app.post("/api/collab/:articleId/comments", (req, res) => {
  const db = loadDB();
  const session = db.collabSessions[req.params.articleId];
  if (!session) {
    return res.status(404).json({ error: "Sesión de colaboración no activa" });
  }

  const { author, text, section } = req.body;
  if (!author || !text || !section) {
    return res.status(400).json({ error: "Faltan datos del comentario o sección" });
  }

  const newComment = {
    id: "com-" + Date.now(),
    author,
    text,
    section: section as 'abstract' | 'introduction' | 'methodology' | 'epistemology' | 'findings' | 'conclusions',
    createdAt: new Date().toISOString()
  };

  session.comments.push(newComment);
  db.collabSessions[req.params.articleId] = session;
  saveDB(db);

  res.status(201).json(newComment);
});

// 6. Impact Metrics & Co-citation Networks API
app.get("/api/metrics", (req, res) => {
  const db = loadDB();
  
  // Calculate top cited articles
  const topCited = [...db.articles]
    .sort((a, b) => b.citedByCount - a.citedByCount)
    .slice(0, 5)
    .map(a => ({ id: a.id, title: a.title, count: a.citedByCount }));

  // Calculate top read/viewed articles
  const topViewed = [...db.articles]
    .sort((a, b) => b.views - a.views)
    .slice(0, 5)
    .map(a => ({ id: a.id, title: a.title, views: a.views }));

  // Category statistics
  const categoryStats = MACRO_CATEGORIES.map(cat => {
    const catArts = db.articles.filter(a => a.category === cat);
    const totalViews = catArts.reduce((acc, a) => acc + a.views, 0);
    const totalCitations = catArts.reduce((acc, a) => acc + a.citedByCount, 0);
    return {
      name: cat,
      articleCount: catArts.length,
      views: totalViews,
      citations: totalCitations
    };
  });

  // Author metrics / h-index simulation
  // Map all authors and compile citations of their papers
  const authorCitationMap: Record<string, number[]> = {};
  db.articles.forEach(art => {
    art.authors.forEach(auth => {
      if (!authorCitationMap[auth]) {
        authorCitationMap[auth] = [];
      }
      authorCitationMap[auth].push(art.citedByCount);
    });
  });

  const authorMetrics = Object.keys(authorCitationMap).map(author => {
    const citations = authorCitationMap[author].sort((a, b) => b - a);
    
    // Calculate h-index: h papers with at least h citations
    let hIndex = 0;
    for (let i = 0; i < citations.length; i++) {
      if (citations[i] >= i + 1) {
        hIndex = i + 1;
      } else {
        break;
      }
    }

    const totalCitations = citations.reduce((sum, val) => sum + val, 0);

    return {
      author,
      papersCount: citations.length,
      totalCitations,
      hIndex
    };
  }).sort((a, b) => b.totalCitations - a.totalCitations);

  // Construct Cytoscape/D3 compatible network nodes and links representing Citation Maps
  const nodes = db.articles.map(art => ({
    id: art.id,
    label: art.title.substring(0, 30) + "...",
    category: art.category,
    citationsCount: art.citedByCount,
    author: art.authors[0]
  }));

  const links: { source: string; target: string }[] = [];
  db.articles.forEach(art => {
    art.citations.forEach(citedId => {
      // Check if target node exists
      if (db.articles.some(a => a.id === citedId)) {
        links.push({
          source: art.id, // who cites
          target: citedId // who is cited
        });
      }
    });
  });

  res.json({
    topCited,
    topViewed,
    categoryStats,
    authorMetrics,
    network: { nodes, links }
  });
});

// 7. Donations API Endpoints
app.get("/api/donations", (req, res) => {
  const db = loadDB();
  // Sort donations by date descending
  const donations = [...db.donations].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  res.json(donations);
});

app.post("/api/donate", (req, res) => {
  const db = loadDB();
  const { donorName, email, amount, currency, tier, method, message } = req.body;

  if (!donorName || !email || !amount || !currency || !tier || !method) {
    return res.status(400).json({ error: "Faltan campos obligatorios para procesar la donación." });
  }

  const newDonation: Donation = {
    id: "don-" + Date.now(),
    donorName,
    email,
    amount: Number(amount),
    currency,
    tier,
    method,
    message,
    createdAt: new Date().toISOString()
  };

  db.donations.push(newDonation);
  saveDB(db);

  res.status(201).json(newDonation);
});

// 8. Community Applications API Endpoints
app.get("/api/applications", (req, res) => {
  const db = loadDB();
  const applications = [...db.applications].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  res.json(applications);
});

app.post("/api/apply", (req, res) => {
  const db = loadDB();
  const { name, email, affiliation, degree, role, interestArea, motivation, orcid, links, skills } = req.body;

  if (!name || !email || !affiliation || !degree || !role || !interestArea || !motivation) {
    return res.status(400).json({ error: "Faltan campos obligatorios para enviar tu postulación." });
  }

  const newApplication: CommunityApplication = {
    id: "app-" + Date.now(),
    name,
    email,
    affiliation,
    degree,
    role,
    interestArea,
    motivation,
    orcid,
    links,
    skills: Array.isArray(skills) ? skills : [],
    createdAt: new Date().toISOString(),
    status: "pending"
  };

  db.applications.push(newApplication);
  saveDB(db);

  res.status(201).json(newApplication);
});

// 9. Alliances API Endpoints
app.get("/api/alliances", (req, res) => {
  const db = loadDB();
  const alliances = [...db.alliances].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  res.json(alliances);
});

app.post("/api/alliances", (req, res) => {
  const db = loadDB();
  const { organizationName, type, description, contactName, contactEmail, websiteUrl, collaborationFocus } = req.body;

  if (!organizationName || !type || !description || !contactName || !contactEmail || !collaborationFocus) {
    return res.status(400).json({ error: "Faltan campos requeridos para proponer la alianza estratégica." });
  }

  const newAlliance: Alliance = {
    id: "all-" + Date.now(),
    organizationName,
    type,
    description,
    contactName,
    contactEmail,
    websiteUrl: websiteUrl || undefined,
    collaborationFocus,
    status: "pending",
    createdAt: new Date().toISOString(),
    proposedProjects: []
  };

  db.alliances.push(newAlliance);
  saveDB(db);

  res.status(201).json(newAlliance);
});

app.post("/api/alliances/:id/projects", (req, res) => {
  const db = loadDB();
  const alliance = db.alliances.find(a => a.id === req.params.id);
  
  if (!alliance) {
    return res.status(404).json({ error: "Alianza no encontrada." });
  }

  const { projectTitle } = req.body;
  if (!projectTitle || !projectTitle.trim()) {
    return res.status(400).json({ error: "El título del proyecto es requerido." });
  }

  if (!alliance.proposedProjects) {
    alliance.proposedProjects = [];
  }

  alliance.proposedProjects.push(projectTitle.trim());
  
  // Also change status to active if it was pending since there is a concrete collaboration starting!
  if (alliance.status === "pending") {
    alliance.status = "active";
  }

  saveDB(db);
  res.status(201).json(alliance);
});

// Vite middleware configuration for serving the client-side SPA or production bundle
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[DIDAXIS BACKEND] Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
