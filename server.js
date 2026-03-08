const express = require('express');
const compression = require('compression');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(compression());
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Load stock data
let stockData = {};
try {
    const dataPath = path.join(__dirname, 'public/data/stocks.json');
    stockData = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
    console.log('✅ Stock data loaded');
} catch (err) {
    console.error('❌ Error loading stock data:', err.message);
}

// API: Get all stocks flattened
app.get('/api/stocks', (req, res) => {
    const allStocks = [];
    for (const [section, stocks] of Object.entries(stockData)) {
        if (section !== 'RawData') {
            allStocks.push(...stocks);
        }
    }
    res.json(allStocks);
});

// API: Get stocks with filters
app.get('/api/stocks/filter', (req, res) => {
    const {
        section,
        minPrice,
        maxPrice,
        minMarketCap,
        maxMarketCap,
        minPE,
        maxPE,
        minPB,
        maxPB,
        search
    } = req.query;

    let allStocks = [];
    
    // Get stocks from selected section or all sections
    if (section && section !== 'all') {
        allStocks = stockData[section] || [];
    } else {
        for (const [sectName, stocks] of Object.entries(stockData)) {
            if (sectName !== 'RawData') {
                allStocks.push(...stocks);
            }
        }
    }

    // Apply filters
    let filtered = allStocks.filter(stock => {
        // Search filter
        if (search) {
            const searchLower = search.toLowerCase();
            if (!stock.Ticker || !stock.Ticker.toLowerCase().includes(searchLower)) {
                return false;
            }
        }

        // Price filter
        const price = parseFloat(stock['Price'] || stock['SHARE $'] || 0);
        if (minPrice && price < parseFloat(minPrice)) return false;
        if (maxPrice && price > parseFloat(maxPrice)) return false;

        // Market Cap filter
        const marketCap = parseFloat(stock['MKT CAP'] || 0);
        if (minMarketCap && marketCap < parseFloat(minMarketCap)) return false;
        if (maxMarketCap && marketCap > parseFloat(maxMarketCap)) return false;

        // PE filter
        const pe = parseFloat(stock['PE'] || 0);
        if (minPE && pe < parseFloat(minPE)) return false;
        if (maxPE && pe > parseFloat(maxPE)) return false;

        // P/B filter
        const pb = parseFloat(stock['P/B'] || 0);
        if (minPB && pb < parseFloat(minPB)) return false;
        if (maxPB && pb > parseFloat(maxPB)) return false;

        return true;
    });

    res.json({
        total: filtered.length,
        stocks: filtered.slice(0, 1000) // Limit to 1000 results
    });
});

// API: Get sections (for dropdown)
app.get('/api/sections', (req, res) => {
    const sections = Object.keys(stockData).filter(s => s !== 'RawData');
    res.json(sections);
});

// API: Get stock stats (for filter ranges)
app.get('/api/stats', (req, res) => {
    let allStocks = [];
    for (const [section, stocks] of Object.entries(stockData)) {
        if (section !== 'RawData') {
            allStocks.push(...stocks);
        }
    }

    const prices = allStocks.map(s => parseFloat(s['SHARE $'] || 0)).filter(p => p > 0);
    const marketCaps = allStocks.map(s => parseFloat(s['MKT CAP'] || 0)).filter(m => m > 0);
    const pes = allStocks.map(s => parseFloat(s['PE'] || 0)).filter(p => p > 0 && p < 1000);
    const pbs = allStocks.map(s => parseFloat(s['P/B'] || 0)).filter(p => p > 0);

    res.json({
        price: {
            min: Math.min(...prices),
            max: Math.max(...prices)
        },
        marketCap: {
            min: Math.min(...marketCaps),
            max: Math.max(...marketCaps)
        },
        pe: {
            min: Math.min(...pes),
            max: Math.max(...pes)
        },
        pb: {
            min: Math.min(...pbs),
            max: Math.max(...pbs)
        }
    });
});

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Serve index.html for all other routes
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public/index.html'));
});

app.listen(PORT, () => {
    console.log(`🚀 Stock Screener running on http://localhost:${PORT}`);
});
