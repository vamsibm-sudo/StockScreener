import openpyxl

wb = openpyxl.load_workbook('MicroCapClub Screening Tool (1).xlsx', data_only=True)
ws = wb['RawData']

# Get all headers with column letters
headers = []
for col_idx, cell in enumerate(ws[1], 1):
    if cell.value is None:
        break
    headers.append((col_idx, cell.value))

print(f"Total columns: {len(headers)}\n")
print("All columns:")
for col_idx, header in headers:
    print(f"Col {col_idx}: {header}")

print("\n\nFirst 3 data rows (first 45 columns):")
for row_num in range(2, 4):
    row_data = []
    for col_idx in range(1, min(46, len(headers) + 1)):
        cell = ws.cell(row=row_num, column=col_idx)
        row_data.append(cell.value)
    print(f"\nRow {row_num}: {row_data[:10]}")  # Show first 10 values
