import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { trigger, transition, style, animate, query } from '@angular/animations';

interface ServiceItem {
  title: string;
  description: string;
  image: string;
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
  ctaContact: { text: string; link: string };
  ctaWhatsapp: { text: string; link: string };
  imageEffect?: string;
  bgImage: string;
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
        style({ opacity: 0 }),
        animate('350ms ease-out', style({ opacity: 1 })),
        query('.slide-image', [
          style({ opacity: 0, transform: 'scale(1.05)' }),
          animate('700ms ease-out', style({ opacity: 1, transform: 'scale(1)' }))
        ], { optional: true }),
        query('.hero__content h1', [
          style({ opacity: 0, transform: 'translateY(24px)' }),
          animate('400ms 120ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
        ], { optional: true }),
        query('.hero__content h2', [
          style({ opacity: 0, transform: 'translateY(20px)' }),
          animate('380ms 200ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
        ], { optional: true }),
        query('.hero__content .lead', [
          style({ opacity: 0, transform: 'translateY(16px)' }),
          animate('360ms 280ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
        ], { optional: true }),
        query('.hero__actions', [
          style({ opacity: 0, transform: 'translateY(12px)' }),
          animate('340ms 360ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
        ], { optional: true })
      ]),
      transition(':leave', [
        animate('400ms ease-in', style({ opacity: 0, transform: 'translateY(-8px)' }))
      ])
    ]),
    trigger('bgFade', [
      transition('* => *', [
        style({ opacity: 0 }),
        animate('700ms ease-out', style({ opacity: 1 }))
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
      title: 'Salud sexual y reproductiva',
      eyebrow: 'Bienestar Femenino',
      subtitle: 'Consultas ginecológicas y planificación familiar',
      lead: 'Un espacio seguro para resolver tus dudas y cuidar de tu salud íntima con total confidencialidad.',
      ctaContact: { text: 'Contacto', link: '#contacto' },
      ctaWhatsapp: { text: 'WhatsApp', link: 'https://wa.me/' },
      imageEffect: 'effect-3',
      bgImage: '/Slide1img.jpg'
    },
    {
      id: 2,
      title: 'Acompañamiento prenatal personalizado',
      eyebrow: 'Embarazo Consciente',
      subtitle: 'Preparación integral para el parto y la maternidad',
      lead: 'Disfruta de tu embarazo con la seguridad de estar en las mejores manos. Monitoreo constante y educación.',
      ctaContact: { text: 'Contacto', link: '#contacto' },
      ctaWhatsapp: { text: 'WhatsApp', link: 'https://wa.me/' },
      imageEffect: 'effect-2',
      bgImage: '/Slide2img.jpg'
    },
    {
      id: 3,
      title: 'Postparto y apoyo a la lactancia',
      eyebrow: 'Salud integral para la mujer',
      subtitle: 'Obstetra · Cuidado de la mujer · Salud sexual y reproductiva',
      lead: 'Prevención, acompañamiento y confianza para la mujer en cada etapa.',
      ctaContact: { text: 'Contacto', link: '#contacto' },
      ctaWhatsapp: { text: 'WhatsApp', link: 'https://wa.me/' },
      imageEffect: 'effect-1',
      bgImage: '/Slide3img.jpg'
    },
  ];

  services: ServiceItem[] = [
    { title: 'Control prenatal a domicilio', description: 'Seguimiento clA-nico cercano y humano en la comodidad de tu casa.', image: 'kitimg.png' },
    { title: 'Profilaxis prenatal', description: 'PreparaciA3n fA-sica y emocional para un parto mA?s seguro y tranquilo.', image: 'ecografia.jpg' },
    { title: 'Asesoría en lactancia', description: 'TAccnicas prA?cticas y acompaA?amiento para un inicio de lactancia exitoso.', image: 'prenatal.jpg' },
    { title: 'Control postparto a domicilio', description: 'Chequeos integrales para mamA? y bebAc con enfoque respetuoso.', image: 'postpartoimg.jpg' },
    { title: 'Planificación familiar y salud sexual', description: 'ConsejerA-a personalizada y basada en evidencia para decidir con libertad.', image: 'womens.jpg' },
    { title: 'Profilaxis prenatal', description: 'Refuerza tu bienestar con sesiones enfocadas en respiraciA3n, movilidad y calma para el parto.', image: 'pregnantExc.png' }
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
    this.updateHeroImage();
    this.startAutoPlay();
  }

  ngOnDestroy() {
    this.stopAutoPlay();
  }

  startAutoPlay() {
    this.intervalId = setInterval(() => {
      this.next();
    }, 8000);
  }

  stopAutoPlay() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
  }

  next() {
    this.currentSlide = (this.currentSlide + 1) % this.slides.length;
    this.updateHeroImage();
  }

  prev() {
    this.currentSlide = (this.currentSlide - 1 + this.slides.length) % this.slides.length;
    this.updateHeroImage();
  }

  setSlide(index: number) {
    this.currentSlide = index;
    this.stopAutoPlay();
    this.startAutoPlay();
    this.updateHeroImage();
  }

  updateHeroImage() {
    if (typeof document === 'undefined') {
      return;
    }
    const root = document.documentElement;
    const currentImage = this.slides[this.currentSlide]?.bgImage;
    if (root && currentImage) {
      root.style.setProperty('--hero-slide-image', `url(${currentImage})`);
    }
  }
}



