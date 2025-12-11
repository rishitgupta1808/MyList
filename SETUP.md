# Application Setup & Run Guide

This guide will help you set up and run the OTT My List application from scratch.

## Prerequisites

- Node.js 20+ installed
- Docker and Docker Compose installed (for local development)
- MongoDB and Redis (or use Docker Compose)
- Git

## Quick Start (Using Docker Compose)

### Step 1: Clone and Navigate
```bash
cd ott
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Set Up Environment Variables
```bash
# Copy the example environment file
cp env.example .env

# Edit .env with your configuration (optional for local development)
# For local Docker setup, defaults should work
```

### Step 4: Start Services with Docker Compose
```bash
# Start MongoDB, Redis, App, and Worker
docker-compose up -d

# Check if services are running
docker-compose ps
```

### Step 5: Run Database Migrations (Indexes)
```bash
# This creates all necessary indexes
npm run migrate
```

### Step 6: Seed Initial Data
```bash
# Seed users, movies, TV shows, and sample lists
npm run seed
```

### Step 7: Verify Application is Running
```bash
# Check health endpoint
curl http://localhost:3000/api/health

# Should return:
# {"status":"healthy","timestamp":"...","services":{"database":"up","redis":"up"}}
```

### Step 8: Test the API
```bash
# Add item to list
curl -X POST http://localhost:3000/api/my-list/items \
  -H "Content-Type: application/json" \
  -H "x-user-id: user-1" \
  -d '{"contentId": "movie-1"}'

# Get list
curl http://localhost:3000/api/my-list/items?page=1&limit=20 \
  -H "x-user-id: user-1"
```

## Manual Setup (Without Docker)

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Set Up Environment Variables
```bash
cp env.example .env
```

Edit `.env` with your MongoDB and Redis connection strings:
```bash
MONGODB_URI=mongodb://localhost:27017/ott
REDIS_URL=redis://localhost:6379
```

### Step 3: Start MongoDB and Redis
```bash
# MongoDB (if installed locally)
mongod

# Redis (if installed locally)
redis-server
```

### Step 4: Run Migrations
```bash
npm run migrate
```

### Step 5: Seed Data
```bash
npm run seed
```

### Step 6: Start Application
```bash
# Terminal 1: Start API server
npm run dev

# Terminal 2: Start worker (for processing events)
npm run worker
```

## Available Scripts

### Development
```bash
npm run dev          # Start API server with hot reload
npm run worker       # Start event processor worker
```

### Database Operations
```bash
npm run migrate      # Create database indexes
npm run seed         # Seed test data (100 users, 500 movies, 200 TV shows, 50 lists)
npm run clear        # Clear all data from database and cache
```

### Testing
```bash
npm test             # Run all tests
npm run test:integration  # Run integration tests
npm run test:performance  # Run performance tests
```

### Build & Production
```bash
npm run build        # Compile TypeScript to JavaScript
npm start            # Start production server (requires build first)
```

## Database Migrations

MongoDB doesn't require traditional migrations like SQL databases, but we create indexes for performance.

### What Migrations Do:
- Create indexes on `userId` for fast lookups
- Create compound indexes for uniqueness constraints
- Create indexes on content collections for search

### Running Migrations:
```bash
npm run migrate
```

Migrations are idempotent - safe to run multiple times.

## Data Seeding

The seed script creates:
- **100 users** with varied preferences
- **500 movies** across all genres
- **200 TV shows** with episodes
- **50 user lists** with pre-populated items

### Seed Data:
```bash
npm run seed
```

### Clear All Data:
```bash
npm run clear
```

## Application Structure

```
ott/
├── src/
│   ├── domain/           # Business logic
│   ├── application/      # Use cases
│   ├── infrastructure/   # Database, cache, messaging
│   └── interfaces/       # HTTP API
├── scripts/
│   ├── migrate.ts        # Database migrations
│   ├── seed-data.ts      # Seed script
│   └── clear-data.ts     # Clear data script
└── test/                 # Tests
```

## API Endpoints

### Base URL
```
http://localhost:3000/api
```

### Endpoints
- `POST /my-list/items` - Add item to list
- `DELETE /my-list/items/:contentId` - Remove item from list
- `GET /my-list/items?page=1&limit=20` - Get paginated list
- `GET /health` - Health check

See `API.md` for detailed documentation.

## Troubleshooting

### MongoDB Connection Issues
- Check `MONGODB_URI` in `.env`
- Ensure MongoDB is running
- For Atlas: Check IP whitelist and password encoding
- See `MONGODB_TROUBLESHOOTING.md` for details

### Redis Connection Issues
- Check `REDIS_URL` in `.env`
- Ensure Redis is running
- Format: `redis://localhost:6379` or `redis://password@host:port`

### Port Already in Use
```bash
# Find process using port 3000
lsof -i :3000

# Kill the process
kill -9 <PID>
```

### Docker Issues
```bash
# Stop all containers
docker-compose down

# Remove volumes (clears data)
docker-compose down -v

# Rebuild containers
docker-compose up --build
```

## Production Deployment

### Build for Production
```bash
npm run build
```

### Environment Variables for Production
```bash
NODE_ENV=production
PORT=3000
MONGODB_URI=mongodb+srv://...
REDIS_URL=redis://...
LOG_LEVEL=warn
```

### Run Production Server
```bash
npm start
```

## Next Steps

1. Import Postman collection (see `postman/ott-my-list.postman_collection.json`)
2. Test all endpoints
3. Review API documentation in `API.md`
4. Check architecture in `ARCHITECTURE.md`


