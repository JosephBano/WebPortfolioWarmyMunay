import { TestBed, ComponentFixture } from '@angular/core/testing';
import { BlogDetailComponent } from './blog-detail.component';
import { BlogContentService } from './blog-content.service';
import { SeoService } from '../core/seo.service';
import { of } from 'rxjs';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ActivatedRoute, convertToParamMap } from '@angular/router';

describe('BlogDetailComponent', () => {
  let component: BlogDetailComponent;
  let fixture: ComponentFixture<BlogDetailComponent>;
  let mockBlogService: jasmine.SpyObj<BlogContentService>;
  let mockSeoService: jasmine.SpyObj<SeoService>;

  beforeEach(async () => {
    mockBlogService = jasmine.createSpyObj('BlogContentService', ['getPost']);
    mockSeoService = jasmine.createSpyObj('SeoService', ['setPage']);
    mockBlogService.getPost.and.returnValue(of(null)); // Mock invalid slug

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
