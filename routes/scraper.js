const express = require('express');
const router = express.Router();
const { scrapeReels, scrapeCarousel } = require('../services/simpleScraperService');

// Endpoint para pesquisar reels
router.post('/reels', async (req, res) => {
  try {
    const { query, limit = 10 } = req.body;
    
    if (!query) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Query parameter is required'
      });
    }

    console.log(`🎬 Searching for reels with query: "${query}"`);
    
    const results = await scrapeReels(query, limit);
    
    res.status(200).json({
      success: true,
      query,
      limit,
      count: results.length,
      data: results,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('Error in reels endpoint:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to scrape reels',
      details: error.message
    });
  }
});

// Endpoint para pesquisar carrosséis
router.post('/carousel', async (req, res) => {
  try {
    const { query, limit = 10 } = req.body;
    
    if (!query) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Query parameter is required'
      });
    }

    console.log(`🎠 Searching for carousel posts with query: "${query}"`);
    
    const results = await scrapeCarousel(query, limit);
    
    res.status(200).json({
      success: true,
      query,
      limit,
      count: results.length,
      data: results,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('Error in carousel endpoint:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to scrape carousel posts',
      details: error.message
    });
  }
});

// Endpoint para busca geral (GET)
router.get('/search', async (req, res) => {
  try {
    const { q: query, type = 'reels', limit = 10 } = req.query;
    
    if (!query) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Query parameter "q" is required'
      });
    }

    let results;
    if (type === 'carousel') {
      results = await scrapeCarousel(query, parseInt(limit));
    } else {
      results = await scrapeReels(query, parseInt(limit));
    }
    
    res.status(200).json({
      success: true,
      query,
      type,
      limit: parseInt(limit),
      count: results.length,
      data: results,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('Error in search endpoint:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to perform search',
      details: error.message
    });
  }
});

module.exports = router;

