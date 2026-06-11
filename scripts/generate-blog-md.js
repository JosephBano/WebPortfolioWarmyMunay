/**
 * scripts/generate-blog-md.js
 *
 * Fase 1+2A — T0022 (generador one-shot) + migración de contenido completo.
 *
 * Toma los 21 posts de blog.data.ts y los vuelca como archivos .md en
 * public/blog/[slug].md con frontmatter YAML y el contenido COMPLETO de
 * cada `content[]` (todos los párrafos, sin slice).
 *
 * Por qué este script existe y no se hace inline:
 *  - Los datos viven en blog.data.ts (TypeScript). Importarlos desde Node
 *    requiere compilación, así que copio los campos relevantes a un
 *    array JS inline. Es una duplicación temporal: cuando blog.data.ts
 *    desaparezca, la fuente de verdad son los .md.
 *  - El slug se calcula con el mismo `slugFromTitle()` que usa
 *    BlogComponent en runtime, para mantener URLs estables.
 *  - El frontmatter usa los nombres de campo del spec (date, category,
 *    slug) y NO los del BlogPost interface (publishedAt, categories),
 *    porque la idea es que el .md sea la fuente. BlogContentService
 *    hará el mapeo de campos en el siguiente paso.
 *
 * IMPORTANTE: este script SOLO regenera los .md. Las imágenes
 * (webp/avif) se procesan en T0020 y NO se tocan desde acá. Si en el
 * futuro cambian las imágenes o el contenido, re-ejecutar este script
 * es idempotente para los .md.
 *
 * Uso:
 *   node scripts/generate-blog-md.js
 */

'use strict';

const fs = require('fs');
const path = require('path');

// Replica de slugFromTitle() desde src/app/blog/blog.model.ts:29.
// Debe mantenerse en sync. La duplicación es aceptable porque el script
// es one-shot (ver comentario de cabecera).
function slugFromTitle(title) {
  return title
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '')
    .replace(/-{2,}/g, '-');
}

// Datos de los 21 posts (copiados de src/app/blog/blog.data.ts).
// Solo los campos que el .md necesita: title, excerpt, image, category,
// publishedAt, featured, content (primeros 2-3 párrafos para validación).
const POSTS = [
  { title: 'Cómo entender tu ciclo menstrual sin confusiones', excerpt: 'Aprende a identificar tus fases, síntomas normales y señales que pueden indicar un desbalance hormonal.', image: 'blog-post/post1.webp', category: 'salud-sexual-reproductiva', publishedAt: '2025-12-09', featured: true, preview: 3 },
  { title: 'Métodos anticonceptivos modernos: cómo elegir uno para ti', excerpt: 'Ventajas, desventajas y puntos clave para seleccionar un método seguro y compatible con tu estilo de vida.', image: 'blog-post/post2.webp', category: 'salud-sexual-reproductiva', publishedAt: '2025-12-09', preview: 3 },
  { title: 'ITS más frecuentes en mujeres: síntomas y prevención', excerpt: 'Conoce las infecciones más comunes, cómo detectarlas a tiempo y cuáles son prevenibles con vacunas.', image: 'blog-post/post3.webp', category: 'salud-sexual-reproductiva', publishedAt: '2025-12-08', featured: true, preview: 3 },
  { title: 'Primer trimestre: qué esperar y cómo prepararte', excerpt: 'Cambios normales, estudios iniciales y hábitos esenciales para comenzar tu embarazo con seguridad.', image: 'blog-post/post4.webp', category: 'embarazo-prenatal', publishedAt: '2025-12-08', preview: 3 },
  { title: 'Signos de alarma durante el embarazo: cuándo consultar', excerpt: 'Reconoce los síntomas que requieren atención inmediata para proteger tu bienestar y el de tu bebé.', image: 'blog-post/post5.webp', category: 'embarazo-prenatal', publishedAt: '2025-12-08', preview: 3 },
  { title: 'Nutrición segura durante el embarazo: qué priorizar', excerpt: 'Alimentos recomendados, riesgos comunes y cómo mantener una nutrición equilibrada para ti y tu bebé.', image: 'blog-post/post6.webp', category: 'embarazo-prenatal', publishedAt: '2025-12-08', preview: 3 },
  { title: 'Primeras semanas de lactancia: lo que nadie te explica', excerpt: 'Agarre correcto, mitos comunes y cómo evitar dolor en los pezones desde el inicio.', image: 'blog-post/post7.webp', category: 'postparto-lactancia', publishedAt: '2025-12-08', preview: 3 },
  { title: 'Recuperación física del posparto: pasos realistas', excerpt: 'Cambios esperados, señales de alerta y cómo apoyar a tu piso pélvico durante las primeras semanas.', image: 'blog-post/post8.webp', category: 'postparto-lactancia', publishedAt: '2025-12-08', preview: 3 },
  { title: 'Salud mental posparto: comprender las emociones', excerpt: 'Diferencia entre tristeza posparto, ansiedad y depresión posparto, y cuándo pedir apoyo.', image: 'blog-post/post9.webp', category: 'postparto-lactancia', publishedAt: '2025-12-08', preview: 3 },
  { title: 'Papanicolaou y VPH: por qué son esenciales en tu prevención', excerpt: 'Frecuencia recomendada, cómo se realiza y qué significan los resultados para tu salud.', image: 'blog-post/post10.webp', category: 'ginecologia-preventiva', publishedAt: '2025-12-08', featured: true, preview: 3 },
  { title: 'Flujo vaginal: lo normal, lo que no y cuándo consultar', excerpt: 'Aprende a identificar variaciones normales según tu ciclo y señales que pueden indicar infección.', image: 'blog-post/post11.webp', category: 'ginecologia-preventiva', publishedAt: '2025-12-08', preview: 3 },
  { title: 'Autoexploración mamaria: cómo hacerla correctamente', excerpt: 'Guía paso a paso para conocer tus mamas y detectar cambios importantes a tiempo.', image: 'blog-post/post12.webp', category: 'ginecologia-preventiva', publishedAt: '2025-12-08', preview: 3 },
  { title: 'Perimenopausia: primeros signos y cómo manejarlos', excerpt: 'Entiende esta transición hormonal y adopta estrategias que disminuyen molestias como sofocos y cambios de ánimo.', image: 'blog-post/post13.webp', category: 'menopausia-climaterio', publishedAt: '2025-12-08', preview: 3 },
  { title: 'Cambios en la sexualidad durante la menopausia', excerpt: 'Sequedad vaginal, deseo fluctuante y cómo mantener una vida sexual plena y cómoda.', image: 'blog-post/menopausia.webp', category: 'menopausia-climaterio', publishedAt: '2025-12-08', preview: 3, note: '⚠️ imagen faltante (menopausia.webp no existe en public/blog-post/) — bug pre-existente en blog.data.ts:259' },
  { title: 'Salud ósea después de los 45: prevención de osteoporosis', excerpt: 'Ejercicio, nutrición y estrategias médicas para proteger tus huesos en esta etapa.', image: 'blog-post/post15.webp', category: 'menopausia-climaterio', publishedAt: '2025-12-08', preview: 3 },
  { title: 'Cómo mejorar tu energía diaria sin recurrir a estimulantes', excerpt: 'Estrategias sostenibles para equilibrar sueño, alimentación y salud emocional.', image: 'blog-post/post16.webp', category: 'bienestar-integral-mujer', publishedAt: '2025-12-08', preview: 3 },
  { title: 'Salud emocional femenina: cuándo pedir ayuda', excerpt: 'Ansiedad, estrés y señales de que tu bienestar mental necesita acompañamiento profesional.', image: 'blog-post/post17.webp', category: 'bienestar-integral-mujer', publishedAt: '2025-12-08', preview: 3 },
  { title: 'Autocuidado realista: pequeñas acciones que generan impacto', excerpt: 'Una guía práctica para cuidar tu cuerpo y mente sin requerir grandes cambios.', image: 'blog-post/post18.webp', category: 'bienestar-integral-mujer', publishedAt: '2025-12-08', preview: 3 },
  { title: 'Cuando una paciente encuentra su voz: una historia real', excerpt: 'Un acompañamiento que transformó el miedo en decisión informada.', image: 'blog-post/post19.webp', category: 'historias-y-reflexiones', publishedAt: '2025-12-08', preview: 3 },
  { title: 'El cuerpo que cambia: reflexión sobre las etapas femeninas', excerpt: 'Cómo cada ciclo de la vida trae fortalezas, aprendizajes y reencuentros.', image: 'blog-post/post20.webp', category: 'historias-y-reflexiones', publishedAt: '2025-12-08', preview: 3 },
  { title: 'Ser mujer en el consultorio: lo que aprendí acompañando vidas', excerpt: 'Lecciones humanas detrás de cada encuentro clínico.', image: 'blog-post/post21.webp', category: 'historias-y-reflexiones', publishedAt: '2025-12-08', preview: 3 }
];

// Contenido: copia LITERAL del array `content[]` de cada post en
// blog.data.ts (todos los párrafos, no un preview). El comentario al
// inicio de cada bloque indica de qué archivo/post proviene cada
// entrada. Se mantiene acá (no se importa de .ts) para que el
// generador sea self-contained y reproducible sin paso de build.
const PARAGRAPHS = {
  'Cómo entender tu ciclo menstrual sin confusiones': [
    'El ciclo menstrual es mucho más que el sangrado mensual. Es un proceso complejo coordinado principalmente por estrógeno, progesterona, FSH y LH, hormonas que regulan la maduración de los óvulos y la preparación del endometrio para un posible embarazo. Comprender tu ciclo te ayuda a anticipar tus cambios físicos, emocionales y reproductivos.',
    'Un ciclo regular suele durar entre 24 y 35 días. Se divide en tres fases principales: **fase folicular**, **ovulación** y **fase lútea**. Durante la fase folicular (desde el primer día de sangrado), el estrógeno aumenta para estimular el crecimiento de un folículo dominante. En la ovulación, un aumento brusco de LH libera el óvulo. La fase lútea está dominada por la progesterona, que estabiliza el endometrio. Si no hay fecundación, los niveles hormonales caen y comienza la menstruación.',
    'Conocer tu fase ovulatoria es clave para identificar tus momentos de mayor fertilidad. Signos comunes incluyen moco cervical más elástico y transparente, aumento leve de la libido y sensibilidad en las mamas. Algunas mujeres también experimentan un ligero dolor abdominal llamado “mittelschmerz”.',
    'Registrar tus ciclos ayuda a notar patrones y anticipar cambios en energía, apetito, estado emocional y síntomas premenstruales. Aplicaciones, relojes inteligentes o una simple agenda pueden ser herramientas útiles para entender cómo responde tu cuerpo mes a mes.',
    'Aun cuando se considera normal cierta variación, es importante prestar atención a señales de alarma: ciclos que duran más de 35 días o menos de 21, sangrados muy abundantes que requieren cambiar toallas o tampones cada 1–2 horas, dolor incapacitante, ausencia de menstruación por más de tres meses sin embarazo o manchados intermenstruales persistentes.',
    'Estas alteraciones pueden sugerir trastornos como síndrome de ovario poliquístico, desajustes tiroideos, hiperprolactinemia o miomatosis uterina. Consultar a un profesional permite descartar condiciones que afectan tu salud, fertilidad y calidad de vida.',
    'Comprender tu ciclo es una forma de autoconocimiento y autocuidado. No se trata de “controlarlo” sino de aprender cómo funciona y cuándo tu cuerpo te está enviando una señal importante.'
  ],
  'Métodos anticonceptivos modernos: cómo elegir uno para ti': [
    'Elegir un método anticonceptivo no es algo que deba basarse solo en preferencias personales; también debe adaptarse a tu salud, tu estilo de vida y tus planes reproductivos a corto y largo plazo. Hoy existen opciones altamente efectivas que permiten una planificación segura y personalizada para cada mujer.',
    'Los métodos más seguros, conocidos como **LARC** (por sus siglas en inglés, métodos anticonceptivos reversibles de larga duración), incluyen el **DIU de cobre**, el **DIU hormonal** y el **implante subdérmico**. Estos métodos tienen una efectividad mayor al 99% y no requieren que recuerdes tomarlos diariamente. Pueden durar entre 3 y 10 años, según el dispositivo.',
    'Los métodos hormonales combinados (pastillas, parche y anillo) funcionan inhibiendo la ovulación y regulando el ciclo menstrual. Benefician a mujeres con reglas dolorosas o abundantes, pero no son recomendables para quienes tienen migraña con aura, hipertensión no controlada, antecedentes de trombosis o son fumadoras mayores de 35 años.',
    'La **minipíldora**, inyectables trimestrales y el DIU hormonal son alternativas adecuadas para mujeres que no pueden recibir estrógeno. Sin embargo, pueden causar cambios en el patrón de sangrado, lo cual es normal pero debe ser explicado adecuadamente.',
    'Los métodos de barrera, como el preservativo externo e interno, continúan siendo fundamentales porque son los **únicos que protegen contra infecciones de transmisión sexual (ITS)**. Aun si usas otro método anticonceptivo de alta eficacia, se recomienda combinarlos si no tienes una pareja sexual estable o hay riesgo de ITS.',
    'También existen métodos permanentes como la ligadura tubárica, destinada a mujeres que ya no desean tener hijos. Es un procedimiento seguro, pero irreversible en la mayoría de los casos, por lo que su decisión debe ser completamente informada.',
    'Cuando eliges un método, se evalúa tu edad, historial médico, condiciones como acné, anemia, migrañas, tu capacidad para recordar dosis, si deseas un embarazo pronto o dentro de varios años, y tus preferencias sobre hormonas.',
    'No existe el “mejor método” universal. Existe el método ideal para ti según tu momento de vida. Una consejería adecuada te asegura elegir con información clara y basada en evidencia científica.'
  ],
  'ITS más frecuentes en mujeres: síntomas y prevención': [
    'Las infecciones de transmisión sexual (ITS) son más frecuentes de lo que pensamos y, en muchos casos, no producen síntomas inmediatos. Por ello, las mujeres pueden permanecer infectadas durante meses sin saberlo, lo que aumenta el riesgo de complicaciones como infertilidad, dolor pélvico crónico o transmisión a la pareja.',
    'Entre las ITS más comunes están **clamidia, gonorrea, virus del papiloma humano (VPH), **sífilis** y **tricomoniasis**. La clamidia y la gonorrea pueden causar flujo anormal, dolor al orinar o sangrado entre períodos, pero también pueden ser completamente asintomáticas. Sin tratamiento, pueden progresar a enfermedad pélvica inflamatoria.',
    'El VPH es una de las ITS más frecuentes a nivel mundial. Existen más de 100 tipos, algunos asociados a verrugas genitales y otros a riesgo de cáncer cervicouterino. La buena noticia es que **la vacuna contra el VPH es altamente efectiva** y segura, recomendada para niñas, adolescentes y mujeres jóvenes.',
    'La tricomoniasis, causada por un parásito, puede producir flujo espumoso con mal olor, picazón o molestias pélvicas. Aunque es fácilmente tratable, suele pasar inadvertida si no se realizan pruebas.',
    'Realizar pruebas periódicas es crucial. Las guías internacionales recomiendan tamizaje anual de clamidia y gonorrea en mujeres sexualmente activas menores de 25 años, o en mayores de 25 con nuevos o múltiples compañeros sexuales.',
    'El uso de preservativos reduce de manera significativa la transmisión de ITS, aunque no elimina totalmente el riesgo en infecciones transmitidas por contacto piel con piel, como el VPH o el herpes.',
    'Evitar la automedicación es esencial. Cada ITS requiere un diagnóstico certero y un tratamiento específico. Además, es necesario tratar a la pareja para evitar reinfecciones.',
    'La prevención, el diagnóstico temprano y la educación sexual son las herramientas más poderosas para cuidar tu salud íntima a largo plazo.'
  ],
  'Primer trimestre: qué esperar y cómo prepararte': [
    'El primer trimestre, que comprende desde la semana 1 hasta la 12, es una etapa de cambios intensos tanto para el cuerpo de la mujer como para el desarrollo embrionario. Aunque muchas mujeres descubren su embarazo semanas después de la concepción, desde el primer día el organismo empieza a adaptarse para sostener la gestación.',
    'Los síntomas más frecuentes incluyen náuseas, vómitos, sensibilidad en las mamas, cansancio extremo y cambios en el olfato o gusto. Estas molestias son consecuencia del aumento de hormonas como hCG, estrógeno y progesterona. Aunque pueden ser incómodas, suelen ser normales y transitorias.',
    'En esta etapa se forma el sistema nervioso del bebé, el corazón comienza a latir alrededor de la semana 6, y los órganos principales empiezan su desarrollo. Por eso, el cuidado temprano es esencial. Se recomienda acudir a la primera consulta prenatal tan pronto como se confirme el embarazo.',
    'Durante esta consulta, la profesional evaluará tu historia clínica, factores de riesgo, presión arterial y peso. También solicitará pruebas importantes: grupo sanguíneo y factor Rh, hemograma, glucosa, examen de orina y tamizaje de infecciones como VIH, sífilis, hepatitis B y, en algunos países, rubéola y toxoplasmosis.',
    'Una ecografía temprana permite confirmar la ubicación del embarazo (descartando embarazo ectópico), calcular la edad gestacional con precisión y verificar la presencia de latido fetal. Es una herramienta fundamental para planificar controles adecuados.',
    'En cuanto a hábitos saludables, la hidratación constante y una alimentación equilibrada ayudan a manejar la fatiga y las náuseas. El ácido fólico es indispensable en el primer trimestre, ya que previene defectos del tubo neural. Evita el alcohol, el tabaco, la automedicación y la exposición a sustancias tóxicas.',
    'Por último, recuerda que esta etapa no solo implica cambios físicos, sino también emocionales. Es normal sentir alegría, ansiedad o incertidumbre. El acompañamiento profesional y familiar puede ayudarte a vivir este proceso con tranquilidad y confianza.'
  ],
  'Signos de alarma durante el embarazo: cuándo consultar': [
    'Aunque la mayoría de los embarazos transcurren sin complicaciones, es fundamental conocer los signos de alarma que requieren atención inmediata. Reconocerlos a tiempo puede marcar una gran diferencia en la salud materna y fetal.',
    'Uno de los principales signos es el sangrado vaginal, especialmente si es abundante o acompañado de dolor abdominal. Durante el primer trimestre, podría indicar amenaza de aborto o embarazo ectópico. En etapas avanzadas puede sugerir placenta previa o desprendimiento de placenta.',
    'El dolor abdominal intenso, persistente o localizado también requiere evaluación, especialmente si se acompaña de vómitos severos, fiebre o malestar general. No debe asumirse que “todo dolor en el embarazo es normal”.',
    'La pérdida de líquido por vagina después de la semana 20 puede indicar ruptura prematura de membranas, lo que aumenta el riesgo de infección y parto prematuro. Identificar si es flujo, orina o líquido amniótico puede ser difícil, por lo que siempre es prudente consultar.',
    'La fiebre mayor a 38°C, sin causa aparente, puede ser señal de infección que afecte la salud de la madre o del bebé. Las infecciones urinarias son frecuentes en el embarazo y pueden producir dolor al orinar, urgencia urinaria o dolor lumbar. Si no se tratan, pueden causar complicaciones como parto prematuro.',
    'Otro elemento clave es la vigilancia de la presión arterial. Síntomas como dolor de cabeza intenso, visión borrosa, fosfenos (luces brillantes), hinchazón repentina de manos o cara, y dolor en la parte alta del abdomen pueden indicar preeclampsia. Esta condición requiere atención urgente.',
    'En el tercer trimestre, la disminución o ausencia de movimientos fetales es un signo crítico. Se recomienda realizar un conteo diario de movimientos y acudir a consulta si notas menor actividad del bebé.',
    'La regla más importante es: **si algo te preocupa, lo mejor es consultar**. Ninguna duda es insignificante cuando se trata del bienestar materno y fetal. La atención oportuna reduce complicaciones y aporta tranquilidad.'
  ],
  'Nutrición segura durante el embarazo: qué priorizar': [
    'La nutrición durante el embarazo es uno de los pilares más importantes para un desarrollo fetal adecuado y una gestación saludable. No se trata de “comer por dos”, sino de aportar los nutrientes correctos en las cantidades adecuadas.',
    'Es recomendable incluir alimentos ricos en proteínas como carnes magras, pollo, huevos, lácteos pasteurizados, legumbres y frutos secos. Las proteínas contribuyen al crecimiento fetal y a la formación de tejidos maternos como la placenta.',
    'Las frutas y verduras aportan vitaminas, minerales y fibra, esenciales para prevenir el estreñimiento y fortalecer el sistema inmune. Se recomienda lavar adecuadamente los vegetales y evitar consumir productos crudos de origen animal, como ceviches, sushi sin cocción, carnes poco cocinadas o huevos con yema líquida.',
    'Respecto a los carbohidratos, es preferible elegir opciones integrales que mantengan niveles estables de energía y reduzcan picos de glucosa. Esto es especialmente relevante para prevenir o controlar la diabetes gestacional.',
    'El hierro es un mineral clave. Su deficiencia puede causar anemia, aumentando el riesgo de fatiga, mareos y parto prematuro. Alimentos como espinaca, hígado, legumbres y cereales fortificados son buenas fuentes. En muchos casos se indica suplementación.',
    'También es importante moderar el consumo de pescados altos en mercurio como tiburón, pez espada o atún rojo, ya que pueden afectar el desarrollo neurológico fetal. En su lugar, se recomiendan pescados seguros como salmón, sardina o trucha.',
    'Si las náuseas dificultan la alimentación, dividir tus comidas en porciones pequeñas y frecuentes puede ayudar. Evitar alimentos muy grasos o con olores fuertes también disminuye el malestar.',
    'Finalmente, mantener una hidratación adecuada y tomar los suplementos prenatales indicados (como ácido fólico, hierro o yodo) son prácticas esenciales. La orientación profesional garantiza que tu nutrición sea adecuada y segura en cada etapa del embarazo.'
  ],
  'Primeras semanas de lactancia: lo que nadie te explica': [
    'Las primeras semanas de lactancia suelen ser una mezcla de ilusión, cansancio y muchas preguntas. Aunque dar pecho es un proceso natural, también es una habilidad que tanto la madre como el bebé deben aprender juntos. Por eso, los primeros días son clave para establecer una lactancia cómoda y efectiva.',
    'Uno de los puntos más importantes es el agarre. Un agarre superficial, donde el bebé toma solo el pezón, genera dolor, grietas y un vaciado ineficiente del pecho. En cambio, un agarre profundo permite que el bebé tome buena parte de la areola, lo que facilita la producción adecuada de leche y reduce molestias. Señales de buen agarre incluyen labios evertidos, mejillas redondas y ausencia de chasquidos.',
    'La producción de leche se regula principalmente mediante un mecanismo de oferta y demanda. Mientras más succione el bebé, más leche producirán tus pechos. Esto significa que no es necesario establecer horarios estrictos; alimentar a libre demanda ayuda a evitar congestión, mastitis y baja producción.',
    'Es normal que durante los primeros días la leche sea más clara y espesa, conocida como calostro. Este líquido dorado es altamente nutritivo y rico en anticuerpos que protegen al recién nacido. A medida que pasan los días, la leche madura cambia en color y composición para cubrir las necesidades del bebé.',
    'Existen muchos mitos alrededor de la lactancia: que “tu leche es poca”, que “no llena”, que “si el bebé llora es porque no tienes leche”. La evidencia científica demuestra que la mayoría de madres pueden producir suficiente leche con apoyo adecuado, buen agarre y frecuencia de alimentación correcta.',
    'Aun así, si presentas dolor persistente, pezones muy agrietados, fiebre, endurecimiento del pecho o manchas rojas, es importante consultar. Estos síntomas pueden indicar un mal agarre, obstrucción de conductos o mastitis, condiciones que tienen manejo oportuno y no obligan a suspender la lactancia.',
    'La lactancia es un proceso de aprendizaje, no un examen que debas pasar sola. El acompañamiento profesional y emocional puede marcar una gran diferencia en tu experiencia y bienestar.'
  ],
  'Recuperación física del posparto: pasos realistas': [
    'El posparto es un periodo de transición intensa. El cuerpo, que durante nueve meses cambió para sostener un embarazo, necesita tiempo para recuperarse. Sin embargo, muchas mujeres sienten presión por “volver a la normalidad” demasiado pronto. La recuperación es un proceso gradual y único para cada persona.',
    'En las primeras semanas, es normal tener loquios (sangrado posparto) que cambian de color y cantidad con el tiempo. Si bien al inicio pueden ser abundantes, deben disminuir progresivamente. Un aumento repentino, la presencia de coágulos grandes o mal olor pueden ser señales de alarma.',
    'El útero tarda aproximadamente seis semanas en volver a su tamaño habitual. Mientras tanto, pueden aparecer contracciones llamadas “entuertos”, especialmente en mujeres que ya han tenido partos previos. Aunque pueden ser incómodos, forman parte del proceso natural.',
    'El piso pélvico —un conjunto de músculos que sostienen vejiga, útero e intestino— puede debilitarse por el embarazo y el parto. Esto puede causar incontinencia, sensación de pesadez pélvica o dolor durante las relaciones sexuales. Ejercicios de fortalecimiento guiados, como los Kegel bien realizados, ayudan a recuperar su función.',
    'Evitar ejercicios de alto impacto y cargas pesadas durante las primeras semanas es fundamental. El descanso, la hidratación y una alimentación adecuada favorecen la cicatrización, especialmente si hubo episiotomía o cesárea.',
    'Sin embargo, es importante reconocer señales de alarma como fiebre, sangrado abundante, dolor intenso en la herida, hinchazón de piernas o dificultad respiratoria. Estas pueden indicar infecciones, hemorragias o trombosis que requieren atención médica inmediata.',
    'La recuperación física del posparto no es lineal. Escuchar a tu cuerpo, avanzar con paciencia y buscar apoyo profesional cuando lo necesites son pilares para un bienestar duradero.'
  ],
  'Salud mental posparto: comprender las emociones': [
    'El posparto es una etapa de enorme transformación emocional. Además de los cambios hormonales y el cansancio físico, la llegada de un bebé trae nuevas responsabilidades y ajustes en la dinámica familiar. Por eso, es normal experimentar una amplia gama de emociones.',
    'Una condición muy frecuente es la llamada “tristeza posparto” o baby blues. Aparece entre el segundo y quinto día después del parto y puede manifestarse como llanto fácil, irritabilidad, sensibilidad emocional y dificultad para concentrarse. Aunque puede ser intensa, generalmente dura pocos días y se resuelve de manera espontánea.',
    'La depresión posparto, en cambio, es un trastorno que afecta aproximadamente al 10–15% de las mujeres. Sus síntomas incluyen tristeza persistente, apatía, ansiedad extrema, insomnio o hipersomnia, sentimientos de culpa, dificultad para vincularse con el bebé y, en casos graves, pensamientos negativos. A diferencia del baby blues, **no mejora sola** y requiere acompañamiento profesional.',
    'La ansiedad posparto también es común. Puede presentarse como preocupación excesiva por el bebé, miedo constante a que algo malo ocurra, palpitaciones, tensión muscular o sensación de estar “al límite”. Estas emociones no son un signo de debilidad, sino una respuesta desbordada al estrés y los cambios hormonales.',
    'Existen factores que aumentan el riesgo de depresión o ansiedad posparto: antecedentes personales o familiares de trastornos emocionales, falta de apoyo social, embarazos complicados, partos traumáticos o dificultades en la lactancia.',
    'Pedir ayuda no es un fracaso, es un acto de valentía y autocuidado. La atención temprana mejora significativamente el pronóstico. Tratamientos como psicoterapia, grupos de apoyo, estrategias de descanso y, en algunos casos, medicación segura para la lactancia pueden marcar una gran diferencia.',
    'Recordar que no estás sola y que tus emociones son válidas te permite transitar el posparto con mayor comprensión y amabilidad contigo misma.'
  ],
  'Papanicolaou y VPH: por qué son esenciales en tu prevención': [
    'El Papanicolaou es una de las herramientas más efectivas para la detección temprana del cáncer cervicouterino. Este estudio, desarrollado hace más de 70 años, ha permitido disminuir notablemente la mortalidad por esta enfermedad en todo el mundo. Hoy, sigue siendo una prueba esencial para la salud ginecológica.',
    'El cáncer de cuello uterino se desarrolla de forma lenta y casi siempre está relacionado con la infección persistente por el Virus del Papiloma Humano (VPH). La mayoría de infecciones por VPH desaparecen solas, pero cuando persisten pueden causar cambios celulares que, con el tiempo, evolucionan a lesiones de alto grado o cáncer. Por eso, el Papanicolaou y la prueba de VPH actúan como una dupla de prevención clave.',
    'El Papanicolaou consiste en tomar una pequeña muestra de células del cuello uterino mediante una espátula o cepillo especial. Es un procedimiento rápido, seguro y generalmente indoloro. La muestra se analiza para identificar alteraciones celulares antes de que se conviertan en lesiones graves.',
    'Las guías internacionales recomiendan iniciar el tamizaje a los 21 años, independientemente del inicio de las relaciones sexuales. Entre los 21 y 29 años, se sugiere realizar un Papanicolaou cada 3 años. A partir de los 30 años, puede combinarse Papanicolaou + prueba de VPH cada 5 años, o mantenerse el Papanicolaou solo cada 3 años según el protocolo local.',
    'Un resultado anormal no significa que tengas cáncer. Con frecuencia indica cambios leves como ASC-US o L-SIL, que suelen resolverse solos pero requieren seguimiento. Otras veces puede sugerir la necesidad de una colposcopía, un procedimiento que permite observar el cuello uterino con mayor detalle y tomar biopsias si es necesario.',
    'Las mujeres vacunadas contra el VPH también deben realizarse tamizaje. Aunque la vacuna es altamente efectiva contra los tipos más peligrosos del virus, no cubre el 100% de ellos. La combinación de vacunación y tamizaje es la estrategia más sólida para prevenir el cáncer cervicouterino.',
    'El Papanicolaou y la prueba de VPH no solo salvan vidas; ofrecen tranquilidad y permiten actuar antes de que aparezcan enfermedades más graves. Convertir estos controles en parte regular de tu autocuidado es una inversión directa en tu salud a largo plazo.'
  ],
  'Flujo vaginal: lo normal, lo que no y cuándo consultar': [
    'El flujo vaginal es un indicador clave de salud íntima. Aunque a veces genera preocupación, es importante saber que su presencia es completamente normal y cumple funciones esenciales como lubricar, proteger y mantener equilibrada la microbiota vaginal.',
    'La cantidad, color y textura del flujo cambian a lo largo del ciclo menstrual. Durante la fase folicular suele ser más espeso y blanquecino. En la ovulación se vuelve transparente, elástico y abundante, facilitando el movimiento de los espermatozoides. En la fase lútea puede tornarse más cremoso y disminuir en cantidad. Estas variaciones son fisiológicas.',
    'El flujo normal no suele tener mal olor. Puede presentar un aroma leve y característico, pero nunca debe ser fétido. Tampoco debe causar picazón, ardor o dolor. Cuando estos síntomas aparecen, es probable que exista una infección.',
    'Las infecciones vaginales más frecuentes son la candidiasis, la vaginosis bacteriana y algunas infecciones de transmisión sexual. La candidiasis produce flujo blanco grumoso con intenso picor. La vaginosis bacteriana genera un flujo grisáceo con olor desagradable. ITS como la tricomoniasis pueden producir flujo verde-amarillento y molestias pélvicas.',
    'Es importante evitar la automedicación. Cada causa requiere un tratamiento específico y usar antifúngicos cuando no son necesarios puede empeorar el desequilibrio vaginal. Una evaluación profesional garantiza un diagnóstico preciso.',
    'Para cuidar tu salud íntima, evita las duchas vaginales, el uso de jabones perfumados y la ropa demasiado ajustada o sintética. Estos factores alteran el pH y favorecen infecciones.',
    'Consultar a tiempo permite manejar cualquier alteración de forma adecuada y prevenir complicaciones. Conocer tu flujo es una forma de escuchar a tu cuerpo.'
  ],
  'Autoexploración mamaria: cómo hacerla correctamente': [
    'La autoexploración mamaria es una herramienta sencilla que te permite conocer la textura, forma y características habituales de tus mamas. Aunque no reemplaza a la mamografía ni al examen clínico realizado por profesionales, es una práctica de autoconocimiento que facilita detectar cambios tempranos.',
    'El mejor momento para realizarla es una semana después de la menstruación, cuando las mamas están menos sensibles y hormonales. Si ya no menstruas, elige un día fijo de cada mes para mantener una rutina.',
    'La autoexploración tiene dos componentes: la observación y la palpación. Durante la observación, frente a un espejo, revisa si hay cambios en el tamaño, simetría, piel, hundimientos, enrojecimiento o secreciones del pezón.',
    'En la palpación, utiliza las yemas de tres dedos para realizar movimientos circulares suaves pero firmes. Explora toda la mama siguiendo un patrón vertical, circular o en forma de espiral, asegurándote de cubrir la axila, donde también hay tejido mamario.',
    'Lo que debes buscar son cambios nuevos: bultos persistentes, zonas endurecidas, dolor localizado, retracción del pezón, cambios en la piel como aspecto de “piel de naranja” o salida de líquido que no sea leche. La mayoría de los bultos no son cáncer, pero siempre deben ser evaluados.',
    'Las guías recomiendan mamografía anual o bianual a partir de los 40 años, o antes si existe antecedente familiar de cáncer de mama. La autoexploración no sustituye estos estudios, pero ayuda a crear conciencia corporal.',
    'Detectar un cambio no debe generar pánico, sino motivarte a consultar. La detección temprana es la herramienta más poderosa para lograr tratamientos oportunos y con mejores resultados.'
  ],
  'Perimenopausia: primeros signos y cómo manejarlos': [
    'La perimenopausia es la etapa de transición que precede a la menopausia. Puede comenzar desde los 40 años, e incluso antes en algunas mujeres. Durante este periodo, los ovarios reducen progresivamente su producción de estrógeno y progesterona, lo que genera fluctuaciones hormonales que se reflejan en el ciclo menstrual y el bienestar físico y emocional.',
    'Uno de los primeros signos son los cambios en la regularidad del ciclo: periodos más cortos o largos, menstruaciones más abundantes o más escasas. También pueden aparecer síntomas como sofocos, sudoraciones nocturnas, alteraciones del sueño, irritabilidad, ansiedad, disminución del deseo sexual y cambios en la piel o cabello.',
    'Estas fluctuaciones pueden resultar desconcertantes, pero entender su origen permite afrontarlas con mayor tranquilidad. La actividad física regular, especialmente ejercicios de resistencia y aeróbicos, ayuda a estabilizar el estado de ánimo, mejorar el sueño y mantener un peso saludable. Las técnicas de respiración, mindfulness o yoga también reducen la intensidad de los sofocos.',
    'La alimentación juega un papel clave. Una dieta rica en calcio y vitamina D fortalece los huesos y previene la desmineralización. Incluir más vegetales, frutas, proteínas magras y grasas saludables contribuye al equilibrio hormonal. Algunas mujeres encuentran alivio con alimentos ricos en fitoestrógenos, como soya o linaza, aunque la evidencia es variable.',
    'Cuando los síntomas afectan significativamente la calidad de vida, existen tratamientos seguros y efectivos. La terapia hormonal puede reducir sofocos y mejorar el sueño, siempre que se evalúen los riesgos y beneficios según la historia clínica. También existen alternativas no hormonales para quienes no puedan recibir estrógeno.',
    'La perimenopausia no es una enfermedad, sino una transición natural. Con información adecuada, acompañamiento profesional y hábitos saludables, es posible vivir esta etapa con bienestar y plenitud.'
  ],
  'Cambios en la sexualidad durante la menopausia': [
    'La sexualidad también experimenta transformaciones durante la menopausia, y hablar de ello es fundamental para vivir esta etapa sin tabúes. A medida que disminuye la producción de estrógeno, los tejidos vaginales pierden elasticidad y humedad, generando sequedad, ardor o dolor durante las relaciones sexuales.',
    'Estos cambios pueden afectar el deseo sexual, que no necesariamente desaparece, pero sí puede volverse más irregular. El cansancio, el estrés y las alteraciones del sueño también influyen en la libido. Sin embargo, es importante recalcar que la sexualidad sigue siendo una parte valiosa de la vida, independientemente de la edad o los cambios hormonales.',
    'El uso de lubricantes a base de agua o silicona es una opción simple y efectiva para mejorar la comodidad durante las relaciones sexuales. Los hidratantes vaginales, utilizados de forma regular, ayudan a mantener la elasticidad de la mucosa.',
    'El estrógeno vaginal local —en forma de crema, tabletas o anillo— es uno de los tratamientos más eficaces para la atrofia vaginal. Actúa directamente sobre los tejidos, aliviando la sequedad y reduciendo el dolor, con mínimos efectos sistémicos. Para muchas mujeres, este tratamiento representa una mejora significativa en la calidad de vida.',
    'Además de los cambios físicos, la comunicación en la pareja es esencial. Hablar abiertamente sobre deseos, temores y necesidades crea un ambiente de confianza que facilita el disfrute sexual. Algunas mujeres también encuentran útil la terapia sexual o emocional.',
    'La menopausia no marca el fin de la intimidad. Con información adecuada y acompañamiento, es posible mantener una vida sexual plena, deseada y libre de dolor.'
  ],
  'Salud ósea después de los 45: prevención de osteoporosis': [
    'La salud ósea es un aspecto clave durante la menopausia. La disminución de estrógenos acelera la pérdida de densidad ósea, aumentando el riesgo de osteoporosis y fracturas, especialmente en columna, muñeca y cadera. La buena noticia es que existen medidas efectivas para prevenir o retrasar este proceso.',
    'Los huesos no son estructuras estáticas; se remodelan constantemente. A partir de los 45 años, este equilibrio se altera y la pérdida ósea supera a la formación. Por eso, adoptar hábitos preventivos antes y durante la menopausia es esencial.',
    'El ejercicio regular es una de las intervenciones más beneficiosas. Actividades como caminar, subir escaleras, bailar, entrenar con pesas o practicar deportes de impacto moderado fortalecen los huesos y mejoran el equilibrio, reduciendo el riesgo de caídas. El entrenamiento de fuerza es crucial para mantener masa muscular.',
    'La nutrición también desempeña un papel importante. El calcio es indispensable para la estructura ósea. Alimentos como lácteos pasteurizados, almendras, brócoli y sardinas son fuentes excelentes. La vitamina D, que facilita la absorción del calcio, puede obtenerse del sol y de alimentos como huevo o pescado, aunque en muchos casos se requiere suplementación.',
    'Evitar el tabaquismo, moderar el consumo de alcohol y mantener un peso saludable también reducen el riesgo de osteoporosis. Tanto el bajo peso como el sobrepeso pueden afectar la salud ósea.',
    'La densitometría ósea es la prueba recomendada para evaluar el riesgo de fracturas. Según los resultados, la profesional puede indicar suplementos, tratamientos hormonales o medicamentos específicos como los bisfosfonatos.',
    'Cuidar tus huesos es invertir en autonomía, fuerza y bienestar para las próximas décadas. Nunca es tarde para empezar un plan preventivo.'
  ],
  'Cómo mejorar tu energía diaria sin recurrir a estimulantes': [
    'La fatiga es una de las quejas más comunes entre mujeres de todas las edades. Las responsabilidades laborales, familiares, personales y académicas suelen acumularse y dejar poco espacio para el descanso. Aunque la tentación de recurrir a bebidas energéticas o cafeína en exceso es grande, existen estrategias más saludables y sostenibles para recuperar tu energía.',
    'El primer pilar es el sueño. La calidad del descanso afecta directamente el estado de ánimo, el metabolismo y la capacidad de concentración. Establecer horarios regulares, reducir el uso de pantallas antes de dormir y crear una rutina relajante favorece un sueño más profundo y reparador. Incluso pequeñas acciones, como ventilar tu habitación o utilizar ropa cómoda, pueden marcar la diferencia.',
    'La alimentación también juega un rol fundamental. Saltar comidas o consumir alimentos muy procesados genera picos y caídas bruscas de glucosa, lo que provoca cansancio repentino. Incluir proteínas en cada comida, preferir carbohidratos complejos como avena o quinoa, y agregar frutas y verduras garantiza un aporte constante de energía. La hidratación adecuada es clave: incluso una ligera deshidratación puede causar somnolencia.',
    'El tercer componente es el movimiento. La actividad física moderada aumenta la oxigenación del cuerpo, mejora la circulación y libera endorfinas, hormonas relacionadas con el bienestar. No es necesario realizar rutinas intensas todos los días; caminar 15 minutos, estirarte o hacer ejercicios suaves es suficiente para activar tu energía.',
    'Finalmente, considera el impacto del estrés emocional. La carga mental acumulada agota tanto como la física. Practicar técnicas de respiración, mindfulness, journaling y establecer límites saludables en el trabajo y las relaciones ayuda a liberar tensión y recuperar equilibrio.',
    'La energía diaria no proviene de soluciones rápidas, sino de hábitos que sostienen tu bienestar integral. Con pequeñas acciones constantes, tu vitalidad puede mejorar notablemente sin depender de estimulantes.'
  ],
  'Salud emocional femenina: cuándo pedir ayuda': [
    'La salud emocional es un componente indispensable del bienestar integral. Sin embargo, muchas mujeres suelen priorizar las necesidades de los demás antes que las propias, relegando el autocuidado emocional hasta que los síntomas se vuelven difíciles de ignorar. Reconocer estas señales temprano permite buscar apoyo y prevenir complicaciones.',
    'El estrés prolongado es uno de los principales factores que afectan la salud mental. Puede manifestarse como irritabilidad, dolores musculares, insomnio, dificultad para concentrarse o sensación de estar constantemente “al límite”. Cuando el estrés se vuelve crónico, el cuerpo permanece en un estado de alerta que agota física y emocionalmente.',
    'La ansiedad es otra condición frecuente. No siempre implica ataques de pánico; muchas veces se presenta como preocupación constante, miedo irracional a situaciones cotidianas, inquietud física, palpitaciones o sensación de nudo en el estómago. La ansiedad persistente afecta la calidad de vida si no se aborda adecuadamente.',
    'También es importante prestar atención a señales de tristeza prolongada, apatía, pérdida de interés en actividades que antes disfrutabas, llanto frecuente, aislamiento o pensamientos negativos. Estos síntomas pueden sugerir depresión, una condición real y tratable que no debe minimizarse.',
    'Buscar ayuda profesional no significa ser débil. Al contrario, es un acto de valentía y cuidado personal. Psicoterapia, redes de apoyo, actividades relajantes y cambios en el estilo de vida pueden mejorar significativamente el bienestar emocional. En algunos casos, se requiere medicación, siempre bajo supervisión médica.',
    'La salud mental es tan importante como la física. Escuchar tu cuerpo, reconocer tus emociones y pedir apoyo cuando lo necesitas es fundamental para vivir una vida plena y equilibrada.'
  ],
  'Autocuidado realista: pequeñas acciones que generan impacto': [
    'El autocuidado suele asociarse con rutinas elaboradas y tiempo que muchas mujeres no tienen disponible. Sin embargo, el verdadero autocuidado es práctico, accesible y está centrado en necesidades reales, no en estándares imposibles. Pequeñas acciones diarias pueden generar un impacto profundo en tu bienestar físico y emocional.',
    'Comenzar el día con un vaso de agua, realizar estiramientos suaves o dedicar cinco minutos a respirar profundamente prepara tu cuerpo y mente para enfrentar la jornada con mayor calma. Estas prácticas sencillas ayudan a regular el sistema nervioso y mejorar la energía.',
    'Otra forma efectiva de autocuidado es establecer límites saludables. Decir “no” cuando es necesario, evitar sobrecargarte de tareas y pedir ayuda no solo reduce el estrés, sino que también fortalece tu autoestima. Cuidarte implica reconocer que no tienes que hacerlo todo.',
    'El descanso es otro pilar fundamental. Dormir adecuadamente mejora la concentración, el estado de ánimo y la salud metabólica. Crear un ritual nocturno, como leer o escuchar música suave, ayuda a señalarle al cuerpo que es hora de desacelerar.',
    'También es autocuidado disfrutar sin culpa de actividades que te generan alegría: caminar al aire libre, cocinar algo que te gusta, tener una conversación significativa o simplemente desconectarte un rato del celular.',
    'El autocuidado real no es un lujo; es una herramienta diaria para sostener tu bienestar. Implementarlo de manera gradual y realista te permitirá crear hábitos duraderos que acompañen tu salud a largo plazo.'
  ],
  'Cuando una paciente encuentra su voz: una historia real': [
    'Llegó a consulta con temor por un diagnóstico previo mal explicado. Sentía que algo estaba mal, pero no sabía formular sus dudas.',
    'Dedicamos tiempo a revisar sus resultados, explicar opciones y validar sus emociones. Con información clara, tomó decisiones seguras.',
    'Historias como esta recuerdan que la medicina es también un espacio de escucha y confianza.'
  ],
  'El cuerpo que cambia: reflexión sobre las etapas femeninas': [
    'El cuerpo femenino no es lineal; cambia, se adapta y se renueva. Cada etapa trae mensajes distintos.',
    'La adolescencia explora, la etapa fértil construye, el posparto redefine y la menopausia libera.',
    'Aceptar estos procesos como naturales permite vivirlos con más calma y autocompasión.'
  ],
  'Ser mujer en el consultorio: lo que aprendí acompañando vidas': [
    'Acompañar mujeres evidencia que no hay dos historias iguales. Cada consulta trae una realidad, una lucha y un deseo distinto.',
    'La medicina se vuelve más humana cuando dejamos espacio para escuchar silencios y preguntas no formuladas.',
    'Estas experiencias muestran que cuidar la salud es también cuidar la dignidad y la voz de cada mujer.'
  ]
};

// Quoting helper para YAML: si un string tiene ":", '#', o comienza con
// caracteres especiales, lo entrecomillamos con comillas dobles y
// escapamos las comillas internas.
function yamlQuote(s) {
  const needsQuotes = /[:#&*?|<>=!%@`]/.test(s) || /^\s|\s$/.test(s);
  if (!needsQuotes) return s;
  return '"' + s.replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"';
}

function buildFrontmatter(post) {
  const slug = slugFromTitle(post.title);
  const lines = ['---'];
  lines.push(`title: ${yamlQuote(post.title)}`);
  lines.push(`slug: ${slug}`);
  lines.push(`date: ${post.publishedAt}`);
  lines.push(`category: ${post.category}`);
  lines.push(`excerpt: ${yamlQuote(post.excerpt)}`);
  lines.push(`image: ${post.image}`);
  if (post.featured) lines.push('featured: true');
  lines.push('---');
  return lines.join('\n');
}

function buildBody(post) {
  const paragraphs = PARAGRAPHS[post.title] || [];
  const note = post.note ? `\n<!-- ${post.note} -->\n` : '';
  // Migración completa: usar TODO el array content[] (sin slice).
  return note + '\n' + paragraphs.join('\n\n') + '\n';
}

function generate() {
  const outDir = path.join(process.cwd(), 'public', 'blog');
  fs.mkdirSync(outDir, { recursive: true });

  let created = 0;
  for (const post of POSTS) {
    const slug = slugFromTitle(post.title);
    const outPath = path.join(outDir, `${slug}.md`);
    const content = buildFrontmatter(post) + '\n\n' + buildBody(post);
    fs.writeFileSync(outPath, content, 'utf8');
    created += 1;
  }
  console.log(`[generate-blog-md] ${created} posts written to ${outDir}`);
  console.log(`[generate-blog-md] contenido completo: ${POSTS.length} posts, ${Object.values(PARAGRAPHS).reduce((a, p) => a + p.length, 0)} párrafos totales.`);
}

generate();
