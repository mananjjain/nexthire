import docx

doc = docx.Document(r"c:\Users\manan\Desktop\project\client\src\doc\4. ProjectName_Documentation.docx")

print(f"Total paragraphs: {len(doc.paragraphs)}")
print(f"Total tables: {len(doc.tables)}")

for i, p in enumerate(doc.paragraphs):
    if p.text.strip():
        print(f"P[{i}] (style={p.style.name}): {repr(p.text)}")

for t_idx, table in enumerate(doc.tables):
    print(f"\nTable {t_idx} (rows={len(table.rows)}, cols={len(table.columns)}):")
    for r_idx, row in enumerate(table.rows):
        row_text = [cell.text.strip().replace('\n', ' ') for cell in row.cells]
        print(f"  Row {r_idx}: {row_text}")
