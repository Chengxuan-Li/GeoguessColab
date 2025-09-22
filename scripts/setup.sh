#!/bin/bash

# GeoGuessColab Setup Script
# This script sets up the development environment for GeoGuessColab

set -e

echo "🚀 Setting up GeoGuessColab development environment..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ and try again."
    echo "   Visit: https://nodejs.org/"
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version 18+ is required. Current version: $(node -v)"
    echo "   Please upgrade Node.js and try again."
    exit 1
fi

echo "✅ Node.js version: $(node -v)"

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm and try again."
    exit 1
fi

echo "✅ npm version: $(npm -v)"

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Build shared package first
echo "🔨 Building shared package..."
cd shared && npm run build && cd ..

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "📝 Creating .env file from template..."
    cp env.example .env
    echo "⚠️  Please edit .env file with your configuration before starting the server."
else
    echo "✅ .env file already exists"
fi

# Create necessary directories
echo "📁 Creating necessary directories..."
mkdir -p data
mkdir -p public/images
mkdir -p server/data

# Generate session secrets if not set
if ! grep -q "SESSION_SECRET=" .env || [ "$(grep "SESSION_SECRET=" .env | cut -d'=' -f2)" = "your-session-secret-key-here" ]; then
    echo "🔐 Generating session secrets..."
    SESSION_SECRET=$(openssl rand -base64 32 2>/dev/null || node -e "console.log(require('crypto').randomBytes(32).toString('base64'))")
    CSRF_SECRET=$(openssl rand -base64 32 2>/dev/null || node -e "console.log(require('crypto').randomBytes(32).toString('base64'))")
    
    # Update .env file
    if [ -f .env ]; then
        sed -i.bak "s/SESSION_SECRET=.*/SESSION_SECRET=$SESSION_SECRET/" .env
        sed -i.bak "s/CSRF_SECRET=.*/CSRF_SECRET=$CSRF_SECRET/" .env
        rm .env.bak 2>/dev/null || true
    fi
    
    echo "✅ Generated secure session secrets"
fi

# Check if Docker is available
if command -v docker &> /dev/null && command -v docker-compose &> /dev/null; then
    echo "✅ Docker and Docker Compose are available"
    echo "🐳 You can use 'docker-compose up' to run the application in containers"
else
    echo "⚠️  Docker not found. You can still run the application with 'npm run dev'"
fi

echo ""
echo "🎉 Setup completed successfully!"
echo ""
echo "Next steps:"
echo "1. Edit .env file with your configuration (especially ADMIN_PASSWORD)"
echo "2. Run 'npm run dev' to start development servers"
echo "3. Open http://localhost:5173 in your browser"
echo ""
echo "Available commands:"
echo "  npm run dev          - Start development servers"
echo "  npm run build        - Build for production"
echo "  npm run test         - Run tests"
echo "  npm run lint         - Run linter"
echo "  npm run docker:build - Build Docker image"
echo ""
echo "For more information, see README.md"
