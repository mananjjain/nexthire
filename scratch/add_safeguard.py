filepath = r"c:\Users\manan\Desktop\project\scratch\build_comprehensive_documentation.py"
with open(filepath, "r", encoding="utf-8") as f:
    text = f.read()

target = """# Save client docx
doc.save(OUTPUT_DOCX_CLIENT)
print(f"Saved client template docx to: {OUTPUT_DOCX_CLIENT}")"""

replacement = """# Save client docx with exception handling if opened in MS Word
try:
    doc.save(OUTPUT_DOCX_CLIENT)
    print(f"Saved client template docx to: {OUTPUT_DOCX_CLIENT}")
except Exception as e:
    alt_client = os.path.join(os.path.dirname(OUTPUT_DOCX_CLIENT), "NextHire_Documentation.docx")
    doc.save(alt_client)
    print(f"Could not overwrite {OUTPUT_DOCX_CLIENT} (likely open in Word). Saved copy to: {alt_client}")"""

target_norm = target.replace('\r\n', '\n')
text_norm = text.replace('\r\n', '\n')

if target_norm in text_norm:
    text_norm = text_norm.replace(target_norm, replacement)
    with open(filepath, "w", encoding="utf-8") as f:
        f.write(text_norm)
    print("Safeguard added successfully!")
else:
    print("Target not found.")
