import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

interface BlogPost {
  title: string;
  excerpt: string;
  tags: string[];
  readTime: string;
  status: 'Publicado' | 'Borrador';
}

@Component({
  selector: 'app-blog',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './blog.component.html',
  styleUrl: './blog.component.scss'
})
export class BlogComponent {
  posts: BlogPost[] = [
    {
      title: 'Checklist prenatal: señales de alarma que debes conocer',
      excerpt: 'Una guía breve para reconocer signos que ameritan consulta inmediata y cómo reaccionar con calma.',
      tags: ['Prevención', 'Embarazo seguro'],
      readTime: '5 min',
      status: 'Publicado'
    },
    {
      title: 'Lactancia sin dolor: posiciones que ayudan desde el día uno',
      excerpt: 'Tips prácticos y posturas que suelo enseñar en visitas a domicilio para proteger el agarre y tu tranquilidad.',
      tags: ['Lactancia', 'Primeros días'],
      readTime: '6 min',
      status: 'Publicado'
    },
    {
      title: 'Planificación familiar: cómo elegir el método ideal para ti',
      excerpt: 'Un repaso de opciones con enfoque en salud sexual, autonomía y seguimiento responsable.',
      tags: ['Salud sexual', 'Planificación'],
      readTime: '7 min',
      status: 'Publicado'
    }
  ];
}
