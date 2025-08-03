const { generateDemoReels, generateDemoCarousel } = require('./demoService');

// Versão simplificada que usa apenas dados de demonstração
// Ideal para desenvolvimento e demonstração da API

async function scrapeReels(query, limit = 10) {
  try {
    console.log(`🎬 Generating demo reels for query: "${query}"`);
    
    // Simular delay de rede
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const results = generateDemoReels(query, limit);
    console.log(`✅ Generated ${results.length} demo reels`);
    
    return results;
    
  } catch (error) {
    console.error('❌ Error in scrapeReels:', error.message);
    throw error;
  }
}

async function scrapeCarousel(query, limit = 10) {
  try {
    console.log(`🎠 Generating demo carousel posts for query: "${query}"`);
    
    // Simular delay de rede
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const results = generateDemoCarousel(query, limit);
    console.log(`✅ Generated ${results.length} demo carousel posts`);
    
    return results;
    
  } catch (error) {
    console.error('❌ Error in scrapeCarousel:', error.message);
    throw error;
  }
}

module.exports = {
  scrapeReels,
  scrapeCarousel
};

