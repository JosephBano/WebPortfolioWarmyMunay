import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { BLOG_CATEGORIES, BLOG_POSTS } from './blog.data';
import { BlogCategory, BlogCategoryBlock, BlogPost } from './blog.model';
import { FooterComponent } from '../shared/footer/footer.component';

@Component({
  selector: 'app-blog-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, FooterComponent],
  templateUrl: './blog-detail.component.html',
  styleUrl: './blog-detail.component.scss'
})
export class BlogDetailComponent implements OnInit {
  post?: BlogPost;
  categories: BlogCategoryBlock[] = BLOG_CATEGORIES;

  constructor(private route: ActivatedRoute) {}

  ngOnInit(): void {
    const slug = this.route.snapshot.paramMap.get('slug');
    this.post = BLOG_POSTS.find((item) => item.slug === slug);
  }

  categoryLabel(category: BlogCategory): string {
    const match = this.categories.find((item) => item.key === category);
    return match ? match.title : 'Blog';
  }
}
