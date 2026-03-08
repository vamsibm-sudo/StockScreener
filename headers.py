import openpyxl

wb = openpyxl.load_workbook('MicroCapClub Screening Tool (1).xlsx', data_only=True)
ws = wb['RawData']

# Get headers from row 1
headers = []
for col_idx, cell in enumerate(ws.iter_cols(min_row=1, max_row=1, values_only=True)[0], 1):
    if cell is not None:
        headers.append(cell)

print(f"Total columns: {len(headers)}\n")
for i, h in enumerate(headers, 1):
    print(f"{i}: {h}")
