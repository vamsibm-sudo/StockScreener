let allStocks = [];
let filteredStocks = [];
let currentView = 'table';

// Define priority columns order for display
const PRIORITY_COLUMNS = [
    'Ticker',
    'Company Name',
    'MCC Link',
    'MKT CAP',
    'STOCK PRICE',
    'PE',
    'FORWARD PE',
    'P/S',
    'EV/EBITDA',
    'REV',
    'REV YoY',
    'REV 5YR CAGR',
    'EBITDA',
    'EBITDA YoY',
    'EPS',
    'EPS YoY',
    'NI 5YR CAGR',
    'ROE',
    'CROCI',
    'GM',
    'OPmargin',
    'FCF',
    'FCF YoY',
    'ROA',
    'EV',
    'DIVIDEND %',
    'SHARES OUT',
    'Popular'
];

// Initialize app
document.addEventListener('DOMContentLoaded', async () => {
    console.log('Loading app...');
    
    // Load sections dropdown
    await loadSections();
    
    // Load all stocks
    await loadStocks();
    
    // Load stats for filter suggestions
    await loadStats();
    
    // Initial filter
    applyFilters();
});

// Load sections
async function loadSections() {
    try {
        const response = await fetch('/api/sections');
        const sections = await response.json();
        
        const select = document.getElementById('section-select');
        sections.forEach(section => {
            const option = document.createElement('option');
            option.value = section;
            option.textContent = section;
            select.appendChild(option);
        });
    } catch (err) {
        console.error('Error loading sections:', err);
    }
}

// Load all stocks
async function loadStocks() {
    try {
        const response = await fetch('/api/stocks');
        allStocks = await response.json();
        console.log(`Loaded ${allStocks.length} stocks`);
    } catch (err) {
        console.error('Error loading stocks:', err);
    }
}

// Load stats for ranges
async function loadStats() {
    try {
        const response = await fetch('/api/stats');
        const stats = await response.json();
        
        // Update max values
        if (stats.price) {
            document.getElementById('price-slider-min').max = Math.ceil(stats.price.max);
            document.getElementById('price-max').max = Math.ceil(stats.price.max);
        }
    } catch (err) {
        console.error('Error loading stats:', err);
    }
}

// Apply filters
async function applyFilters() {
    const section = document.getElementById('section-select').value;
    const search = document.getElementById('search-input').value;
    const minPrice = document.getElementById('price-min').value;
    const maxPrice = document.getElementById('price-max').value;
    const minMarketCap = document.getElementById('marketcap-min').value;
    const maxMarketCap = document.getElementById('marketcap-max').value;
    const minPE = document.getElementById('pe-min').value;
    const maxPE = document.getElementById('pe-max').value;
    const minPB = document.getElementById('pb-min').value;
    const maxPB = document.getElementById('pb-max').value;
    const sortBy = document.getElementById('sort-select').value;

    // Build query string
    const params = new URLSearchParams({
        section: section || 'all',
        search,
        minPrice,
        maxPrice,
        minMarketCap,
        maxMarketCap,
        minPE,
        maxPE,
        minPB,
        maxPB
    });

    try {
        const response = await fetch(`/api/stocks/filter?${params}`);
        const result = await response.json();
        
        filteredStocks = result.stocks || [];
        
        // Sort
        sortStocks(sortBy);
        
        // Display
        updateResults();
        
    } catch (err) {
        console.error('Error filtering stocks:', err);
    }
}

// Sort stocks
function sortStocks(sortBy) {
    switch(sortBy) {
        case 'ticker':
            filteredStocks.sort((a, b) => (a.Ticker || '').localeCompare(b.Ticker || ''));
            break;
        case 'price-asc':
            filteredStocks.sort((a, b) => (parseFloat(a['SHARE $'] || 0) || 0) - (parseFloat(b['SHARE $'] || 0) || 0));
            break;
        case 'price-desc':
            filteredStocks.sort((a, b) => (parseFloat(b['SHARE $'] || 0) || 0) - (parseFloat(a['SHARE $'] || 0) || 0));
            break;
        case 'marketcap-asc':
            filteredStocks.sort((a, b) => (parseFloat(a['MKT CAP'] || 0) || 0) - (parseFloat(b['MKT CAP'] || 0) || 0));
            break;
        case 'marketcap-desc':
            filteredStocks.sort((a, b) => (parseFloat(b['MKT CAP'] || 0) || 0) - (parseFloat(a['MKT CAP'] || 0) || 0));
            break;
        case 'pe-asc':
            filteredStocks.sort((a, b) => (parseFloat(a['PE'] || 0) || 0) - (parseFloat(b['PE'] || 0) || 0));
            break;
        case 'pe-desc':
            filteredStocks.sort((a, b) => (parseFloat(b['PE'] || 0) || 0) - (parseFloat(a['PE'] || 0) || 0));
            break;
    }
}

// Update results display
function updateResults() {
    document.getElementById('result-count').textContent = filteredStocks.length;
    
    if (currentView === 'table') {
        renderTableView();
    } else {
        renderCardsView();
    }
}

// Render table view
function renderTableView() {
    const tbody = document.getElementById('stocks-tbody');
    
    if (filteredStocks.length === 0) {
        tbody.innerHTML = '<tr><td colspan="100" class="no-data">No stocks found matching your filters</td></tr>';
        return;
    }

    // Get all keys from first stock to find all columns
    const allKeys = new Set();
    filteredStocks.forEach(stock => {
        Object.keys(stock).forEach(key => allKeys.add(key));
    });
    
    // Sort columns: priority first, then rest
    const displayKeys = [];
    PRIORITY_COLUMNS.forEach(col => {
        if (allKeys.has(col)) {
            displayKeys.push(col);
        }
    });
    // Add remaining columns
    Array.from(allKeys)
        .filter(k => !displayKeys.includes(k) && !['section'].includes(k))
        .sort()
        .forEach(k => displayKeys.push(k));
    
    // Update table headers dynamically
    const thead = document.querySelector('table thead tr');
    thead.innerHTML = displayKeys.map(key => `<th>${key}</th>`).join('');

    tbody.innerHTML = filteredStocks.map(stock => `
        <tr>
            ${displayKeys.map(key => {
                const value = stock[key];
                if (key === 'Ticker') {
                    return `<td class="ticker">
                        <a href="https://finviz.com/quote.ashx?t=${value}" target="_blank" title="View on Finviz">
                            ${escapeHtml(value || 'N/A')} 📊
                        </a>
                    </td>`;
                } else if (key === 'MCC Link' && value) {
                    const mccUrl = extractMccUrl(value);
                    if (mccUrl) {
                        return `<td><a href="${mccUrl}" target="_blank" class="pitch-link">READ PITCH</a></td>`;
                    }
                    return `<td class="pitch-link">READ PITCH</td>`;
                } else if (key === 'Company Name') {
                    return `<td><strong>${escapeHtml(formatValue(value))}</strong></td>`;
                } else {
                    return `<td>${escapeHtml(formatValue(value))}</td>`;
                }
            }).join('')}
        </tr>
    `).join('');
}

// Render cards view
function renderCardsView() {
    const container = document.getElementById('stocks-cards');
    
    if (filteredStocks.length === 0) {
        container.innerHTML = '<div class="no-data" style="grid-column: 1/-1;">No stocks found matching your filters</div>';
        return;
    }

    container.innerHTML = filteredStocks.map(stock => {
        // Get key columns for cards
        const keyMetrics = [
            'MKT CAP',
            'STOCK PRICE',
            'PE',
            'REV YoY',
            'EPS YoY',
            'ROE',
            'FCF YoY',
            'GM'
        ];
        
        return `
        <div class="stock-card">
            <div class="stock-card-header">
                <div>
                    <div class="stock-card-ticker">
                        <a href="https://finviz.com/quote.ashx?t=${stock.Ticker}" target="_blank" style="color: inherit; text-decoration: none;" title="View on Finviz">
                            ${escapeHtml(stock.Ticker || 'N/A')} 📊
                        </a>
                    </div>
                    <div class="stock-card-company" style="font-size: 0.9rem; color: #666; margin-top: 0.25rem;">
                        ${escapeHtml(stock['Company Name'] || 'N/A')}
                    </div>
                </div>
                <div class="stock-card-price">${stock['STOCK PRICE'] ? '$' + formatNumber(stock['STOCK PRICE']) : 'N/A'}</div>
            </div>
            ${stock['MCC Link'] ? (() => {
                const mccUrl = extractMccUrl(stock['MCC Link']);
                if (mccUrl) {
                    return `<a href="${mccUrl}" target="_blank" class="ready-pitch-btn">READ PITCH</a>`;
                }
                return `<div class="ready-pitch-btn" style="background: #ccc; cursor: default;">READ PITCH</div>`;
            })() : ''}
            <div class="stock-card-body">
                ${keyMetrics.map(key => {
                    const value = stock[key];
                    if (value === null || value === undefined || value === 'No data') return '';
                    return `
                    <div class="stock-card-field">
                        <span class="stock-card-label">${key}:</span>
                        <span class="stock-card-value">${formatValue(value)}</span>
                    </div>
                    `;
                }).join('')}
            </div>
            <div style="margin-top: 1rem; padding-top: 1rem; border-top: 1px solid var(--border);">
                <a href="https://finviz.com/quote.ashx?t=${stock.Ticker}" target="_blank" class="btn-finviz">
                    View on Finviz 📊
                </a>
            </div>
        </div>
        `;
    }).join('');
}

// Set view (table or cards)
function setView(view) {
    currentView = view;
    
    // Update buttons
    document.querySelectorAll('.btn-view').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    // Update displays
    document.querySelectorAll('.view-container').forEach(container => {
        container.classList.remove('active');
    });
    
    if (view === 'table') {
        document.getElementById('table-view').classList.add('active');
    } else {
        document.getElementById('cards-view').classList.add('active');
    }
    
    updateResults();
}

// Reset filters
function resetFilters() {
    document.getElementById('section-select').value = 'all';
    document.getElementById('search-input').value = '';
    document.getElementById('price-min').value = '';
    document.getElementById('price-max').value = '';
    document.getElementById('marketcap-min').value = '';
    document.getElementById('marketcap-max').value = '';
    document.getElementById('pe-min').value = '';
    document.getElementById('pe-max').value = '';
    document.getElementById('pb-min').value = '';
    document.getElementById('pb-max').value = '';
    document.getElementById('sort-select').value = 'ticker';
    document.getElementById('price-slider-min').value = 0;
    
    applyFilters();
}

// Utility functions
function formatNumber(value) {
    if (!value || value === 'No data') return 'N/A';
    const num = parseFloat(value);
    if (isNaN(num)) return value;
    if (Math.abs(num) >= 1000) {
        return (num / 1000).toFixed(1) + 'k';
    }
    return num.toFixed(2);
}

function formatValue(value) {
    if (!value || value === 'No data' || value === null) return 'N/A';
    if (typeof value === 'number') {
        return formatNumber(value);
    }
    return String(value);
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Extract URL from markdown format [text](url)
function extractMccUrl(mccLinkText) {
    if (!mccLinkText) return null;
    const match = String(mccLinkText).match(/\]\(([^)]+)\)/);
    return match ? match[1] : null;
}
