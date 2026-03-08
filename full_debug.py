import openpyxl

wb = openpyxl.load_workbook('MicroCapClub Screening Tool (1).xlsx', data_only=True)
ws = wb['RawData']

# Get ALL columns (including empty ones to find MCC Link)
headers = []
for col_idx in range(1, 100):  # Check up to 100 columns
    cell = ws.cell(row=1, column=col_idx)
    headers.append((col_idx, cell.value))
    if col_idx > 50 and cell.value is None:
        # Stop if we've gone 20 columns past the last header
        break

print(f"Total columns scanned: {len(headers)}\n")
print("All columns:")
for col_idx, header in headers:
    if header is None:
        print(f"Col {col_idx}: [EMPTY]")
    else:
        print(f"Col {col_idx}: {header}")

# Check first data row
print("\n\nFirst stock data:")
first_row = []
for col_idx in range(1, len(headers) + 1):
    cell = ws.cell(row=2, column=col_idx)
    first_row.append(cell.value)

for i, (col_idx, header) in enumerate(headers):
    print(f"Col {col_idx:2d} ({header or '[EMPTY]'}): {first_row[i] if i < len(first_row) else 'N/A'}")
