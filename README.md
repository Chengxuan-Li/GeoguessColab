# GeoGuessColab

A browser-only, multi-user "GeoGuessr-style" web app with admin-hosted rounds and contender participation. Features realtime play, countdown timers, distance-based scoring, and cumulative leaderboards.

## Features

- 🎯 **Multi-user gameplay** - Admin hosts, contenders join with session keys
- ⏱️ **Realtime countdown** - Server-controlled timers with live updates
- 🗺️ **Interactive maps** - Place guesses on world maps with distance scoring
- 📊 **Live leaderboards** - Real-time scoring and cumulative rankings
- 🎨 **Question bank management** - Upload and manage image-answer pairs
- 📈 **CSV export** - Export game results and statistics
- 🔒 **Secure sessions** - Role-based access with HTTP-only cookies

## Development Status

### ✅ Completed
- **Project Structure** - Complete monorepo with shared types
- **Backend Core** - Express server with Socket.IO, authentication, and API routes
- **Frontend Core** - React app with routing, authentication, and basic UI
- **Database Schema** - Prisma setup with SQLite for sessions, questions, and guesses
- **Docker Setup** - Production and development containerization
- **Real-time Communication** - Socket.IO event system for live gameplay
- **Scoring System** - Haversine distance calculation and exponential point curves

### 🚧 In Development
- **Game Logic** - Round lifecycle, timer management, and state transitions
- **Question Bank UI** - Admin interface for uploading and managing images
- **Interactive Maps** - MapLibre GL integration for guess placement
- **Persistence Layer** - Database operations and session management
- **Export Features** - CSV generation and data export functionality

### 📋 Planned
- **Map Integration** - Full interactive map functionality
- **Image Upload** - Drag-and-drop question image management
- **Advanced Scoring** - Customizable point curves and difficulty settings
- **Mobile Responsiveness** - Touch-optimized interface
- **Accessibility** - Screen reader support and keyboard navigation
- **Testing Suite** - Unit and integration tests
- **Performance Optimization** - Caching and bundle optimization

## Tech Stack

- **Frontend**: React + Vite, TypeScript, TailwindCSS, MapLibre GL
- **Backend**: Node.js + TypeScript, Express, Socket.IO
- **Database**: SQLite with Prisma ORM
- **State Management**: React Query + Zustand
- **Deployment**: Docker containerization

## Quick Start

> **📋 For a complete setup guide, see [QUICKSTART.md](QUICKSTART.md)**

### Prerequisites

- Node.js 18+ 
- npm 8+

### Installation

1. **Clone and install dependencies:**
   ```bash
   git clone <repository-url>
   cd geoguesscolab
   npm install
   ```

2. **Set up environment:**
   ```bash
   cp env.example .env
   # Edit .env with your configuration (especially ADMIN_PASSWORD)
   ```

3. **Start development servers:**
   ```bash
   npm run dev
   ```

This starts:
- Backend server at http://localhost:3000
- Frontend app at http://localhost:5173

### First Time Setup

1. **Access the admin panel** at http://localhost:5173/admin/login
2. **Login** with your admin password from `.env`
3. **Create a session** or join an existing one
4. **Upload question images** to build your question bank (coming soon)
5. **Share the session key** with contenders

### Windows Users

Use the PowerShell setup script for automatic configuration:
```powershell
.\scripts\setup.ps1
```

## Environment Variables

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `ADMIN_PASSWORD` | Admin login password | Yes | - |
| `PORT` | Server port | No | 3000 |
| `SESSION_KEY_LENGTH` | Length of session keys | No | 6 |
| `DATABASE_URL` | SQLite database path | No | `file:./data/geoguesscolab.db` |
| `STATIC_BASE_URL` | Base URL for static assets | No | `http://localhost:3000` |
| `CORS_ORIGIN` | Allowed CORS origin | No | `http://localhost:5173` |
| `SESSION_SECRET` | Session encryption key | Yes | - |
| `CSRF_SECRET` | CSRF protection key | Yes | - |

## Project Structure

```
geoguesscolab/
├── frontend/          # React + Vite app
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── hooks/
│   │   └── stores/
│   └── package.json
├── server/            # Express + Socket.IO server
│   ├── src/
│   │   ├── routes/
│   │   ├── socket/
│   │   ├── services/
│   │   └── models/
│   └── package.json
├── shared/            # Shared TypeScript types and utilities
│   ├── src/
│   │   ├── types/
│   │   ├── validation/
│   │   └── utils/
│   └── package.json
├── public/            # Static assets and uploaded images
│   └── images/
├── data/              # SQLite database (created automatically)
├── docker/            # Docker configuration
└── tests/             # Test suites
```

## Game Flow

### 1. Admin Setup
- Login with admin password
- Create or join a game session
- Configure game settings (rounds, duration, etc.)
- Upload and manage question images
- Start the game

### 2. Contender Participation
- Join with session key + nickname
- Wait in lobby for game to start
- View question images during rounds
- Place guesses on interactive maps
- View results and leaderboard

### 3. Round Lifecycle
- Admin starts a round with countdown timer
- Contenders place/adjust guesses until timer expires
- Results revealed with distance scoring
- Leaderboard updated with cumulative scores
- Repeat for configured number of rounds

## Scoring System

Points are calculated using the Haversine formula for distance and an exponential decay curve:

```
distance_km = haversine(guess_lat, guess_lng, answer_lat, answer_lng)
points = max(0, round(1000 * exp(-distance_km / 50)))
```

- **1000 points**: Perfect guess (0km distance)
- **368 points**: ~50km distance
- **50 points**: ~150km distance
- **0 points**: >300km distance

## API Reference

### REST Endpoints

- `POST /auth/admin/login` - Admin authentication
- `POST /session` - Create or join session (admin)
- `GET /session/:key` - Get session info
- `GET /session/:key/leaderboard` - Get current leaderboard
- `GET /questions` - List questions (admin)
- `POST /questions` - Upload question (admin)
- `PUT /questions/:id` - Update question (admin)
- `DELETE /questions/:id` - Delete question (admin)
- `GET /session/:key/export.csv` - Export game results

### Socket Events

**Client → Server:**
- `session:join` - Join session as contender
- `admin:login` - Admin authentication
- `admin:session:createOrJoin` - Create/join session
- `admin:settings:update` - Update game settings
- `admin:round:start` - Start a round
- `admin:round:forceEnd` - Force end current round
- `guess:submit` - Submit guess coordinates

**Server → Client:**
- `session:state` - Current session state
- `lobby:update` - Lobby player list
- `round:begin` - Round started
- `round:tick` - Timer countdown
- `round:locked` - No more guesses accepted
- `round:reveal` - Round results revealed
- `leaderboard:update` - Updated standings
- `session:ended` - Game finished

## Development

### Available Scripts

- `npm run dev` - Start both frontend and backend in development
- `npm run build` - Build all packages for production
- `npm run test` - Run all test suites
- `npm run lint` - Lint all packages
- `npm run format` - Format code with Prettier

### Adding New Features

1. **Types**: Add to `shared/src/types/`
2. **Validation**: Add schemas to `shared/src/validation/`
3. **Backend**: Add routes to `server/src/routes/` and socket handlers to `server/src/socket/`
4. **Frontend**: Add components to `frontend/src/components/` and pages to `frontend/src/pages/`

## Deployment

### Docker

```bash
# Build image
npm run docker:build

# Run container
npm run docker:run
```

### Manual Deployment

1. **Build the application:**
   ```bash
   npm run build
   ```

2. **Start the production server:**
   ```bash
   cd server
   npm start
   ```

3. **Serve static files** from `frontend/dist/` via your preferred web server

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For issues and questions:
1. Check existing GitHub issues
2. Create a new issue with detailed description
3. Include steps to reproduce any bugs

---

**Happy GeoGuessing!** 🌍🎯
