import { BlogCategoryBlock, BlogPost } from './blog.model';

// Nuevos posts generados
export const BLOG_POSTS: BlogPost[] = [
  // ============================================
  // 1. SALUD SEXUAL Y REPRODUCTIVA
  // ============================================

  {
    title: 'Cómo entender tu ciclo menstrual sin confusiones',
    excerpt:
      'Aprende a identificar tus fases, síntomas normales y señales que pueden indicar un desbalance hormonal.',
    image: '/womens.jpg',
    categories: ['salud-sexual-reproductiva'],
    readTime: '7 min',
    publishedAt: '2024-11-22',
    featured: true,
    content: [
      'El ciclo menstrual es un proceso coordinado por hormonas que regulan la ovulación y el endometrio. Consta de tres fases principales: folicular, ovulatoria y lútea.',
      'Registrar tus ciclos permite anticipar cambios de ánimo, apetito, energía y fertilidad. Aplicaciones o calendarios ayudan a detectar patrones.',
      'Si presentas ciclos muy irregulares, sangrados abundantes o dolor incapacitante, consulta a un profesional para descartar trastornos hormonales o uterinos.'
    ]
  },
  {
    title: 'Métodos anticonceptivos modernos: cómo elegir uno para ti',
    excerpt:
      'Ventajas, desventajas y puntos clave para seleccionar un método seguro y compatible con tu estilo de vida.',
    image: '/Slide1img.jpg',
    categories: ['salud-sexual-reproductiva'],
    readTime: '8 min',
    publishedAt: '2024-11-19',
    content: [
      'Los anticonceptivos modernos incluyen opciones hormonales y no hormonales. Entre los más efectivos están el DIU, el implante y los métodos combinados.',
      'La elección depende de tu historial de salud, tolerancia a hormonas, preferencias de manejo y deseo reproductivo futuro.',
      'Preservativos externos o internos siguen siendo esenciales para la prevención de ITS, incluso cuando usas otro método anticonceptivo.'
    ]
  },
  {
    title: 'ITS más frecuentes en mujeres: síntomas y prevención',
    excerpt:
      'Conoce las infecciones más comunes, cómo detectarlas a tiempo y cuáles son prevenibles con vacunas.',
    image: '/Slide2img.jpg',
    categories: ['salud-sexual-reproductiva'],
    readTime: '6 min',
    publishedAt: '2024-11-15',
    featured: true,
    content: [
      'Entre las ITS más comunes en mujeres están clamidia, gonorrea, VPH y tricomoniasis. Algunas pueden ser asintomáticas durante meses.',
      'El diagnóstico oportuno mediante pruebas específicas evita complicaciones como enfermedad pélvica inflamatoria e infertilidad.',
      'Vacunas como VPH y hepatitis B reducen significativamente el riesgo. El uso de barreras de protección sigue siendo la estrategia más efectiva.'
    ]
  },

  // ============================================
  // 2. EMBARAZO Y CUIDADO PRENATAL
  // ============================================

  {
    title: 'Primer trimestre: qué esperar y cómo prepararte',
    excerpt:
      'Cambios normales, estudios iniciales y hábitos esenciales para comenzar tu embarazo con seguridad.',
    image: '/prenatal.jpg',
    categories: ['embarazo-prenatal'],
    readTime: '7 min',
    publishedAt: '2024-11-10',
    content: [
      'Durante el primer trimestre ocurren los cambios fundamentales del desarrollo embrionario. Náuseas, sueño y sensibilidad mamaria son comunes.',
      'Los controles iniciales incluyen confirmación ecográfica, grupo sanguíneo, hemograma y análisis de infecciones como VIH y sífilis.',
      'Prioriza hidratación, suplementación indicada (como ácido fólico) y evita automedicarte. El descanso adecuado ayuda a manejar la fatiga.'
    ]
  },
  {
    title: 'Signos de alarma durante el embarazo: cuándo consultar',
    excerpt:
      'Reconoce los síntomas que requieren atención inmediata para proteger tu bienestar y el de tu bebé.',
    image: '/prenatal.jpg',
    categories: ['embarazo-prenatal'],
    readTime: '6 min',
    publishedAt: '2024-11-08',
    content: [
      'Algunos signos que requieren consulta urgente incluyen sangrado vaginal, dolor abdominal intenso, pérdida de líquido, fiebre o disminución de movimientos fetales.',
      'La preeclampsia puede manifestarse con cefalea, visión borrosa e hinchazón repentina. No esperes a que los síntomas avancen.',
      'Ante cualquier duda o cambio inesperado, es mejor consultar precozmente. La atención oportuna disminuye complicaciones maternas y fetales.'
    ]
  },
  {
    title: 'Nutrición segura durante el embarazo: qué priorizar',
    excerpt:
      'Alimentos recomendados, riesgos comunes y cómo mantener una nutrición equilibrada para ti y tu bebé.',
    image: '/prenatal.jpg',
    categories: ['embarazo-prenatal'],
    readTime: '8 min',
    publishedAt: '2024-11-06',
    content: [
      'Una alimentación adecuada favorece el crecimiento fetal y previene anemia y complicaciones como diabetes gestacional.',
      'Incluye proteínas de buena calidad, frutas, vegetales, cereales integrales y grasas saludables. Evita alimentos crudos, pescados de alto mercurio y quesos no pasteurizados.',
      'Divide tus comidas en porciones pequeñas si hay náuseas o acidez. Mantén una correcta hidratación y sigue los suplementos prescritos.'
    ]
  },

  // ============================================
  // 3. POSTPARTO Y LACTANCIA
  // ============================================

  {
    title: 'Primeras semanas de lactancia: lo que nadie te explica',
    excerpt:
      'Agarre correcto, mitos comunes y cómo evitar dolor en los pezones desde el inicio.',
    image: '/postpartoimg.jpg',
    categories: ['postparto-lactancia'],
    readTime: '7 min',
    publishedAt: '2024-10-30',
    content: [
      'Las primeras semanas son de aprendizaje tanto para el bebé como para la madre. Un agarre profundo previene grietas y facilita un vaciado eficiente.',
      'La producción de leche funciona por oferta y demanda: mientras más succione el bebé, más leche producirás. Evita horarios rígidos.',
      'Si hay dolor persistente, fiebre o enrojecimiento del pecho, consulta para descartar mastitis o dificultades de agarre.'
    ]
  },
  {
    title: 'Recuperación física del posparto: pasos realistas',
    excerpt:
      'Cambios esperados, señales de alerta y cómo apoyar a tu piso pélvico durante las primeras semanas.',
    image: '/postpartoimg.jpg',
    categories: ['postparto-lactancia'],
    readTime: '6 min',
    publishedAt: '2024-10-25',
    content: [
      'El útero regresa gradualmente a su tamaño. Es normal notar sangrado que disminuye con los días. Evita ejercicios de alto impacto las primeras semanas.',
      'El piso pélvico puede quedar sensible; ejercicios guiados ayudan a prevenir incontinencia y dolor durante relaciones sexuales.',
      'Si presentas sangrado abundante, fiebre o dolor intenso, acude a evaluación ginecológica.'
    ]
  },
  {
    title: 'Salud mental posparto: comprender las emociones',
    excerpt:
      'Diferencia entre tristeza posparto, ansiedad y depresión posparto, y cuándo pedir apoyo.',
    image: '/postpartoimg.jpg',
    categories: ['postparto-lactancia'],
    readTime: '8 min',
    publishedAt: '2024-10-22',
    content: [
      'La tristeza posparto es común y suele mejorar en pocos días, pero la depresión posparto requiere atención profesional.',
      'Cambios hormonales, falta de sueño y nuevas responsabilidades pueden generar ansiedad. Hablarlo ayuda a normalizar la experiencia.',
      'Pedir apoyo temprano mejora el pronóstico. No estás sola, y buscar ayuda es un acto de fortaleza.'
    ]
  },
  // ============================================
  // 4. GINECOLOGÍA PREVENTIVA
  // ============================================

  {
    title: 'Papanicolaou y VPH: por qué son esenciales en tu prevención',
    excerpt:
      'Frecuencia recomendada, cómo se realiza y qué significan los resultados para tu salud.',
    image: '/womens.jpg',
    categories: ['ginecologia-preventiva'],
    readTime: '7 min',
    publishedAt: '2024-11-03',
    featured: true,
    content: [
      'El Papanicolaou permite detectar cambios celulares del cuello uterino antes de que se conviertan en lesiones graves. Es una de las herramientas más eficaces en prevención del cáncer cervicouterino.',
      'En mujeres entre 21 y 65 años, se recomienda realizarlo cada 3 años, o cada 5 si se combina con prueba de VPH según las guías actuales.',
      'Resultados anormales no implican cáncer; suelen indicar cambios leves que requieren control o colposcopía. La detección temprana salva vidas.'
    ]
  },
  {
    title: 'Flujo vaginal: lo normal, lo que no y cuándo consultar',
    excerpt:
      'Aprende a identificar variaciones normales según tu ciclo y señales que pueden indicar infección.',
    image: '/Slide1img.jpg',
    categories: ['ginecologia-preventiva'],
    readTime: '6 min',
    publishedAt: '2024-11-01',
    content: [
      'El flujo vaginal normal varía en cantidad y consistencia según la fase menstrual. Puede ser transparente, blanco o ligeramente amarillento sin olor fuerte.',
      'Olores intensos, picazón, ardor o color verde-gris pueden indicar infección por hongos, bacterias o ITS. El diagnóstico y manejo dependen de la causa, por lo que no se recomienda automedicación.',
      'Mantener una adecuada higiene externa y evitar duchas vaginales ayuda a conservar la microbiota saludable.'
    ]
  },
  {
    title: 'Autoexploración mamaria: cómo hacerla correctamente',
    excerpt:
      'Guía paso a paso para conocer tus mamas y detectar cambios importantes a tiempo.',
    image: '/Slide2img.jpg',
    categories: ['ginecologia-preventiva'],
    readTime: '6 min',
    publishedAt: '2024-10-29',
    content: [
      'La autoexploración mamaria no reemplaza la mamografía, pero te ayuda a familiarizarte con la textura normal de tus mamas y detectar cambios nuevos.',
      'Se recomienda realizarla una vez al mes, preferiblemente una semana después de la menstruación, cuando el tejido está menos sensible.',
      'Consulta si notas bultos persistentes, cambios de piel, secreción anormal o hundimientos. Detectar cambios tempranos permite diagnósticos más oportunos.'
    ]
  },

  // ============================================
  // 5. MENOPAUSIA Y CLIMATERIO
  // ============================================

  {
    title: 'Perimenopausia: primeros signos y cómo manejarlos',
    excerpt:
      'Entiende esta transición hormonal y adopta estrategias que disminuyen molestias como sofocos y cambios de ánimo.',
    image: '/Slide3img.jpg',
    categories: ['menopausia-climaterio'],
    readTime: '7 min',
    publishedAt: '2024-10-27',
    content: [
      'La perimenopausia es el periodo previo a la menopausia en el que las hormonas fluctúan de manera irregular. Puedes experimentar cambios en el ciclo, sofocos, irritabilidad o insomnio.',
      'Estrategias como actividad física regular, técnicas de relajación y una dieta rica en calcio y vitamina D ayudan a sobrellevar los síntomas.',
      'Si los síntomas afectan tu calidad de vida, existen opciones terapéuticas como estrógeno local, tratamiento hormonal o no hormonal, según tu historia clínica.'
    ]
  },
  {
    title: 'Cambios en la sexualidad durante la menopausia',
    excerpt:
      'Sequedad vaginal, deseo fluctuante y cómo mantener una vida sexual plena y cómoda.',
    image: '/womens.jpg',
    categories: ['menopausia-climaterio'],
    readTime: '6 min',
    publishedAt: '2024-10-25',
    content: [
      'La disminución de estrógeno puede causar sequedad vaginal, dolor en las relaciones y cambios en el deseo sexual. Estos síntomas son comunes y tienen manejo.',
      'El uso de lubricantes a base de agua o silicona alivia molestias. El estrógeno vaginal local es una opción segura y eficaz en muchas mujeres.',
      'La comunicación con la pareja y la consulta profesional ayudan a mantener una vida sexual satisfactoria y libre de dolor.'
    ]
  },
  {
    title: 'Salud ósea después de los 45: prevención de osteoporosis',
    excerpt:
      'Ejercicio, nutrición y estrategias médicas para proteger tus huesos en esta etapa.',
    image: '/Slide1img.jpg',
    categories: ['menopausia-climaterio'],
    readTime: '7 min',
    publishedAt: '2024-10-22',
    content: [
      'Después de la menopausia, la disminución de estrógenos acelera la pérdida ósea. La osteoporosis aumenta el riesgo de fracturas, especialmente en cadera y columna.',
      'El entrenamiento de fuerza, caminar regularmente y ejercicios de equilibrio reducen el riesgo. Consumir calcio, vitamina D y proteínas adecuadas es fundamental.',
      'Una densitometría ósea orienta la necesidad de tratamientos preventivos o terapéuticos según el nivel de riesgo.'
    ]
  },

  // ============================================
  // 6. ECOGRAFÍA Y DIAGNÓSTICO
  // ============================================

  {
    title: 'Ecografía transvaginal: qué detecta y por qué se indica',
    excerpt:
      'Un examen clave para evaluar útero, ovarios y salud reproductiva con precisión.',
    image: '/prenatal.jpg',
    categories: ['ecografia-diagnostica'],
    readTime: '6 min',
    publishedAt: '2024-10-20',
    content: [
      'La ecografía transvaginal ofrece imágenes detalladas del útero, endometrio y ovarios. Se utiliza para evaluar sangrados anormales, quistes ováricos, miomas y control de dispositivos como el DIU.',
      'Es un procedimiento seguro, no doloroso y permite diagnósticos tempranos de patologías ginecológicas.',
      'No requiere preparación especial, aunque a veces se recomienda vejiga vacía para mayor comodidad.'
    ]
  },
  {
    title: 'Ecografía Doppler en embarazo: qué información aporta',
    excerpt:
      'Evalúa la circulación entre madre, placenta y bebé, clave en embarazos de riesgo.',
    image: '/prenatal.jpg',
    categories: ['ecografia-diagnostica'],
    readTime: '7 min',
    publishedAt: '2024-10-18',
    content: [
      'El Doppler permite medir el flujo sanguíneo en arterias uterinas, umbilicales y cerebrales del feto. Es especialmente útil en casos de crecimiento fetal restringido o sospecha de preeclampsia.',
      'No representa riesgo para madre o bebé y complementa las ecografías convencionales.',
      'La interpretación siempre debe realizarla un profesional capacitado debido a su relevancia clínica.'
    ]
  },
  {
    title: 'Ecografía mamaria: cuándo es necesaria',
    excerpt:
      'Una herramienta útil para evaluar tejido mamario, especialmente en mujeres jóvenes.',
    image: '/Slide2img.jpg',
    categories: ['ecografia-diagnostica'],
    readTime: '6 min',
    publishedAt: '2024-10-15',
    content: [
      'La ecografía mamaria es ideal para estudiar nódulos palpables, mamas densas o complementar una mamografía. No utiliza radiación.',
      'Ayuda a diferenciar entre quistes y lesiones sólidas, y guía procedimientos como biopsias.',
      'En mujeres menores de 40 años suele ser el estudio inicial ante un hallazgo sospechoso.'
    ]
  },

  // ============================================
  // 7. BIENESTAR INTEGRAL DE LA MUJER
  // ============================================

  {
    title: 'Cómo mejorar tu energía diaria sin recurrir a estimulantes',
    excerpt:
      'Estrategias sostenibles para equilibrar sueño, alimentación y salud emocional.',
    image: '/womens.jpg',
    categories: ['bienestar-integral-mujer'],
    readTime: '6 min',
    publishedAt: '2024-10-12',
    content: [
      'La fatiga femenina suele relacionarse con sobrecarga mental, déficit de sueño y hábitos alimentarios irregulares. Ajustar estos factores mejora significativamente la energía.',
      'Consumir proteínas en cada comida, hidratarse y evitar picos de azúcar estabiliza el nivel energético.',
      'La actividad física suave y constante reduce estrés y mejora oxigenación tisular.'
    ]
  },
  {
    title: 'Salud emocional femenina: cuándo pedir ayuda',
    excerpt:
      'Ansiedad, estrés y señales de que tu bienestar mental necesita acompañamiento profesional.',
    image: '/Slide3img.jpg',
    categories: ['bienestar-integral-mujer'],
    readTime: '7 min',
    publishedAt: '2024-10-10',
    content: [
      'Las mujeres suelen asumir múltiples roles simultáneos, lo que incrementa el riesgo de ansiedad y agotamiento emocional.',
      'Señales como llanto frecuente, irritabilidad, insomnio o sensación de desconexión pueden indicar que necesitas apoyo.',
      'Terapia psicológica, redes de apoyo y técnicas de respiración son herramientas efectivas cuando se aplican oportunamente.'
    ]
  },
  {
    title: 'Autocuidado realista: pequeñas acciones que generan impacto',
    excerpt:
      'Una guía práctica para cuidar tu cuerpo y mente sin requerir grandes cambios.',
    image: '/Slide1img.jpg',
    categories: ['bienestar-integral-mujer'],
    readTime: '5 min',
    publishedAt: '2024-10-08',
    content: [
      'El autocuidado no es un lujo; es una necesidad para mantener equilibrio físico y emocional. No requiere rutinas complejas.',
      'Acciones sencillas como hidratarte al despertar, caminar 10 minutos diarios o establecer límites saludables mejoran tu bienestar.',
      'Construir hábitos pequeños y sostenibles tiene un impacto mayor que cambios intensos pero temporales.'
    ]
  },

  // ============================================
  // 8. HISTORIAS Y REFLEXIONES
  // ============================================

  {
    title: 'Cuando una paciente encuentra su voz: una historia real',
    excerpt:
      'Un acompañamiento que transformó el miedo en decisión informada.',
    image: '/postpartoimg.jpg',
    categories: ['historias-y-reflexiones'],
    readTime: '6 min',
    publishedAt: '2024-10-05',
    content: [
      'Llegó a consulta con temor por un diagnóstico previo mal explicado. Sentía que algo estaba mal, pero no sabía formular sus dudas.',
      'Dedicamos tiempo a revisar sus resultados, explicar opciones y validar sus emociones. Con información clara, tomó decisiones seguras.',
      'Historias como esta recuerdan que la medicina es también un espacio de escucha y confianza.'
    ]
  },
  {
    title: 'El cuerpo que cambia: reflexión sobre las etapas femeninas',
    excerpt:
      'Cómo cada ciclo de la vida trae fortalezas, aprendizajes y reencuentros.',
    image: '/womens.jpg',
    categories: ['historias-y-reflexiones'],
    readTime: '5 min',
    publishedAt: '2024-10-02',
    content: [
      'El cuerpo femenino no es lineal; cambia, se adapta y se renueva. Cada etapa trae mensajes distintos.',
      'La adolescencia explora, la etapa fértil construye, el posparto redefine y la menopausia libera.',
      'Aceptar estos procesos como naturales permite vivirlos con más calma y autocompasión.'
    ]
  },
  {
    title: 'Ser mujer en el consultorio: lo que aprendí acompañando vidas',
    excerpt:
      'Lecciones humanas detrás de cada encuentro clínico.',
    image: '/Slide3img.jpg',
    categories: ['historias-y-reflexiones'],
    readTime: '7 min',
    publishedAt: '2024-10-01',
    content: [
      'Acompañar mujeres evidencia que no hay dos historias iguales. Cada consulta trae una realidad, una lucha y un deseo distinto.',
      'La medicina se vuelve más humana cuando dejamos espacio para escuchar silencios y preguntas no formuladas.',
      'Estas experiencias muestran que cuidar la salud es también cuidar la dignidad y la voz de cada mujer.'
    ]
  }

];

export const BLOG_CATEGORIES: BlogCategoryBlock[] = [
  {
    key: 'salud-sexual-reproductiva',
    title: 'Salud sexual y reproductiva',
    description: 'Información clara sobre anticoncepción, ITS, ciclo menstrual y autonomía corporal.'
  },
  {
    key: 'embarazo-prenatal',
    title: 'Embarazo y cuidado prenatal',
    description: 'Acompañamiento seguro desde las primeras semanas hasta el nacimiento.'
  },
  {
    key: 'postparto-lactancia',
    title: 'Postparto y lactancia',
    description: 'Recuperación física y emocional, lactancia informada y bienestar materno.'
  },
  {
    key: 'ginecologia-preventiva',
    title: 'Ginecología preventiva',
    description: 'Chequeos, prevención y detección temprana para una salud íntima integral.'
  },
  {
    key: 'menopausia-climaterio',
    title: 'Menopausia y climaterio',
    description: 'Bienestar hormonal, salud ósea y acompañamiento en esta nueva etapa.'
  },
  {
    key: 'ecografia-diagnostica',
    title: 'Ecografía y diagnóstico',
    description: 'Guías y explicaciones sencillas sobre estudios y hallazgos frecuentes.'
  },
  {
    key: 'bienestar-integral-mujer',
    title: 'Bienestar integral femenino',
    description: 'Cuerpo, mente y salud emocional para cada etapa de la vida.'
  },
  {
    key: 'historias-y-reflexiones',
    title: 'Historias y reflexiones',
    description: 'Relatos, aprendizajes y acompañamiento desde la experiencia clínica.'
  }
];