Get-ChildItem -Path "c:\Users\manan\Desktop\project" -Recurse -Include *.png,*.jpg,*.jpeg,*.svg,*.webp | 
    Where-Object { $_.FullName -notmatch 'node_modules' } | 
    ForEach-Object { Write-Host "$($_.FullName) ($($_.Length) bytes)" }
