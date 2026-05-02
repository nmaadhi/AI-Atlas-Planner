$envPath = "D:\project\travel-app\.env"
if (Test-Path $envPath) {
  Get-Content $envPath | ForEach-Object {
    $line = $_.Trim()
    if ($line -and -not $line.StartsWith("#") -and $line.Contains("=")) {
      $name, $value = $line.Split("=", 2)
      [Environment]::SetEnvironmentVariable($name.Trim(), $value.Trim(), "Process")
    }
  }
}

$env:PYTHONPATH = "D:\project\travel-app\.pydeps"
Set-Location "D:\project\travel-app\backend"
& "C:\Users\aathi\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe" -m uvicorn main:app --host 127.0.0.1 --port 8000 *> "D:\project\travel-app\backend-dev.log"
