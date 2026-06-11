import { TestBed, ComponentFixture } from '@angular/core/testing';
import { BlogComponent } from './blog.component';
import { BlogContentService } from './blog-content.service';
import { SeoService } from '../core/seo.service';
import { of } from 'rxjs';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

describe('BlogComponent', () => {
  let component: BlogComponent;
  let fixture: ComponentFixture<BlogComponent>;
  let mockBlogService: jasmine.SpyObj<BlogContentService>;
  let mockSeoService: jasmine.SpyObj<SeoService>;

  beforeEach(async () => {
    mockBlogService = jasmine.createSpyObj('BlogContentService', ['getPosts']);
    mockSeoService = jasmine.createSpyObj('SeoService', ['setPage']);
    mockBlogService.getPosts.and.returnValue(of([
      {
        title: 'Test Post',
        excerpt: 'Test excerpt',
        image: 'img.png',
        categories: ['salud-sexual-reproductiva'],
        publishedAt: '2026-06-11',
        content: ['p1']
      }
    ]));

    await TestBed.configureTestingModule({
      imports: [BlogComponent],
      providers: [
        { provide: BlogContentService, useValue: mockBlogService },
        { provide: SeoService, useValue: mockSeoService },
        { provide: ActivatedRoute, useValue: { paramMap: of(new Map()) } }
      ],
      schemas: [NO_ERRORS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(BlogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should load posts into signal on init', () => {
    expect(component.posts().length).toBe(1);
    expect(component.posts()[0].title).toBe('Test Post');
  });
});
