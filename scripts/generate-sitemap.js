const fs = require('fs');
const path = require('path');

const BLOG_DIR = path.join(__dirname, '../public/blog');
const SITEMAP_PATH = path.join(__dirname, '../public/sitemap.xml');
const BASE_URL = 'https://obs-darla-tamayo.netlify.app';

function generate() {
  const urls = [
    { loc: `${BASE_URL}/`, changefreq: 'weekly', priority: '1.0' },
    { loc: `${BASE_URL}/blog`, changefreq: 'weekly', priority: '0.8' }
  ];

  if (fs.existsSync(BLOG_DIR)) {
    const files = fs.readdirSync(BLOG_DIR).filter(file => file.endsWith('.md'));
    
    files.forEach(file => {
      const filePath = path.join(BLOG_DIR, file);
      const content = fs.readFileSync(filePath, 'utf-8');
      
      // Filter out drafts
      const draftMatch = content.match(/draft:\s*(true|false)/);
      const isDraft = draftMatch && draftMatch[1] === 'true';
      if (isDraft) return;

      const slugMatch = content.match(/slug:\s*["']?([^"'\r\n]+)["']?/);
      const dateMatch = content.match(/date:\s*([\d-]+|["'][\d-]+["'])/);
      
      if (slugMatch) {
        const slug = slugMatch[1];
        let date = dateMatch ? dateMatch[1] : '2026-06-11';
        // strip quotes if any
        date = date.replace(/['"]/g, '');
        urls.push({
          loc: `${BASE_URL}/blog/${slug}`,
          lastmod: date,
          changefreq: 'monthly',
          priority: '0.6'
        });
      }
    });
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(url => `  <url>
    <loc>${url.loc}</loc>
    ${url.lastmod ? `    <lastmod>${url.lastmod}</lastmod>` : ''}
    <changefreq>${url.changefreq}</changefreq>
    <priority>${url.priority}</priority>
  </url>`).join('\n')}
</urlset>`;

  fs.writeFileSync(SITEMAP_PATH, xml, 'utf-8');
  console.log(`Sitemap generated successfully at ${SITEMAP_PATH} with ${urls.length} URLs.`);
}

generate();
