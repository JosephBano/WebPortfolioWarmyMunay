import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { trigger, transition, style, animate } from '@angular/animations';

interface ServiceItem {
  title: string;
  description: string;
}

interface PackageItem {
  name: string;
  summary: string;
  details: string[];
  price: string;
  whyItWorks: string;
}

interface Testimonial {
  name: string;
  role: string;
  message: string;
}

interface Slide {
  id: number;
  title: string;
  eyebrow: string;
  subtitle: string;
  lead: string;
  image: string;
  ctaSecondary: { text: string; link: string; type: 'ghost' | 'link' };
  imageEffect?: string;
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
  animations: [
    trigger('slideAnimation', [
      transition(':enter', [
        style({ opacity: 0, transform: 'scale(1.05)' }),
        animate('800ms ease-out', style({ opacity: 1, transform: 'scale(1)' }))
      ]),
      transition(':leave', [
        animate('800ms ease-in', style({ opacity: 0, transform: 'scale(0.95)' }))
      ])
    ])
  ]
})
export class HomeComponent implements OnInit, OnDestroy {
  currentSlide = 0;
  private intervalId: any;

  slides: Slide[] = [
    {
      id: 1,
      title: 'Obstetriz Darla Karely Luje Tamayo',
      eyebrow: 'Salud integral para la mujer',
      subtitle: 'Obstetra · Cuidado de la mujer · Salud sexual y reproductiva',
      lead: 'Prevención, acompañamiento y confianza para la mujer en cada etapa.',
      image: 'img_generic.webp',
      ctaSecondary: { text: 'WhatsApp', link: 'https://wa.me/', type: 'ghost' },
      imageEffect: 'effect-1'
    },
    {
      id: 2,
      title: 'Acompañamiento Prenatal Personalizado',
      eyebrow: 'Embarazo Consciente',
      subtitle: 'Preparación integral para el parto y la maternidad',
      lead: 'Disfruta de tu embarazo con la seguridad de estar en las mejores manos. Monitoreo constante y educación.',
      image: 'img_generic.webp',
      ctaSecondary: { text: 'Contáctame', link: '#contacto', type: 'ghost' },
      imageEffect: 'effect-2'
    },
    {
      id: 3,
      title: 'Salud Sexual y Reproductiva',
      eyebrow: 'Bienestar Femenino',
      subtitle: 'Consultas ginecológicas y planificación familiar',
      lead: 'Un espacio seguro para resolver tus dudas y cuidar de tu salud íntima con total confidencialidad.',
      image: 'img_generic.webp',
      ctaSecondary: { text: 'Más Información', link: '#servicios', type: 'ghost' },
      imageEffect: 'effect-3'
    }
  ];

  services: ServiceItem[] = [
    { title: 'Control prenatal a domicilio', description: 'Seguimiento clínico cercano y humano en la comodidad de tu casa.' },
    { title: 'Profilaxis prenatal', description: 'Preparación física y emocional para un parto más seguro y tranquilo.' },
    { title: 'Asesoría en lactancia', description: 'Técnicas prácticas y acompañamiento para un inicio de lactancia exitoso.' },
    { title: 'Control postparto a domicilio', description: 'Chequeos integrales para mamá y bebé con enfoque respetuoso.' },
    { title: 'Planificación familiar y salud sexual', description: 'Consejería personalizada y basada en evidencia para decidir con libertad.' }
  ];

  packages: PackageItem[] = [
    {
      name: 'Mamá Segura',
      summary: 'Paquete mensual de seguimiento',
      details: [
        '4 sesiones en el mes combinando controles y profilaxis',
        'Apoyo por WhatsApp o llamada en días intermedios'
      ],
      price: '$90',
      whyItWorks: 'Da estructura, hábito y confianza; fácil de comunicar.'
    },
    {
      name: 'Acompañamiento Premium',
      summary: 'Paquete completo 1–40 semanas',
      details: [
        '9–10 controles prenatales a lo largo del embarazo',
        '4 sesiones de profilaxis',
        '2 sesiones de lactancia',
        '1 visita postparto',
        'Atención por WhatsApp'
      ],
      price: '$350',
      whyItWorks: 'Todo incluido; ideal para familias que buscan seguridad y menos preocupación logística.'
    },
    {
      name: 'Transición y Lactancia',
      summary: 'Paquete parto y postparto',
      details: [
        '2 sesiones preparatorias finales de profilaxis',
        'Acompañamiento emocional cercano al parto',
        '2 sesiones de lactancia',
        '1 control postparto'
      ],
      price: '$130',
      whyItWorks: 'Enfoque en el momento decisivo; apoyo en el nacimiento y la lactancia temprana.'
    },
    {
      name: 'Salud Sexual y Planificación',
      summary: 'Pack especial',
      details: [
        '2 sesiones de consejería',
        'Seguimiento breve para resolver dudas'
      ],
      price: '$35–40',
      whyItWorks: 'Acompañamiento confidencial para decidir y cuidarte con tranquilidad.'
    }
  ];

  testimonials: Testimonial[] = [
    {
      name: 'Mariana y bebé Sofía',
      role: 'Control prenatal + lactancia',
      message: 'Con Darla sentí calma en cada visita. Me enseñó a respirar y a confiar en mi cuerpo.'
    },
    {
      name: 'Lucía P.',
      role: 'Acompañamiento Premium',
      message: 'Nunca me sentí sola en el embarazo. Las sesiones y los mensajes entre citas marcaron la diferencia.'
    },
    {
      name: 'Familia Ríos',
      role: 'Planificación familiar',
      message: 'Explicaciones claras y sin juicios. Ahora tenemos un plan que se adapta a nuestra vida.'
    }
  ];

  coverageAreas: string[] = [
    'Atención presencial a domicilio en zonas urbanas y periurbanas cercanas.',
    'Consultas virtuales para seguimiento y educación en salud.',
    'Red de referencias seguras para casos que requieran hospital o especialista.'
  ];

  ngOnInit() {
    this.startAutoPlay();
  }

  ngOnDestroy() {
    this.stopAutoPlay();
  }

  startAutoPlay() {
    this.intervalId = setInterval(() => {
      this.next();
    }, 6000);
  }

  stopAutoPlay() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
  }

  next() {
    this.currentSlide = (this.currentSlide + 1) % this.slides.length;
  }

  prev() {
    this.currentSlide = (this.currentSlide - 1 + this.slides.length) % this.slides.length;
  }

  setSlide(index: number) {
    this.currentSlide = index;
    this.stopAutoPlay();
    this.startAutoPlay();
  }
}
