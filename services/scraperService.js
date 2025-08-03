const puppeteer = require('puppeteer');
const { generateDemoReels, generateDemoCarousel } = require('./demoService');

class InstagramScraper {
  constructor() {
    this.browser = null;
    this.page = null;
  }

  async initBrowser() {
    if (!this.browser) {
      this.browser = await puppeteer.launch({
        headless: 'new',
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-accelerated-2d-canvas',
          '--no-first-run',
          '--no-zygote',
          '--single-process',
          '--disable-gpu'
        ]
      });
    }
    
    if (!this.page) {
      this.page = await this.browser.newPage();
      await this.page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36');
      await this.page.setViewport({ width: 1366, height: 768 });
    }
  }

  async closeBrowser() {
    if (this.page) {
      await this.page.close();
      this.page = null;
    }
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }
  }

  async searchInstagram(query, type = 'reels') {
    try {
      await this.initBrowser();
      
      // Criar nova página para cada busca
      const page = await this.browser.newPage();
      await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36');
      await page.setViewport({ width: 1366, height: 768 });
      
      // Navegar para a página de busca do Instagram
      const searchUrl = `https://www.instagram.com/explore/tags/${encodeURIComponent(query)}/`;
      console.log(`🔍 Navigating to: ${searchUrl}`);
      
      await page.goto(searchUrl, { 
        waitUntil: 'domcontentloaded',
        timeout: 30000 
      });

      // Aguardar o carregamento do conteúdo
      await new Promise(resolve => setTimeout(resolve, 5000));

      // Extrair dados dos posts
      const posts = await page.evaluate((postType) => {
        const results = [];
        
        // Selecionar elementos de posts
        const postElements = document.querySelectorAll('article a[href*="/p/"], article a[href*="/reel/"]');
        
        postElements.forEach((element, index) => {
          if (index >= 20) return; // Limitar a 20 posts
          
          const href = element.getAttribute('href');
          const img = element.querySelector('img');
          
          if (href && img) {
            const isReel = href.includes('/reel/');
            const isCarousel = element.querySelector('[aria-label*="carousel"]') || 
                             element.querySelector('svg[aria-label*="Carousel"]') ||
                             img.alt?.includes('carousel');
            
            // Filtrar por tipo se especificado
            if (postType === 'reels' && !isReel) return;
            if (postType === 'carousel' && !isCarousel && !isReel) return;
            
            const postData = {
              id: href.split('/')[2] || `post_${index}`,
              url: `https://www.instagram.com${href}`,
              type: isReel ? 'reel' : (isCarousel ? 'carousel' : 'post'),
              thumbnail: img.src || img.getAttribute('data-src'),
              alt: img.alt || '',
              timestamp: new Date().toISOString()
            };
            
            results.push(postData);
          }
        });
        
        return results;
      }, type);

      console.log(`✅ Found ${posts.length} ${type} posts`);
      
      // Fechar a página
      await page.close();
      
      return posts;

    } catch (error) {
      console.error(`❌ Error scraping ${type}:`, error.message);
      throw error;
    }
  }

  async getPostDetails(postUrl) {
    try {
      await this.initBrowser();
      
      // Criar nova página para cada busca de detalhes
      const page = await this.browser.newPage();
      await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36');
      await page.setViewport({ width: 1366, height: 768 });
      
      console.log(`🔍 Getting details for: ${postUrl}`);
      await page.goto(postUrl, { 
        waitUntil: 'domcontentloaded',
        timeout: 30000 
      });

      await new Promise(resolve => setTimeout(resolve, 2000));

      const details = await page.evaluate(() => {
        const result = {
          caption: '',
          likes: '',
          comments: '',
          author: '',
          location: '',
          hashtags: [],
          mentions: []
        };

        // Extrair caption
        const captionElement = document.querySelector('article div[data-testid="post-caption"] span, article h1');
        if (captionElement) {
          result.caption = captionElement.textContent.trim();
        }

        // Extrair autor
        const authorElement = document.querySelector('article header a[role="link"]');
        if (authorElement) {
          result.author = authorElement.textContent.trim();
        }

        // Extrair likes
        const likesElement = document.querySelector('article section button span[aria-label*="like"]');
        if (likesElement) {
          result.likes = likesElement.textContent.trim();
        }

        // Extrair hashtags e mentions do caption
        if (result.caption) {
          result.hashtags = (result.caption.match(/#\w+/g) || []).map(tag => tag.substring(1));
          result.mentions = (result.caption.match(/@\w+/g) || []).map(mention => mention.substring(1));
        }

        return result;
      });

      // Fechar a página
      await page.close();
      
      return details;

    } catch (error) {
      console.error('❌ Error getting post details:', error.message);
      return null;
    }
  }
}

// Instância singleton do scraper
const scraper = new InstagramScraper();

// Função para buscar reels
async function scrapeReels(query, limit = 10) {
  try {
    const posts = await scraper.searchInstagram(query, 'reels');
    
    // Se não encontrou posts reais, usar dados de demonstração
    if (posts.length === 0) {
      console.log('⚠️ No real posts found, using demo data');
      return generateDemoReels(query, limit);
    }
    
    const limitedPosts = posts.slice(0, limit);
    
    // Adicionar detalhes para alguns posts (limitado para não sobrecarregar)
    const detailedPosts = await Promise.all(
      limitedPosts.slice(0, Math.min(3, limitedPosts.length)).map(async (post) => {
        const details = await scraper.getPostDetails(post.url);
        return { ...post, details };
      })
    );

    // Retornar posts com e sem detalhes
    return [
      ...detailedPosts,
      ...limitedPosts.slice(detailedPosts.length)
    ];

  } catch (error) {
    console.error('❌ Error in scrapeReels, using demo data:', error.message);
    return generateDemoReels(query, limit);
  }
}

// Função para buscar carrosséis
async function scrapeCarousel(query, limit = 10) {
  try {
    const posts = await scraper.searchInstagram(query, 'carousel');
    
    // Se não encontrou posts reais, usar dados de demonstração
    if (posts.length === 0) {
      console.log('⚠️ No real posts found, using demo data');
      return generateDemoCarousel(query, limit);
    }
    
    const limitedPosts = posts.slice(0, limit);
    
    // Adicionar detalhes para alguns posts (limitado para não sobrecarregar)
    const detailedPosts = await Promise.all(
      limitedPosts.slice(0, Math.min(3, limitedPosts.length)).map(async (post) => {
        const details = await scraper.getPostDetails(post.url);
        return { ...post, details };
      })
    );

    // Retornar posts com e sem detalhes
    return [
      ...detailedPosts,
      ...limitedPosts.slice(detailedPosts.length)
    ];

  } catch (error) {
    console.error('❌ Error in scrapeCarousel, using demo data:', error.message);
    return generateDemoCarousel(query, limit);
  }
}

// Cleanup quando o processo termina
process.on('SIGINT', async () => {
  console.log('🛑 Shutting down scraper...');
  await scraper.closeBrowser();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('🛑 Shutting down scraper...');
  await scraper.closeBrowser();
  process.exit(0);
});

module.exports = {
  scrapeReels,
  scrapeCarousel,
  scraper
};

