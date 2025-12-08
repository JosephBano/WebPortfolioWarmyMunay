import { BlogCategoryBlock, BlogPost } from './blog.model';

export const BLOG_POSTS: BlogPost[] = [
  {
    title: 'Autocuidados diarios para tu salud íntima',
    excerpt:
      'Rutina sencilla para prevenir infecciones, cuidar tu microbiota vaginal y detectar alertas a tiempo.',
    slug: 'autocuidados-salud-intima',
    image: '/womens.jpg',
    category: 'salud-mujer',
    readTime: '6 min',
    featured: true,
    content: [
      'Tu zona íntima se protege sola con un pH y microbiota específica. Evita duchas vaginales, jabones perfumados o ropa muy ajustada que alteren ese equilibrio.',
      'Lava solo con agua o con un syndet suave, seca con toques y prioriza ropa interior de algodón. Si notas olor fuerte o flujo diferente, es señal para consultar.',
      'Incluye pausas activas si pasas muchas horas sentada para mejorar circulación pélvica y prevenir molestias.'
    ]
  },
  {
    title: 'Salud sexual segura y placentera',
    excerpt:
      'Prevención de ITS, consentimiento y placer informado para relaciones más seguras y disfrutes sin culpa.',
    slug: 'salud-sexual-segura',
    image: '/Slide2img.jpg',
    category: 'salud-sexual',
    readTime: '7 min',
    featured: true,
    content: [
      'El consentimiento informado y explícito es la base de cualquier encuentro. Asegura comunicación clara sobre límites y deseos.',
      'Usa barreras de protección (condón externo o interno) y antorales para sexo oral; combina con un método anticonceptivo si no deseas embarazo.',
      'Realiza chequeos periódicos de ITS según tu nivel de exposición y mantén tus vacunas de VPH y hepatitis B al día.'
    ]
  },
  {
    title: 'Planificación familiar realista para tu ritmo de vida',
    excerpt:
      'Opciones modernas, pros y contras, y cómo elegir un método anticonceptivo que se adapte a ti.',
    slug: 'planificacion-familiar-realista',
    image: '/Slide1img.jpg',
    category: 'salud-sexual',
    readTime: '8 min',
    featured: true,
    content: [
      'El mejor método es el que puedes usar de forma consistente. Evalúa tu rutina, tu tolerancia a hormonas y si prefieres opciones reversibles a largo plazo.',
      'DIU de cobre, DIU hormonal, implante subdérmico y píldoras tienen perfiles distintos. Revisa efectos esperados (sangrado, piel, ánimo) con tu profesional.',
      'Complementa con preservativo para protección contra ITS y controla tus chequeos anuales para ajustes.'
    ]
  },
  {
    title: 'Checklist prenatal para vivir el embarazo con calma',
    excerpt:
      'Señales de alarma, controles esenciales y hábitos que te mantienen segura en cada trimestre.',
    slug: 'checklist-prenatal',
    image: '/prenatal.jpg',
    category: 'cuidados-prenatales',
    readTime: '5 min',
    content: [
      'Controla tu presión, aumento de peso y movimientos fetales según semana. Si notas cefalea intensa, visión borrosa o hinchazón súbita, acude a evaluación.',
      'Mantén suplementos prescritos, hidratación adecuada y actividad física aprobada. Descansa de lado izquierdo para favorecer el retorno venoso.',
      'Ten a mano tu carnet prenatal y un plan de a quién llamar ante fiebre, sangrado o pérdida de líquido.'
    ]
  },
  {
    title: 'Postparto sin sobresaltos: cuidados que alivian',
    excerpt:
      'Descanso, cuidado de piso pélvico y lactancia sin dolor para disfrutar la llegada de tu bebé.',
    slug: 'postparto-sin-sobresaltos',
    image: '/postpartoimg.jpg',
    category: 'cuidados-postparto',
    readTime: '6 min',
    content: [
      'Prioriza el descanso en bloques cortos y acepta ayuda para tareas domésticas. Tu recuperación importa.',
      'Cuida tu piso pélvico con ejercicios guiados y evita cargas pesadas las primeras semanas. Aplica frío local si hay dolor o inflamación según indicación.',
      'Para lactancia: busca agarre profundo, coloca al bebé barriga con barriga y rompe el vacío antes de retirar. Si hay grietas o fiebre, consulta pronto.'
    ]
  },
  {
    title: 'Fuerza y bienestar después de los 50',
    excerpt:
      'Movilidad, salud ósea y salud sexual en la mujer mayor para seguir activa y con autonomía.',
    slug: 'bienestar-mujer-mayor',
    image: '/Slide3img.jpg',
    category: 'salud-mujer-mayor',
    readTime: '6 min',
    content: [
      'El entrenamiento de fuerza y el equilibrio reducen riesgo de caídas y mantienen masa ósea. Integra 2-3 sesiones semanales adaptadas a tu nivel.',
      'Cuida tu salud sexual: la sequedad vaginal es frecuente y tiene manejo. Pregunta por lubricantes adecuados o estrógeno local si aplica.',
      'Haz chequeos de presión, glucosa y perfil lipídico periódicos. El movimiento diario y la proteína suficiente son aliados clave.'
    ]
  }
];

export const BLOG_CATEGORIES: BlogCategoryBlock[] = [
  {
    key: 'salud-sexual',
    title: 'Salud sexual de la mujer',
    description: 'Placer, prevención y autonomía con información aterrizada.'
  },
  {
    key: 'cuidados-prenatales',
    title: 'Cuidados prenatales',
    description: 'Todo lo que necesitas para un embarazo seguro y acompañado.'
  },
  {
    key: 'cuidados-postparto',
    title: 'Cuidados postparto',
    description: 'Recuperación amable, lactancia y piso pélvico fuerte.'
  },
  {
    key: 'salud-mujer-mayor',
    title: 'Salud de la mujer mayor',
    description: 'Autonomía, energía y salud hormonal en esta nueva etapa.'
  }
];
