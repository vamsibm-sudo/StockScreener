import openpyxl
import html

wb = openpyxl.load_workbook('MicroCapClub Screening Tool (1).xlsx', data_only=True)

# Get all sheet names
sheets = wb.sheetnames

# Start building HTML
html_parts = []
html_parts.append("""<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>MicroCapClub Stock Data</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: Arial, sans-serif; background: #f5f5f5; }
        header { background: #333; color: white; padding: 20px; text-align: center; }
        nav { background: #444; padding: 10px; position: sticky; top: 0; overflow-x: auto; }
        nav a { 
            display: inline-block; padding: 10px 15px; color: white; 
            text-decoration: none; border-right: 1px solid #666; 
            transition: background 0.3s; white-space: nowrap;
        }
        nav a:hover { background: #555; }
        .container { max-width: 1200px; margin: 0 auto; padding: 20px; }
        .section { display: none; background: white; padding: 20px; border-radius: 5px; margin-bottom: 20px; }
        .section.active { display: block; }
        section h2 { margin-bottom: 15px; color: #333; border-bottom: 2px solid #4CAF50; padding-bottom: 10px; }
        table { 
            width: 100%; border-collapse: collapse; margin-top: 10px;
            font-size: 13px;
        }
        th { 
            background: #4CAF50; color: white; padding: 10px; text-align: left; 
            position: sticky; top: 50px; font-weight: bold;
        }
        td { padding: 8px 10px; border-bottom: 1px solid #ddd; }
        tr:hover { background: #f9f9f9; }
        tr:nth-child(even) { background: #f0f0f0; }
        .ticker { font-weight: bold; color: #4CAF50; }
        .ticker a { color: #4CAF50; text-decoration: none; }
        .ticker a:hover { text-decoration: underline; }
        .row-count { font-size: 12px; color: #666; margin-top: 10px; }
    </style>
</head>
<body>
    <header>
        <h1>📊 MicroCapClub Stock Data Browser</h1>
        <p>Navigate through stock data by region and sector</p>
    </header>
    
    <nav id="nav-menu">
""")

# Add navigation links
for sheet_name in sheets:
    safe_name = sheet_name.replace(" ", "-").replace(" - ", "-")
    html_parts.append(f'        <a href="#" onclick="showSection(\'{safe_name}\'); return false;">{html.escape(sheet_name)}</a>\n')

html_parts.append("""    </nav>
    
    <div class="container">
""")

# Add content for each sheet
for sheet_idx, sheet_name in enumerate(sheets):
    print(f"Processing sheet {sheet_idx + 1}/{len(sheets)}: {sheet_name}...")
    
    safe_name = sheet_name.replace(" ", "-").replace(" - ", "-")
    ws = wb[sheet_name]
    
    # Get headers directly
    headers = []
    for cell in ws[1]:
        if cell.value is None or str(cell.value).strip() == "":
            break
        headers.append(str(cell.value))
    
    html_parts.append(f'    <section class="section" id="{safe_name}">\n')
    html_parts.append(f'        <h2>{html.escape(sheet_name)}</h2>\n')
    html_parts.append('        <table>\n')
    html_parts.append('            <thead>\n')
    html_parts.append('                <tr>\n')
    
    for header in headers[:15]:  # Limit to first 15 columns
        html_parts.append(f'                    <th>{html.escape(header)}</th>\n')
    
    html_parts.append('                </tr>\n')
    html_parts.append('            </thead>\n')
    html_parts.append('            <tbody>\n')
    
    # Add data rows (skip header row)
    row_count = 0
    for row in ws.iter_rows(min_row=2, max_row=200, values_only=True):  # Limit to 200 rows per sheet
        if row[0] is None:  # Skip empty rows
            break
        row_count += 1
        html_parts.append('                <tr>\n')
        for i in range(len(headers)):
            cell = row[i] if i < len(row) else None
            if i == 0 and cell:  # First column is ticker
                ticker = str(cell).strip()
                html_parts.append(f'                    <td class="ticker"><a href="#{safe_name}-{ticker}">{html.escape(ticker)}</a></td>\n')
            else:
                value = "" if cell is None else str(cell)
                html_parts.append(f'                    <td>{html.escape(value)}</td>\n')
        html_parts.append('                </tr>\n')
    
    html_parts.append('            </tbody>\n')
    html_parts.append('        </table>\n')
    html_parts.append(f'        <p class="row-count">{row_count} stocks found</p>\n')
    html_parts.append('    </section>\n\n')

# Add JavaScript for section switching
html_parts.append("""
    </div>

    <script>
        function showSection(sectionId) {
            const sections = document.querySelectorAll('.section');
            sections.forEach(s => s.classList.remove('active'));
            
            const selected = document.getElementById(sectionId);
            if (selected) {
                selected.classList.add('active');
                document.documentElement.scrollTop = 0;
            }
        }
        
        window.addEventListener('load', () => {
            const firstSection = document.querySelector('.section');
            if (firstSection) {
                firstSection.classList.add('active');
            }
        });
    </script>
</body>
</html>
""")

# Write to file
with open('index.html', 'w', encoding='utf-8') as f:
    f.write(''.join(html_parts))

print(f"✅ Website created: index.html")
print(f"📊 Total sheets: {len(sheets)}")
