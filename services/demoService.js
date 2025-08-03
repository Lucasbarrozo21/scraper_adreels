// Serviço de demonstração para simular dados do Instagram
// Usado quando o scraping real não é possível devido a proteções do Instagram

function generateDemoReels(query, limit) {
  const demoReels = [];
  
  for (let i = 1; i <= limit; i++) {
    demoReels.push({
      id: `reel_${query}_${i}`,
      url: `https://www.instagram.com/reel/demo_${query}_${i}/`,
      type: 'reel',
      thumbnail: `https://picsum.photos/400/600?random=${i}`,
      alt: `Demo reel about ${query} #${i}`,
      timestamp: new Date().toISOString(),
      details: {
        caption: `Amazing ${query} content! 🎬 #${query} #reels #demo`,
        likes: `${Math.floor(Math.random() * 10000) + 100}`,
        comments: `${Math.floor(Math.random() * 500) + 10}`,
        author: `${query}_creator_${i}`,
        location: `${query.charAt(0).toUpperCase() + query.slice(1)} Location`,
        hashtags: [query, 'reels', 'demo', 'content'],
        mentions: [`${query}_brand`, 'instagram']
      }
    });
  }
  
  return demoReels;
}

function generateDemoCarousel(query, limit) {
  const demoCarousel = [];
  
  for (let i = 1; i <= limit; i++) {
    demoCarousel.push({
      id: `carousel_${query}_${i}`,
      url: `https://www.instagram.com/p/demo_${query}_${i}/`,
      type: 'carousel',
      thumbnail: `https://picsum.photos/400/400?random=${i + 100}`,
      alt: `Demo carousel about ${query} #${i}`,
      timestamp: new Date().toISOString(),
      details: {
        caption: `Beautiful ${query} carousel post! 📸 Swipe to see more amazing ${query} content. #${query} #carousel #demo`,
        likes: `${Math.floor(Math.random() * 15000) + 200}`,
        comments: `${Math.floor(Math.random() * 800) + 20}`,
        author: `${query}_photographer_${i}`,
        location: `${query.charAt(0).toUpperCase() + query.slice(1)} Studio`,
        hashtags: [query, 'carousel', 'demo', 'photography', 'content'],
        mentions: [`${query}_magazine`, 'photography_hub']
      }
    });
  }
  
  return demoCarousel;
}

module.exports = {
  generateDemoReels,
  generateDemoCarousel
};

