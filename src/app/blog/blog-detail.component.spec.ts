import { TestBed, ComponentFixture } from '@angular/core/testing';
import { BlogDetailComponent } from './blog-detail.component';
import { BlogContentService } from './blog-content.service';
import { SeoService } from '../core/seo.service';
import { of } from 'rxjs';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { BlogPost } from './blog.model';

describe('BlogDetailComponent (invalid slug)', () => {
  let component: BlogDetailComponent;
  let fixture: ComponentFixture<BlogDetailComponent>;
  let mockBlogService: jasmine.SpyObj<BlogContentService>;
  let mockSeoService: jasmine.SpyObj<SeoService>;

  beforeEach(async () => {
    mockBlogService = jasmine.createSpyObj('BlogContentService', ['getPost']);
    mockSeoService = jasmine.createSpyObj('SeoService', ['setPage']);
    mockBlogService.getPost.and.returnValue(of(null));

    await TestBed.configureTestingModule({
      imports: [BlogDetailComponent],
      providers: [
        { provide: BlogContentService, useValue: mockBlogService },
        { provide: SeoService, useValue: mockSeoService },
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: of(convertToParamMap({ slug: 'invalid-slug' }))
          }
        }
      ],
      schemas: [NO_ERRORS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(BlogDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should handle invalid slug gracefully without crashing', () => {
    expect(component.post()).toBeNull();
    expect(component.loading()).toBe(false);
  });
});

// Wave 2 — T0014: BlogDetailComponent must provide its own markdown
// rendering (provideMarkdown is removed from the root app.config).
describe('BlogDetailComponent (valid slug + markdown rendering)', () => {
  let component: BlogDetailComponent;
  let fixture: ComponentFixture<BlogDetailComponent>;
  let mockBlogService: jasmine.SpyObj<BlogContentService>;
  let mockSeoService: jasmine.SpyObj<SeoService>;

  beforeEach(async () => {
    mockBlogService = jasmine.createSpyObj('BlogContentService', ['getPost']);
    mockSeoService = jasmine.createSpyObj('SeoService', ['setPage']);

    const validPost: BlogPost = {
      title: 'Lactancia en las primeras 72 horas',
      excerpt: 'Una guía breve para las primeras horas',
      image: 'blog-post/placeholder.webp',
      categories: ['postparto-lactancia'],
      publishedAt: '2025-06-11',
      content: [],
      markdownBody: '## Una sección\n\nHola **mundo** desde markdown.'
    };
    mockBlogService.getPost.and.returnValue(of(validPost));

    await TestBed.configureTestingModule({
      imports: [BlogDetailComponent],
      providers: [
        { provide: BlogContentService, useValue: mockBlogService },
        { provide: SeoService, useValue: mockSeoService },
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: of(convertToParamMap({ slug: 'lactancia-materna-primeras-72-horas' }))
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(BlogDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should set post() from a valid slug', () => {
    expect(component.post()).toBeTruthy();
    expect(component.post()!.title).toBe('Lactancia en las primeras 72 horas');
  });

  it('should render the markdown body inside the article', () => {
    const article: HTMLElement | null = fixture.nativeElement.querySelector('article');
    expect(article).withContext('Blog detail must render an <article>').toBeTruthy();

    // Markdown ## → <h2>, **mundo** → <strong>mundo</strong>.
    const h2: HTMLElement | null = article!.querySelector('h2');
    expect(h2).withContext('markdown ## should render as <h2>').toBeTruthy();
    expect(h2!.textContent?.trim()).toBe('Una sección');

    const strong: HTMLElement | null = article!.querySelector('strong');
    expect(strong).withContext('markdown ** should render as <strong>').toBeTruthy();
    expect(strong!.textContent?.trim()).toBe('mundo');

    // The visible article text should not contain raw markdown tokens.
    const visibleText = (article!.textContent ?? '').replace(/\s+/g, ' ').trim();
    expect(visibleText).toContain('Una sección');
    expect(visibleText).toContain('Hola');
    expect(visibleText).toContain('mundo');
    expect(visibleText).not.toContain('**');
  });
});
