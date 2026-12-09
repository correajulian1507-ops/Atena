import {
  AcademicActivity,
  Competency,
  MultimediaResource,
} from '../types/academic';

export const SENA_COMPETENCIES: Competency[] = [
  {
    code: '210601014',
    shortName: 'Planeación Estratégica',
    fullName:
      'Proponer alternativas de solución que contribuyan al logro de los objetivos de acuerdo con el nivel de importancia y responsabilidad de las funciones asignadas.',
    instructor: 'María Fernanda Gómez',
    trimester: 5,
    totalHours: 180,
    coverImage: '/src/assets/images/sena_project_defense_1796644345294.jpg',
    rapSummary: 'Diagnóstico organizacional, matriz DOFA cruzada, KPIs y plan de acción.',
  },
  {
    code: '210601013',
    shortName: 'Gestión Contable y Financiera',
    fullName:
      'Contabilizar operaciones de acuerdo con las normas vigentes y las políticas organizacionales.',
    instructor: 'Carlos Eduardo Rojas',
    trimester: 5,
    totalHours: 220,
    coverImage: '/src/assets/images/financial_strategy_desk_1796644345950.jpg',
    rapSummary: 'Estados financieros NIIF Pymes, flujo de caja proyectado y punto de equilibrio.',
  },
  {
    code: '260101027',
    shortName: 'Dirección del Talento Humano',
    fullName:
      'Dirigir el talento humano según necesidades de la organización y normativa laboral vigente.',
    instructor: 'Lucía Ramírez Ortega',
    trimester: 4,
    totalHours: 160,
    coverImage: '/src/assets/images/talent_workshop_board_1796644346033.jpg',
    rapSummary: 'Manual de perfiles y funciones, plan de bienestar laboral e indicadores de clima.',
  },
  {
    code: '210101005',
    shortName: 'Logística e Inventarios',
    fullName:
      'Controlar los inventarios según indicadores de rotación y métodos de manejo establecidos.',
    instructor: 'Andrés Felipe Castro',
    trimester: 5,
    totalHours: 140,
    coverImage: '/src/assets/images/supply_logistics_model_1796644346487.jpg',
    rapSummary: 'Clasificación ABC, método PEPS/Promedio ponderado y kárdex sistematizado.',
  },
  {
    code: '210601001',
    shortName: 'Producción Documental GTC 185',
    fullName:
      'Producir los documentos que se originen de las funciones administrativas, siguiendo la norma técnica y la legislación vigente.',
    instructor: 'Diana Carolina Pardo',
    trimester: 3,
    totalHours: 120,
    rapSummary: 'Actas, cartas comerciales, circulares e informes ejecutivos bajo norma GTC 185.',
  },
  {
    code: '210601011',
    shortName: 'Investigación y Procesamiento de Datos',
    fullName:
      'Procesar la información de acuerdo con las requisiciones y parámetros establecidos por la empresa.',
    instructor: 'Jorge Iván Morales',
    trimester: 4,
    totalHours: 150,
    rapSummary: 'Instrumentos de recolección, tabulación estadística y tablero de hallazgos.',
  },
  {
    code: '240201500',
    shortName: 'Proyecto Formativo Integral',
    fullName:
      'Promover la interacción idónea consigo mismo, con los demás y con la naturaleza en los contextos laboral y social.',
    instructor: 'Equipo Ejecutor TGO',
    trimester: 6,
    totalHours: 240,
    coverImage: '/src/assets/images/sena_project_defense_1796644345294.jpg',
    rapSummary: 'Sustentación final ante comité evaluador de la unidad productiva.',
  },
];

export const INITIAL_ACTIVITIES: AcademicActivity[] = [
  {
    id: 'act-1',
    competencyCode: '210601014',
    title: 'Entrega Final: Plan Estratégico y Matriz DOFA Cruzada',
    deliverableType: 'Evidencia de Producto',
    platform: 'Zajuna',
    dueDate: '2026-12-09',
    dueTime: '23:59',
    estimatedHours: 8,
    status: 'en_curso',
    priority: 'alta',
    trimester: 5,
    checklist: [
      { id: 'c-101', text: 'Validar matrices MEFI y MEFE con datos de la pyme', done: true },
      { id: 'c-102', text: 'Formular 4 estrategias FO, FA, DO y DA medibles', done: true },
      { id: 'c-103', text: 'Exportar cronograma Gantt en PDF y subir a Zajuna', done: false },
    ],
    notes: [
      {
        id: 'n-101',
        title: 'Criterio clave de evaluación',
        content:
          'La instructora exige que cada estrategia del cruce DOFA incluya indicador KPI, responsable de área y meta porcentual trimestral.',
        category: 'rubrica',
        updatedAt: '2026-12-06',
        pinned: true,
      },
      {
        id: 'n-102',
        title: 'Norma de presentación',
        content:
          'Aplicar portada institucional SENA, tabla de contenido automática y citas en APA 7.ª edición.',
        category: 'normativa',
        updatedAt: '2026-12-05',
        pinned: false,
      },
    ],
    reminders: [
      {
        id: 'rem-101',
        activityId: 'act-1',
        label: 'Revisión final antes de cierre en Zajuna',
        triggerDate: '2026-12-08T18:00',
        leadDays: 1,
        acknowledged: false,
      },
    ],
  },
  {
    id: 'act-2',
    competencyCode: '210601013',
    title: 'Entrega Final: Flujo de Caja Proyectado y Punto de Equilibrio',
    deliverableType: 'Evidencia de Producto',
    platform: 'Zajuna',
    dueDate: '2026-12-11',
    dueTime: '20:00',
    estimatedHours: 10,
    status: 'pendiente',
    priority: 'alta',
    trimester: 5,
    checklist: [
      { id: 'c-201', text: 'Consolidar costos fijos, variables y nómina prestacional', done: true },
      { id: 'c-202', text: 'Calcular TIR, VPN y margen de contribución unitario', done: false },
      { id: 'c-203', text: 'Grabar explicación breve de sensibilidad financiera', done: false },
    ],
    notes: [
      {
        id: 'n-201',
        title: 'Fórmula de punto de equilibrio verificada',
        content:
          'PE (unidades) = Costos Fijos Totales / (Precio de Venta Unitario - Costo Variable Unitario). Adjuntar hoja formulada sin valores quemados.',
        category: 'tip',
        updatedAt: '2026-12-06',
        pinned: true,
      },
    ],
    reminders: [
      {
        id: 'rem-201',
        activityId: 'act-2',
        label: 'Validar fórmulas de Excel con el grupo GAES',
        triggerDate: '2026-12-10T15:00',
        leadDays: 1,
        acknowledged: false,
      },
    ],
  },
  {
    id: 'act-3',
    competencyCode: '210101005',
    title: 'Sustentación Práctica: Modelo ABC y Kárdex Sistematizado',
    deliverableType: 'Evidencia de Desempeño',
    platform: 'Ambiente SENA',
    dueDate: '2026-12-14',
    dueTime: '08:30',
    estimatedHours: 6,
    status: 'pendiente',
    priority: 'media',
    trimester: 5,
    checklist: [
      { id: 'c-301', text: 'Clasificar 45 referencias por porcentaje acumulado (80/15/5)', done: true },
      { id: 'c-302', text: 'Simular 12 movimientos de entrada y salida en método PEPS', done: false },
      { id: 'c-303', text: 'Preparar diapositivas de 5 minutos para sustentación', done: false },
    ],
    notes: [
      {
        id: 'n-301',
        title: 'Guion para preguntas del instructor',
        content:
          'Tener claro cómo afecta la rotación lenta de inventario categoría C al capital de trabajo neto operativo.',
        category: 'sustentacion',
        updatedAt: '2026-12-04',
        pinned: true,
      },
    ],
    reminders: [
      {
        id: 'rem-301',
        activityId: 'act-3',
        label: 'Ensayo de tiempos de exposición GAES 04',
        triggerDate: '2026-12-12T17:00',
        leadDays: 2,
        acknowledged: false,
      },
    ],
  },
  {
    id: 'act-4',
    competencyCode: '260101027',
    title: 'Entrega Final: Manual de Funciones y Plan de Inducción',
    deliverableType: 'Portafolio Digital',
    platform: 'Zajuna',
    dueDate: '2026-12-17',
    dueTime: '23:59',
    estimatedHours: 7,
    status: 'en_curso',
    priority: 'media',
    trimester: 4,
    checklist: [
      { id: 'c-401', text: 'Estandarizar 6 fichas de cargo con competencias conductuales', done: true },
      { id: 'c-402', text: 'Diseñar flujograma de onboarding de 15 días', done: true },
      { id: 'c-403', text: 'Incluir matriz de riesgos SG-SST básicos por cargo', done: false },
    ],
    notes: [
      {
        id: 'n-401',
        title: 'Enlace normativo obligatorio',
        content:
          'Referenciar Código Sustantivo del Trabajo y Decreto 1072 de 2015 en el apartado de responsabilidades SG-SST.',
        category: 'normativa',
        updatedAt: '2026-12-05',
        pinned: false,
      },
    ],
    reminders: [
      {
        id: 'rem-401',
        activityId: 'act-4',
        label: 'Revisar ortografía y firma digital del portafolio',
        triggerDate: '2026-12-16T10:00',
        leadDays: 1,
        acknowledged: false,
      },
    ],
  },
  {
    id: 'act-5',
    competencyCode: '240201500',
    title: 'Sustentación Final de Proyecto Formativo TGO Gestión Empresarial',
    deliverableType: 'Sustentación Final',
    platform: 'Ambiente SENA',
    dueDate: '2026-12-21',
    dueTime: '09:00',
    estimatedHours: 14,
    status: 'pendiente',
    priority: 'alta',
    trimester: 6,
    checklist: [
      { id: 'c-501', text: 'Integrar capítulos estratégico, talento humano, mercados y finanzas', done: false },
      { id: 'c-502', text: 'Preparar pitch ejecutivo de 12 minutos por integrantes del GAES', done: false },
      { id: 'c-503', text: 'Empaquetar anexos digitales y evidencias en carpeta comprimida', done: false },
    ],
    notes: [
      {
        id: 'n-501',
        title: 'Distribución de tiempos comité evaluador',
        content:
          '12 min de exposición continua + 8 min de preguntas técnicas sobre viabilidad financiera e impacto organizacional.',
        category: 'sustentacion',
        updatedAt: '2026-12-06',
        pinned: true,
      },
    ],
    reminders: [
      {
        id: 'rem-501',
        activityId: 'act-5',
        label: 'Simulacro general con presentación en proyector',
        triggerDate: '2026-12-18T14:00',
        leadDays: 3,
        acknowledged: false,
      },
    ],
  },
  {
    id: 'act-6',
    competencyCode: '210601001',
    title: 'Portafolio Documental Empresarial bajo Norma GTC 185',
    deliverableType: 'Portafolio Digital',
    platform: 'Territorium',
    dueDate: '2026-12-04',
    dueTime: '23:59',
    estimatedHours: 5,
    status: 'entregada',
    priority: 'baja',
    trimester: 3,
    checklist: [
      { id: 'c-601', text: 'Redactar acta de comité y memorando interno con márgenes GTC 185', done: true },
      { id: 'c-602', text: 'Validar código de radicación y tabla de retención', done: true },
    ],
    notes: [
      {
        id: 'n-601',
        title: 'Retroalimentación aprobada',
        content:
          'Evidencia aprobada en primer envío. Conservar archivo maestro para anexar al proyecto formativo final.',
        category: 'rubrica',
        updatedAt: '2026-12-05',
        pinned: false,
      },
    ],
    reminders: [],
  },
];

export const INITIAL_MEDIA: MultimediaResource[] = [
  {
    id: 'med-1',
    activityId: 'act-1',
    competencyCode: '210601014',
    title: 'Cápsula Interactiva: Cómo cruzar la Matriz DOFA con KPIs',
    description:
      'Secuencia guiada de 3 capítulos para convertir hallazgos internos y externos en estrategias medibles para la entrega final.',
    kind: 'video_capsula',
    durationLabel: '03:45',
    imageUrl: '/src/assets/images/sena_project_defense_1796644345294.jpg',
    createdAt: '2026-12-05',
    slides: [
      {
        heading: '01. Diagnóstico MEFI y MEFE',
        summary:
          'Pondera factores internos (Fortalezas/Debilidades) y externos (Oportunidades/Amenazas) asegurando que la suma de pesos sea exactamente 1.00.',
        keyFormula: 'Puntaje Ponderado = Peso (0.00 - 1.00) × Calificación (1 - 4)',
        durationSec: 6,
      },
      {
        heading: '02. Cruce Estratégico FO / FA / DO / DA',
        summary:
          'Relaciona cada fortaleza clave con una oportunidad del mercado para construir estrategias ofensivas (FO) orientadas a crecimiento.',
        keyFormula: 'F1 + O2 -> Expandir canal B2B local en 15% al trimestre',
        durationSec: 6,
      },
      {
        heading: '03. Tablero de Seguimiento',
        summary:
          'Asigna a cada estrategia un indicador de resultado, frecuencia de medición mensual y presupuesto proyectado.',
        keyFormula: 'Cumplimiento (%) = (Valor Alcanzado / Meta) × 100',
        durationSec: 6,
      },
    ],
  },
  {
    id: 'med-2',
    activityId: 'act-2',
    competencyCode: '210601013',
    title: 'Guía Visual: Estructura de Flujo de Caja y Punto de Equilibrio',
    description:
      'Esquema paso a paso para verificar el cuadre contable, el capital de trabajo y la viabilidad financiera antes de subir a Zajuna.',
    kind: 'guia_visual',
    durationLabel: '4 láminas',
    imageUrl: '/src/assets/images/financial_strategy_desk_1796644345950.jpg',
    createdAt: '2026-12-06',
    slides: [
      {
        heading: 'Lámina 1 · Estructura de Ingresos Operacionales',
        summary:
          'Proyecta unidades vendidas por estacionalidad mensual multiplicadas por precio unitario neto antes de IVA.',
        keyFormula: 'Ingreso Mensual = Unidades Proyectadas × Precio Unitario',
        durationSec: 5,
      },
      {
        heading: 'Lámina 2 · Carga Prestacional y Costos Fijos',
        summary:
          'Recuerda incluir factor prestacional (~52% sobre salario base en Colombia) dentro de la nómina administrativa y operativa.',
        keyFormula: 'Costo Real Nómina = Salario Base + Auxilio + Aportes & Prestaciones',
        durationSec: 5,
      },
      {
        heading: 'Lámina 3 · Punto de Equilibrio Operativo',
        summary:
          'Determina el volumen mínimo de ventas mensual para cubrir costos totales sin generar pérdida ni utilidad.',
        keyFormula: 'PE = Costos Fijos / (Precio Venta - Costo Variable Unit.)',
        durationSec: 5,
      },
      {
        heading: 'Lámina 4 · Flujo de Caja Libre y VPN',
        summary:
          'Descuenta los flujos netos futuros a la TIO (Tasa Interna de Oportunidad) para demostrar que el VPN > 0.',
        keyFormula: 'VPN = Σ [Flujo_t / (1 + TIO)^t] - Inversión Inicial',
        durationSec: 5,
      },
    ],
  },
  {
    id: 'med-3',
    activityId: 'act-5',
    competencyCode: '240201500',
    title: 'Audio-Nota de Repaso: Guion Pitch de Sustentación (GAES)',
    description:
      'Resumen hablado con estructura recomendada para defender el proyecto productivo en 12 minutos ante instructores SENA.',
    kind: 'audio_nota',
    durationLabel: '02:15',
    imageUrl: '/src/assets/images/talent_workshop_board_1796644346033.jpg',
    createdAt: '2026-12-06',
    audioTranscript:
      'Buenos días instructores y comité evaluador. Nuestro proyecto formativo responde a la problemática de baja rotación y control documental en la unidad productiva analizada. Durante los primeros cuatro minutos presentamos el diagnóstico DOFA y la propuesta de valor; posteriormente detallamos el manual de funciones por competencias, la optimización de inventario ABC que reduce costos de almacenamiento en un catorce por ciento, y cerramos con el flujo de caja proyectado a cinco años que valida una tasa interna de retorno superior a la tasa de oportunidad.',
  },
  {
    id: 'med-4',
    activityId: 'act-3',
    competencyCode: '210101005',
    title: 'Cápsula Práctica: Clasificación ABC de Inventarios',
    description:
      'Explicación visual del principio de Pareto 80/20 aplicado al control de existencias y stock de seguridad.',
    kind: 'video_capsula',
    durationLabel: '02:50',
    imageUrl: '/src/assets/images/supply_logistics_model_1796644346487.jpg',
    createdAt: '2026-12-04',
    slides: [
      {
        heading: '01. Valorización de Consumo Anual',
        summary:
          'Multiplica la demanda anual de cada SKU por su costo unitario promedio y ordena de mayor a menor.',
        keyFormula: 'Consumo Valorizado = Demanda Anual × Costo Unitario',
        durationSec: 5,
      },
      {
        heading: '02. Segmentación A, B y C',
        summary:
          'Zona A (~80% del valor, 20% ítems): conteo cíclico semanal. Zona B (~15%): mensual. Zona C (~5%): control trimestral.',
        keyFormula: 'Stock Seguridad = (Demanda Máx - Demanda Prom) × Lead Time',
        durationSec: 5,
      },
    ],
  },
];
