# MicroCapClub Stock Screener

Advanced web-based stock screener for MicroCapClub data with advanced filtering, sorting, and visualization.

## Features

- 📊 **1700+ Stocks** - Complete MicroCapClub dataset
- 🔍 **Advanced Filtering** - Filter by region, sector, price, market cap, P/E, P/B ratios
- 📈 **Multiple Views** - Table and card views for different browsing experiences
- 🔗 **Finviz Integration** - Direct links to Finviz charts for detailed analysis
- 🎯 **Smart Sorting** - Sort by ticker, price, market cap, P/E ratio, and more
- 📱 **Responsive Design** - Works seamlessly on desktop, tablet, and mobile
- ⚡ **Fast & Lightweight** - Optimized performance with compression

## Local Development

### Prerequisites
- Node.js 18.x or higher
- npm or yarn

### Setup

1. Clone the repository:
```bash
git clone https://github.com/yourusername/microcapclub-stock-screener.git
cd microcapclub-stock-screener
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

4. Open browser to: `http://localhost:3000`

## Deployment

### Option 1: Railway (Recommended)

1. Create account at [railway.app](https://railway.app)

2. Connect your GitHub repository:
   - Go to Dashboard → New Project → GitHub Repo
   - Select your repository
   - Railway will auto-detect Node.js

3. Set environment variables (optional):
   - `PORT` - Default is 3000

4. Deploy:
   - Automatic on every push to main branch
   - Or click "Deploy" button manually

Your app will be live at: `https://your-project.up.railway.app`

### Option 2: Heroku

1. Create account at [heroku.com](https://www.heroku.com)

2. Install Heroku CLI:
```bash
npm install -g heroku
heroku login
```

3. Create and deploy:
```bash
heroku create your-app-name
git push heroku main
```

4. View logs:
```bash
heroku logs --tail
```

### Option 3: GitHub Pages (Static Export)

For static hosting, first build using:
```bash
npm run export
```

Then push the `dist/` folder to GitHub Pages.

### Option 4: Vercel

1. Connect GitHub repo at [vercel.com](https://vercel.com)
2. Select the repository
3. Vercel auto-detects Node.js configuration
4. Click Deploy

## API Endpoints

### Get all stocks
```
GET /api/stocks
```

### Get stocks with filters
```
GET /api/stocks/filter?section=US-Technology&minPrice=10&maxPrice=100&minPE=5&maxPE=20
```

Query parameters:
- `section` - Filter by region/sector (or 'all')
- `search` - Search by ticker
- `minPrice`, `maxPrice` - Price range
- `minMarketCap`, `maxMarketCap` - Market cap range (millions)
- `minPE`, `maxPE` - P/E ratio range
- `minPB`, `maxPB` - P/B ratio range

### Get sections
```
GET /api/sections
```

### Get statistics
```
GET /api/stats
```

Returns min/max values for all major metrics.

## Data Structure

The application loads stock data from `public/data/stocks.json` with the following structure:

```json
{
  "US - Technology": [
    {
      "Ticker": "AAPL",
      "Price": 150.25,
      "MKT CAP": 2800000,
      "PE": 28.5,
      "P/B": 35.2,
      "EPS": 5.28,
      "REV": 383285,
      "ROE": 0.8743,
      "section": "US - Technology",
      ...other metrics
    }
  ],
  ...
}
```

## File Structure

```
.
├── server.js                 # Express server
├── package.json             # Dependencies and scripts
├── Procfile                 # Heroku/Railway config
├── railway.json             # Railway configuration
├── README.md               # This file
├── .gitignore             # Git ignore file
├── convert_to_json.py     # Excel to JSON converter
└── public/
    ├── index.html         # Main HTML
    ├── styles.css         # Styling
    ├── app.js            # Frontend JavaScript
    └── data/
        └── stocks.json   # Stock data
```

## Updating Data

To update stock data from Excel:

1. Replace the Excel file: `MicroCapClub Screening Tool (1).xlsx`

2. Run converter:
```bash
python convert_to_json.py
```

3. Commit and push changes:
```bash
git add public/data/stocks.json
git commit -m "Update stock data"
git push
```

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (iOS Safari, Chrome Mobile)

## Performance

- Gzip compression enabled
- CORS headers configured
- API responses limited to 1000 results per query
- Optimized for sub-100ms response times

## Troubleshooting

### Port already in use
```bash
PORT=3001 npm start
```

### Data not loading
```bash
# Check if stocks.json exists
ls public/data/stocks.json

# Regenerate data
python convert_to_json.py
```

### Deployment issues
Check logs:
- Railway: Dashboard → Logs
- Heroku: `heroku logs --tail`

## Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push branch: `git push origin feature/amazing-feature`
5. Open Pull Request

## License

ISC

## Support

For issues or questions:
- Open GitHub Issue
- Check existing issues/discussions

## Future Enhancements

- [ ] Real-time data updates
- [ ] Watchlist feature
- [ ] Export to CSV/Excel
- [ ] Advanced charting
- [ ] Portfolio tracking
- [ ] Email alerts
- [ ] Dark mode
- [ ] API authentication

---

**Happy Stock Screening! 📈**
