Add-Type -AssemblyName System.IO.Compression.FileSystem

function Read-DocxText($path) {
    Write-Host "=========================================="
    Write-Host "READING: $path"
    Write-Host "=========================================="
    $zip = [System.IO.Compression.ZipFile]::OpenRead($path)
    
    Write-Host "--- MEDIA / ENTRIES ---"
    foreach ($entry in $zip.Entries) {
        if ($entry.FullName.StartsWith("word/media/")) {
            Write-Host "MEDIA: $($entry.FullName) ($($entry.Length) bytes)"
        }
    }

    $docEntry = $zip.GetEntry("word/document.xml")
    if ($docEntry) {
        $stream = $docEntry.Open()
        $reader = New-Object System.IO.StreamReader($stream)
        $content = $reader.ReadToEnd()
        $reader.Close()
        $stream.Close()
        
        # Replace w:p with newline to preserve paragraph separation
        $cleanText = $content -replace '<w:p[^>]*>', "`n" -replace '<[^>]+>', ''
        # Decode XML entities
        $cleanText = [System.Net.WebUtility]::HtmlDecode($cleanText)
        Write-Host "--- DOCUMENT TEXT ---"
        Write-Host $cleanText
    }
    
    $zip.Dispose()
}

Read-DocxText "c:\Users\manan\Desktop\project\client\src\doc\3.index.docx"
Read-DocxText "c:\Users\manan\Desktop\project\client\src\doc\4. ProjectName_Documentation.docx"
