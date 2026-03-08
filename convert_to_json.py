import openpyxl
import json
import os
import glob
import re

# Find the Excel file
excel_files = glob.glob('*Screening Tool*.xlsx')
if not excel_files:
    print("ERROR: Excel file not found!")
    exit(1)

excel_file = excel_files[0]
print(f"Using file: {excel_file}\n")

# Define the column order for display (prioritize useful columns)
PRIORITY_COLUMNS = [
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
]

# Load workbook  
wb_data = openpyxl.load_workbook(excel_file, data_only=True)  # data_only=True to get calculated values, not formulas
wb_formulas = openpyxl.load_workbook(excel_file, data_only=False)  # Keep raw version for MCC Link column only

# Get all sheet names (exclude RawData and Graveyard)
sheets = [s for s in wb_data.sheetnames if s not in ['RawData', 'Graveyard']]
all_data = {}

# Process each sheet
for sheet_name in sheets:
    print(f"Processing: {sheet_name}...", end='', flush=True)
    ws_data = wb_data[sheet_name]
    ws_formulas = wb_formulas[sheet_name]
    
    # Get headers from first row
    headers = []
    first_mcc_link_col = None  # Track only the FIRST MCC Link column
    mcc_link_columns_seen = 0  # Count how many MCC Link columns we've seen
    for col_idx in range(1, ws_data.max_column + 1):
        cell = ws_data.cell(row=1, column=col_idx)
        if cell.value is None:
            break
        header_name = str(cell.value)
        
        # Skip duplicate "MCC Link" columns (keep only the first one)
        if 'MCC Link' in header_name:
            mcc_link_columns_seen += 1
            if mcc_link_columns_seen == 1:
                first_mcc_link_col = col_idx
                headers.append((col_idx, header_name))
            # Skip all other "MCC Link" columns (column 5 in the US - Technology sheet is a formula duplicate)
        else:
            headers.append((col_idx, header_name))
    
    print(f" ({len(headers)} columns)", end='', flush=True)
    
    sheet_data = []
    row_count = 0
    
    # Get data rows (start from row 2)
    for row_idx in range(2, ws_data.max_row + 1):
        ticker_cell = ws_data.cell(row=row_idx, column=1)
        ticker = ticker_cell.value
        
        if ticker is None:
            break
        
        # Create record with ALL columns from Excel
        record = {}
        record['Ticker'] = str(ticker).strip()
        
        # Add all columns with their values
        for col_idx, header_name in headers:
            value = None
            
            # For MCC Link column, get from formula version to preserve markdown format
            if col_idx == first_mcc_link_col:
                cell_formula = ws_formulas.cell(row=row_idx, column=col_idx)
                value = cell_formula.value
            else:
                # For all other columns, get calculated values from data_only version
                cell = ws_data.cell(row=row_idx, column=col_idx)
                value = cell.value
            
            record[header_name] = value
        
        # Add section metadata
        record['section'] = sheet_name
        
        sheet_data.append(record)
        row_count += 1
    
    all_data[sheet_name] = sheet_data
    print(f" - {row_count} stocks")

# Save to JSON
output_dir = 'public/data'
os.makedirs(output_dir, exist_ok=True)

with open(f'{output_dir}/stocks.json', 'w', encoding='utf-8') as f:
    json.dump(all_data, f, ensure_ascii=False, indent=2, default=str)

# Close workbooks
wb_data.close()
wb_formulas.close()

print(f"\nData saved to {output_dir}/stocks.json")
print(f"Total sheets: {len(all_data)}")
print(f"Total stocks: {sum(len(v) for v in all_data.values())}")

