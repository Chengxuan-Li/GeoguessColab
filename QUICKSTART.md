# Quick Start Guide

Get GeoGuessColab running in 5 minutes!

## Prerequisites

- Node.js 18+ and npm 8+
- Git

## Option 1: Quick Setup (Recommended)

### Windows (PowerShell)
```powershell
# Clone and setup
git clone <repository-url>
cd geoguesscolab
.\scripts\setup.ps1

# Edit .env file with your admin password
notepad .env

# Start development
npm run dev
```

### macOS/Linux
```bash
# Clone and setup
git clone <repository-url>
cd geoguesscolab
chmod +x scripts/setup.sh
./scripts/setup.sh

# Edit .env file with your admin password
nano .env

# Start development
npm run dev
```

## Option 2: Manual Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Build Shared Package
```bash
cd shared && npm run build && cd ..
```

### 3. Create Environment File
```bash
cp env.example .env
```

Edit `.env` and set your admin password:
```env
ADMIN_PASSWORD=your-secure-password-here
```

### 4. Start Development Servers
```bash
npm run dev
```

This starts:
- Backend server at http://localhost:3000
- Frontend app at http://localhost:5173

## Option 3: Docker Setup

```bash
# Build and run with Docker Compose
docker-compose up --build

# Or for development
docker-compose -f docker-compose.dev.yml up --build
```

## First Time Usage

1. **Open the app** at http://localhost:5173
2. **Admin login** at http://localhost:5173/admin/login
   - Use the password from your `.env` file
3. **Create a session** in the admin dashboard
4. **Share the session key** with players
5. **Players join** at http://localhost:5173/join

## Development Commands

```bash
# Start development servers
npm run dev

# Build for production
npm run build

# Run tests
npm run test

# Run linter
npm run lint

# Build Docker image
npm run docker:build
```

## Troubleshooting

### Port Already in Use
If port 3000 or 5173 is busy:
1. Edit `.env` file and change `PORT=3000` to `PORT=3001`
2. Edit `frontend/vite.config.ts` and change proxy target port

### Database Issues
```bash
# Reset database (development only)
cd server
npx prisma migrate reset
npx prisma db seed
```

### Connection Issues
- Check that both frontend and backend servers are running
- Verify `.env` configuration
- Check browser console for errors

## Next Steps

- Read the full [README.md](README.md) for detailed documentation
- Check [CONTRIBUTING.md](CONTRIBUTING.md) for development guidelines
- Explore the codebase structure in the README

## Need Help?

- Check existing GitHub issues
- Create a new issue with detailed description
- Review the troubleshooting section in README.md

---

**Happy GeoGuessing!** 🌍🎯
