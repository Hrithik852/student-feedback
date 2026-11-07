# Backend API

Node.js + Express backend for College Mini Project.

## Quick Start

### Development

```bash
npm run dev
```

Runs on http://localhost:5000

### Build

```bash
npm run build
```

### Start Production

```bash
npm start
```

## Project Structure

```
src/
├── routes/             # Route definitions
├── controllers/        # Request handlers
├── services/           # Business logic
├── models/             # Database schemas
├── middleware/         # Express middleware
├── config/             # Configuration
├── utils/              # Utility functions
├── validators/         # Input validation
├── constants/          # Constants
├── errors/             # Error handling
└── index.js            # Entry point
```

## Environment Variables

Create `.env.local`:

```
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/college_miniproject
JWT_SECRET=your_secret_key
CORS_ORIGIN=http://localhost:5173
```

See `.env.example` for all options.

## API Endpoints

See [../../docs/API.md](../../docs/API.md) for complete API documentation.

### Example Endpoints

```
GET    /api/users
POST   /api/users
GET    /api/users/:id
PUT    /api/users/:id
DELETE /api/users/:id
```

## Testing

```bash
npm test
npm test -- --watch
npm test -- --coverage
```

## Scripts

- `npm run dev` - Start development server with auto-reload
- `npm test` - Run tests
- `npm run lint` - Run ESLint
- `npm run build` - Build application
- `npm start` - Start production server

## Tech Stack

- Node.js
- Express.js
- MongoDB
- Mongoose (if used)

## Database

### Local MongoDB

```bash
mongod
```

### MongoDB Atlas

Update `MONGODB_URI` in `.env.local` with your connection string.

## Authentication

JWT-based authentication. Include token in Authorization header:

```
Authorization: Bearer <token>
```

## Middleware

- Authentication
- CORS
- Error handling
- Request logging
- Input validation

## Contributing

See [../../docs/CONTRIBUTING.md](../../docs/CONTRIBUTING.md)
