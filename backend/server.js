const express = require('express');
const cors = require('cors');
const axios = require('axios');
const NodeCache = require('node-cache');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

const cache = new NodeCache({ 
  stdTTL: 3600,
  maxKeys: 100,
  checkperiod: 600
});

const NASA_API_KEY = process.env.NASA_API_KEY || 'DEMO_KEY';
const NASA_BASE_URL = 'https://api.nasa.gov/planetary/apod';

app.use(cors());
app.use(express.json());

const getCacheKey = (endpoint, params = {}) => {
  const paramStr = Object.keys(params)
    .sort()
    .map(k => `${k}=${params[k]}`)
    .join('&');
  return `${endpoint}${paramStr ? '?' + paramStr : ''}`;
};

const fetchFromNASA = async (params = {}) => {
  try {
    const response = await axios.get(NASA_BASE_URL, {
      params: {
        api_key: NASA_API_KEY,
        ...params
      }
    });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.msg || 'Failed to fetch from NASA API');
  }
};

app.get('/api/apod/today', async (req, res) => {
  try {
    const cacheKey = getCacheKey('today');
    const cached = cache.get(cacheKey);
    
    if (cached) {
      return res.json(cached);
    }

    const data = await fetchFromNASA();
    cache.set(cacheKey, data);
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/apod/date/:date', async (req, res) => {
  try {
    const { date } = req.params;
    const cacheKey = getCacheKey('date', { date });
    const cached = cache.get(cacheKey);
    
    if (cached) {
      return res.json(cached);
    }

    const data = await fetchFromNASA({ date });
    cache.set(cacheKey, data);
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/apod/range', async (req, res) => {
  try {
    const { start_date, end_date } = req.query;
    const cacheKey = getCacheKey('range', { start_date, end_date });
    const cached = cache.get(cacheKey);
    
    if (cached) {
      return res.json(cached);
    }

    const data = await fetchFromNASA({ start_date, end_date });
    cache.set(cacheKey, data);
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/apod/gallery', async (req, res) => {
  try {
    const count = parseInt(req.query.count) || 12;
    const cacheKey = getCacheKey('gallery', { count });
    const cached = cache.get(cacheKey);
    
    if (cached) {
      return res.json(cached);
    }

    const data = await fetchFromNASA({ count });
    cache.set(cacheKey, data);
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/cache/stats', (req, res) => {
  const stats = cache.getStats();
  res.json({
    keys: cache.keys().length,
    hits: stats.hits,
    misses: stats.misses,
    ksize: stats.ksize,
    vsize: stats.vsize
  });
});

app.delete('/api/cache/clear', (req, res) => {
  cache.flushAll();
  res.json({ message: 'Cache cleared successfully' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});