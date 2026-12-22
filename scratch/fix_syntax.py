filepath = r"c:\Users\manan\Desktop\project\scratch\build_comprehensive_documentation.py"
with open(filepath, "r", encoding="utf-8") as f:
    text = f.read()

# Replace the broken multiline string
broken = '''sig_p.paragraph_format.line_spacing = 1.6
sig_p.add_run("_______________________________			_______________________________
")
sig_p.add_run("Internal Guide Signature				Head of Department Signature
")
sig_p.add_run("Name: ________________________				Name: ________________________
")
sig_p.add_run("Date: ________________________				Date: ________________________
")'''

fixed = '''sig_p.paragraph_format.line_spacing = 1.6
sig_p.add_run("_______________________________\\t\\t\\t_______________________________\\n")
sig_p.add_run("Internal Guide Signature\\t\\t\\t\\tHead of Department Signature\\n")
sig_p.add_run("Name: ________________________\\t\\t\\t\\tName: ________________________\\n")
sig_p.add_run("Date: ________________________\\t\\t\\t\\tDate: ________________________\\n")'''

text = text.replace('\r\n', '\n')
broken_normalized = broken.replace('\r\n', '\n')
if broken_normalized in text:
    text = text.replace(broken_normalized, fixed)
    print("Found and replaced successfully!")
else:
    import re
    text = re.sub(r'sig_p\.paragraph_format\.line_spacing = 1\.6.*?sig_p\.add_run\("Date:[^"]*"\)', fixed, text, flags=re.DOTALL)
    print("Replaced using regex!")

with open(filepath, "w", encoding="utf-8") as f:
    f.write(text)
print("File updated cleanly!")
