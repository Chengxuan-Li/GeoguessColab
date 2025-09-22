# Contributing to GeoGuessColab

Thank you for your interest in contributing to GeoGuessColab! This document provides guidelines and information for contributors.

## Development Setup

### Prerequisites

- Node.js 18+ 
- npm 8+
- Docker (optional, for containerized development)

### Getting Started

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd geoguesscolab
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment:**
   ```bash
   cp env.example .env
   # Edit .env with your configuration
   ```

4. **Start development servers:**
   ```bash
   npm run dev
   ```

This will start:
- Backend server at http://localhost:3000
- Frontend app at http://localhost:5173

### Docker Development

For containerized development:

```bash
# Using docker-compose for development
docker-compose -f docker-compose.dev.yml up --build

# Or build and run manually
docker build -t geoguesscolab .
docker run -p 3000:3000 --env-file .env geoguesscolab
```

## Project Structure

```
geoguesscolab/
├── frontend/          # React + Vite app
├── server/            # Express + Socket.IO server  
├── shared/            # Shared TypeScript types and utilities
├── public/            # Static assets and uploaded images
├── docker/            # Docker configuration
└── tests/             # Test suites
```

## Development Guidelines

### Code Style

- Use TypeScript for all new code
- Follow ESLint and Prettier configurations
- Use meaningful variable and function names
- Add JSDoc comments for complex functions

### Git Workflow

1. **Create a feature branch:**
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make your changes** following the coding guidelines

3. **Test your changes:**
   ```bash
   npm run test
   npm run lint
   ```

4. **Commit with descriptive messages:**
   ```bash
   git commit -m "feat: add new feature description"
   ```

5. **Push and create a pull request**

### Commit Message Format

We follow conventional commits:

- `feat:` New feature
- `fix:` Bug fix
- `docs:` Documentation changes
- `style:` Code style changes (formatting, etc.)
- `refactor:` Code refactoring
- `test:` Adding or updating tests
- `chore:` Maintenance tasks

### Pull Request Process

1. **Ensure your code:**
   - Passes all tests (`npm run test`)
   - Passes linting (`npm run lint`)
   - Builds successfully (`npm run build`)
   - Includes tests for new functionality

2. **Write a clear description:**
   - What changes were made
   - Why they were made
   - How to test the changes

3. **Request review** from maintainers

## Testing

### Running Tests

```bash
# Run all tests
npm run test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

### Writing Tests

- Write unit tests for utilities and services
- Write integration tests for API endpoints
- Write component tests for React components
- Aim for good test coverage

## API Development

### Adding New Endpoints

1. **Define types** in `shared/src/types/`
2. **Add validation schemas** in `shared/src/validation/`
3. **Create route handlers** in `server/src/routes/`
4. **Add service methods** in `server/src/services/`
5. **Update API client** in `frontend/src/lib/api.ts`

### Socket Events

1. **Define event types** in `shared/src/types/`
2. **Add server handlers** in `server/src/socket/handlers.ts`
3. **Add client handlers** in frontend components

## Frontend Development

### Component Guidelines

- Use functional components with hooks
- Follow React best practices
- Use TypeScript interfaces for props
- Implement proper error boundaries
- Add loading states and error handling

### State Management

- Use React Query for server state
- Use Zustand for client state
- Keep state as local as possible
- Use context providers sparingly

### Styling

- Use Tailwind CSS classes
- Follow the design system in `tailwind.config.js`
- Use semantic HTML elements
- Ensure accessibility compliance

## Database Changes

### Schema Changes

1. **Update Prisma schema** in `server/prisma/schema.prisma`
2. **Create migration:**
   ```bash
   cd server
   npx prisma migrate dev --name your-migration-name
   ```
3. **Update TypeScript types:**
   ```bash
   npx prisma generate
   ```

## Performance Considerations

### Backend

- Use database indexes appropriately
- Implement proper pagination
- Use connection pooling
- Monitor memory usage

### Frontend

- Implement code splitting
- Use React.memo for expensive components
- Optimize bundle size
- Implement proper caching strategies

## Security

### Best Practices

- Validate all inputs
- Sanitize user data
- Use HTTPS in production
- Implement rate limiting
- Keep dependencies updated

### Authentication

- Use secure session management
- Implement proper CSRF protection
- Hash passwords securely
- Use environment variables for secrets

## Deployment

### Production Checklist

- [ ] Environment variables configured
- [ ] Database migrations applied
- [ ] Static assets built
- [ ] Health checks configured
- [ ] Logging configured
- [ ] Monitoring setup

### Docker Production

```bash
# Build production image
docker build -t geoguesscolab .

# Run with docker-compose
docker-compose up -d
```

## Troubleshooting

### Common Issues

1. **Port conflicts:** Change ports in `.env` file
2. **Database connection:** Check `DATABASE_URL` configuration
3. **Socket connection:** Verify CORS settings
4. **Build failures:** Clear node_modules and reinstall

### Getting Help

- Check existing GitHub issues
- Create a new issue with detailed description
- Join our community discussions
- Contact maintainers directly

## Code of Conduct

Please note that this project follows a Code of Conduct. By participating, you agree to uphold this code.

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

Thank you for contributing to GeoGuessColab! 🎯🌍
