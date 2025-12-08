import { Routes } from '@angular/router';
import { HomeComponent } from './home/home.component';
import { BlogComponent } from './blog/blog.component';
import { BlogDetailComponent } from './blog/blog-detail.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'blog/:slug', component: BlogDetailComponent },
  { path: 'blog', component: BlogComponent }
];
