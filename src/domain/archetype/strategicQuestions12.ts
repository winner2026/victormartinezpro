export interface StrategicQuestionOption {
  id: string;
  label: string;
  color: string;
}

export interface StrategicQuestion {
  id: string;
  title: string;
  subtitle: string;
  options: StrategicQuestionOption[];
}

// 12 PREGUNTAS ESTRATÉGICAS DE PERFILAMIENTO COMUNICACIONAL (EXCLUSIVO STARTER)
export const STRATEGIC_QUESTIONS_12: StrategicQuestion[] = [
  {
    id: "objective",
    title: "¿Cuál es tu meta principal al comunicarte?",
    subtitle: "Define la dirección de tu programa de entrenamiento",
    options: [
      { id: "liderazgo", label: "Proyectar autoridad indiscutible y liderazgo natural", color: "#06b6d4" },
      { id: "ventas", label: "Vender, negociar y cerrar acuerdos de alto valor", color: "#06b6d4" },
      { id: "confianza", label: "Transmitir seguridad absoluta y cautivar en presentaciones", color: "#06b6d4" },
      { id: "claridad", label: "Expresar mis ideas con total claridad sin dudar ni trabarme", color: "#06b6d4" },
    ],
  },
  {
    id: "profession",
    title: "¿Cuál es tu rol o actividad principal?",
    subtitle: "Adaptaremos el contexto de práctica a tu ecosistema profesional",
    options: [
      { id: "direccion", label: "Director, CEO, Gerente o Líder de equipos", color: "#0ea5e9" },
      { id: "comercial", label: "Vendedor, Asesor Comercial o Emprendedor", color: "#0ea5e9" },
      { id: "consultoria", label: "Consultor, Docente, Abogado o Profesional técnico", color: "#0ea5e9" },
      { id: "creador", label: "Conferencista, Creador de contenido o Comunicador", color: "#0ea5e9" },
    ],
  },
  {
    id: "cost",
    title: "¿Qué impacto ha tenido la inseguridad al hablar en tu carrera?",
    subtitle: "Identificamos el costo real de oportunidad para priorizar tu avance",
    options: [
      { id: "ventas_perdidas", label: "Perder oportunidades comerciales o clientes valiosos", color: "#3b82f6" },
      { id: "freno_laboral", label: "Frenar ascensos o puestos de mayor reconocimiento", color: "#3b82f6" },
      { id: "baja_presencia", label: "Sentirme invisible o poco escuchado en reuniones", color: "#3b82f6" },
      { id: "ansiedad_previa", label: "Estrés y desgaste emocional antes de cada intervención", color: "#3b82f6" },
    ],
  },
  {
    id: "fearSymptom",
    title: "Bajo presión o tensión, ¿qué síntoma físico experimentas?",
    subtitle: "Diagnóstico de la respuesta física frente al estrés comunicativo",
    options: [
      { id: "temblor", label: "Mi voz tiembla, se apaga o sale fina y sin fuerza", color: "#6366f1" },
      { id: "mente_blanco", label: "Me quedo en blanco y pierdo el hilo de mis ideas", color: "#6366f1" },
      { id: "nudo_garganta", label: "Tensión en el cuello, garganta seca y falta de aire", color: "#6366f1" },
      { id: "aceleracion", label: "Hablo a toda velocidad intentando terminar cuanto antes", color: "#6366f1" },
    ],
  },
  {
    id: "speakingPace",
    title: "¿Cómo describirías la velocidad de tu discurso habitual?",
    subtitle: "Calibración de ritmo y pausas",
    options: [
      { id: "demasiado_rapido", label: "Muy acelerado: las palabras se atropellan", color: "#8b5cf6" },
      { id: "monotono_plano", label: "Monótono y plano: me cuesta variar los matices", color: "#8b5cf6" },
      { id: "pausas_incomodas", label: "Irregular: pausas incómodas donde no sé cómo seguir", color: "#8b5cf6" },
      { id: "variable_ansioso", label: "Arranco pausado pero me acelero si siento presión", color: "#8b5cf6" },
    ],
  },
  {
    id: "fillerWords",
    title: "¿Qué tan frecuente es el uso de muletillas en tu habla?",
    subtitle: "Frecuencia de pausas verbales ('ehhh', 'este', 'o sea')",
    options: [
      { id: "muy_frecuente", label: "Constante: lleno casi cada silencio con muletillas", color: "#a855f7" },
      { id: "ante_preguntas", label: "Aparecen cuando me hacen preguntas imprevistas", color: "#a855f7" },
      { id: "ocasional_rigido", label: "Poco frecuente, pero me pongo muy rígido al evitarlas", color: "#a855f7" },
      { id: "quiero_pulir", label: "Quiero erradicarlas por completo para sonar impecable", color: "#a855f7" },
    ],
  },
  {
    id: "highStakesScenario",
    title: "¿En qué escenario necesitas que tu voz tenga máximo peso?",
    subtitle: "Foco contextual del entrenamiento de proyección y presencia",
    options: [
      { id: "juntas_directivas", label: "Reuniones de directorio, comités o con socios clave", color: "#d946ef" },
      { id: "negociacion_1a1", label: "Reuniones 1 a 1 de venta, negociación y cierre", color: "#d946ef" },
      { id: "auditorios_eventos", label: "Discursos, conferencias o eventos frente al público", color: "#d946ef" },
      { id: "videos_camaras", label: "Cámaras, videos digitales, webinars o entrevistas", color: "#d946ef" },
    ],
  },
  {
    id: "impromptuAbility",
    title: "¿Cómo reaccionas cuando debes responder sin preparación?",
    subtitle: "Capacidad de estructuración e improvisación",
    options: [
      { id: "bloqueo_total", label: "Me bloqueo si no tengo una estructura previamente escrita", color: "#ec4899" },
      { id: "rodeos_largos", label: "Doy rodeos interminables antes de llegar a la idea", color: "#ec4899" },
      { id: "correcto_sin_brillo", label: "Respondo bien pero siento que carece de fuerza o impacto", color: "#ec4899" },
      { id: "falta_precision", label: "Tengo la idea clara pero me faltan las palabras precisas", color: "#ec4899" },
    ],
  },
  {
    id: "vocalTone",
    title: "¿Cómo percibes el timbre y proyección de tu voz hoy?",
    subtitle: "Autopercepción de proyección y firmeza vocal",
    options: [
      { id: "debil_apagada", label: "Voz baja o apagada: con frecuencia me piden repetir", color: "#f43f5e" },
      { id: "aguda_tensa", label: "Tono agudo o nasal que resta peso a mis argumentos", color: "#f43f5e" },
      { id: "aceptable_sin_peso", label: "Aceptable, pero le falta esa profundidad que impone respeto", color: "#f43f5e" },
      { id: "aspiracion_grave", label: "Busco una resonancia grave, firme y magnética", color: "#f43f5e" },
    ],
  },
  {
    id: "audienceSize",
    title: "¿A qué volumen de audiencia te enfrentas regularmente?",
    subtitle: "Calibración del nivel de proyección requerido",
    options: [
      { id: "pequeno_1_5", label: "Equipos pequeños o reuniones reducidas (1 a 5 personas)", color: "#ef4444" },
      { id: "mediano_10_50", label: "Grupos de trabajo o clientes medianos (10 a 50 personas)", color: "#ef4444" },
      { id: "masivo_50_mas", label: "Grandes auditorios o eventos masivos (más de 50 personas)", color: "#ef4444" },
      { id: "audiencias_digitales", label: "Audiencias virtuales en remoto y grabaciones digitales", color: "#ef4444" },
    ],
  },
  {
    id: "urgency",
    title: "¿Qué tan urgente es para ti transformar tu comunicación?",
    subtitle: "Prioridad temporal para organizar tu plan de 4 semanas",
    options: [
      { id: "critica_inmediata", label: "Crítica: tengo presentaciones o retos decisivos este mes", color: "#f97316" },
      { id: "alta_trimestre", label: "Prioridad alta: quiero cambiar mi nivel profesional este año", color: "#f97316" },
      { id: "habilidad_vida", label: "Estratégica: considero la voz mi activo más importante", color: "#f97316" },
      { id: "diagnostico_inicial", label: "Exploratoria: quiero conocer mi evolución vocal paso a paso", color: "#f97316" },
    ],
  },
  {
    id: "archetypeVector",
    title: "Al consolidar tu voz, ¿cuál es tu arquetipo aspiracional?",
    subtitle: "Estilo comunicacional al que deseas proyectarte (independiente de tu medición acústica)",
    options: [
      { id: "lider_magnetico", label: "Líder Magnético: autoridad serena que inspira respeto natural", color: "#10b981" },
      { id: "comandante_estrategico", label: "Comandante Estratégico: firmeza ejecutiva para alta tensión", color: "#0ea5e9" },
      { id: "persuasor_estrategico", label: "Persuasor de Alto Cierre: convicción comercial y cierre de acuerdos", color: "#f59e0b" },
      { id: "orador_apasionado", label: "Orador Visionario: energía vibrante que conmueve y moviliza", color: "#8b5cf6" },
      { id: "comunicador_cristalino", label: "Comunicador Cristalino: articulación impecable y concisa", color: "#06b6d4" },
      { id: "ancla_neurovocal", label: "Ancla de Calma Neuro-Vocal: aplomo y control frente al nerviosismo", color: "#ec4899" },
      { id: "autoridad_analitica", label: "Autoridad Analítica: solvencia técnica y rigor argumental", color: "#3b82f6" },
      { id: "resonador_empatico", label: "Resonador de Conexión Empática: calidez vocal que genera confianza", color: "#f97316" },
    ],
  },
];
