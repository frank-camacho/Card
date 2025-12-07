$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $MyInvocation.MyCommand.Path

function Start-App {
  param(
    [string]$Name,
    [string]$Path,
    [string]$Command
  )

  $ps = "cd `"$Path`"; $Command"
  Start-Process -FilePath "powershell" -ArgumentList "-NoExit", $ps -WindowStyle Normal
  Write-Host "Launching $Name -> $Command"
}

# Backend API
Start-App -Name "Backend" -Path "$root\backend" -Command "npm install; npm run dev"

# Frontend App (user)
Start-App -Name "Frontend App" -Path "$root\frontend\app" -Command "npm install; npm run dev -- --host --port 5173"

# Frontend Admin
Start-App -Name "Frontend Admin" -Path "$root\frontend\admin" -Command "npm install; npm run dev -- --host --port 5174"

# Open landing and frontends
Start-Process "http://localhost:5173"
Start-Process "http://localhost:5174"
Start-Process "$root\index.html"
