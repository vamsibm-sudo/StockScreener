import openpyxl

wb = openpyxl.load_workbook('MicroCapClub Screening Tool (1).xlsx')
print("Sheet names:", wb.sheetnames)
print("\n" + "="*50 + "\n")

# Read first sheet
ws = wb.active
print(f"Active sheet: {ws.title}")
print(f"Dimensions: {ws.dimensions}")
print("\nFirst 50 rows:")

for i, row in enumerate(ws.iter_rows(min_row=1, max_row=50, values_only=True), 1):
    print(f"Row {i}: {row}")
