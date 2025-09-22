# GeoGuessColab Setup Script for Windows
# This script sets up the development environment for GeoGuessColab

Write-Host "🚀 Setting up GeoGuessColab development environment..." -ForegroundColor Green

# Check if Node.js is installed
try {
    $nodeVersion = node -v
    Write-Host "✅ Node.js version: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js is not installed. Please install Node.js 18+ and try again." -ForegroundColor Red
    Write-Host "   Visit: https://nodejs.org/" -ForegroundColor Yellow
    exit 1
}

# Check Node.js version
$versionNumber = [int]($nodeVersion -replace 'v(\d+)\..*', '$1')
if ($versionNumber -lt 18) {
    Write-Host "❌ Node.js version 18+ is required. Current version: $nodeVersion" -ForegroundColor Red
    Write-Host "   Please upgrade Node.js and try again." -ForegroundColor Yellow
    exit 1
}

# Check if npm is installed
try {
    $npmVersion = npm -v
    Write-Host "✅ npm version: $npmVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ npm is not installed. Please install npm and try again." -ForegroundColor Red
    exit 1
}

# Install dependencies
Write-Host "📦 Installing dependencies..." -ForegroundColor Blue
npm install

# Build shared package first
Write-Host "🔨 Building shared package..." -ForegroundColor Blue
Set-Location shared
npm run build
Set-Location ..

# Create .env file if it doesn't exist
if (!(Test-Path .env)) {
    Write-Host "📝 Creating .env file from template..." -ForegroundColor Blue
    Copy-Item env.example .env
    Write-Host "⚠️  Please edit .env file with your configuration before starting the server." -ForegroundColor Yellow
} else {
    Write-Host "✅ .env file already exists" -ForegroundColor Green
}

# Create necessary directories
Write-Host "📁 Creating necessary directories..." -ForegroundColor Blue
New-Item -ItemType Directory -Force -Path data | Out-Null
New-Item -ItemType Directory -Force -Path public/images | Out-Null
New-Item -ItemType Directory -Force -Path server/data | Out-Null

# Generate session secrets if not set
$envContent = Get-Content .env -Raw
if ($envContent -notmatch "SESSION_SECRET=" -or $envContent -match "SESSION_SECRET=your-session-secret-key-here") {
    Write-Host "🔐 Generating session secrets..." -ForegroundColor Blue
    
    # Generate random secrets
    $sessionSecret = [System.Convert]::ToBase64String([System.Security.Cryptography.RandomNumberGenerator]::GetBytes(32))
    $csrfSecret = [System.Convert]::ToBase64String([System.Security.Cryptography.RandomNumberGenerator]::GetBytes(32))
    
    # Update .env file
    if (Test-Path .env) {
        $envContent = $envContent -replace "SESSION_SECRET=.*", "SESSION_SECRET=$sessionSecret"
        $envContent = $envContent -replace "CSRF_SECRET=.*", "CSRF_SECRET=$csrfSecret"
        Set-Content .env $envContent
    }
    
    Write-Host "✅ Generated secure session secrets" -ForegroundColor Green
}

# Check if Docker is available
try {
    $dockerVersion = docker --version
    $dockerComposeVersion = docker-compose --version
    Write-Host "✅ Docker and Docker Compose are available" -ForegroundColor Green
    Write-Host "🐳 You can use 'docker-compose up' to run the application in containers" -ForegroundColor Blue
} catch {
    Write-Host "⚠️  Docker not found. You can still run the application with 'npm run dev'" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "🎉 Setup completed successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Edit .env file with your configuration (especially ADMIN_PASSWORD)" -ForegroundColor White
Write-Host "2. Run 'npm run dev' to start development servers" -ForegroundColor White
Write-Host "3. Open http://localhost:5173 in your browser" -ForegroundColor White
Write-Host ""
Write-Host "Available commands:" -ForegroundColor Cyan
Write-Host "  npm run dev          - Start development servers" -ForegroundColor White
Write-Host "  npm run build        - Build for production" -ForegroundColor White
Write-Host "  npm run test         - Run tests" -ForegroundColor White
Write-Host "  npm run lint         - Run linter" -ForegroundColor White
Write-Host "  npm run docker:build - Build Docker image" -ForegroundColor White
Write-Host ""
Write-Host "For more information, see README.md" -ForegroundColor Cyan
