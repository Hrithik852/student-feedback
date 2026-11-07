# Frontend Application

React + Vite frontend for College Mini Project.

## Quick Start

### Development

```bash
npm run dev
```

Runs on http://localhost:5173

### Build

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Project Structure

```
src/
├── components/          # React components
│   ├── common/         # Reusable UI components
│   ├── features/       # Feature-specific components
│   └── layouts/        # Layout components
├── pages/              # Page components
├── hooks/              # Custom hooks
├── context/            # Context API
├── services/           # API services
├── utils/              # Utility functions
├── types/              # TypeScript types
├── styles/             # Global styles
├── assets/             # Images, fonts
└── App.jsx             # Root component
```

## Environment Variables

Create `.env.local`:

```
VITE_API_URL=http://localhost:5000/api
VITE_ENVIRONMENT=development
```

See `.env.example` for all options.

## Testing

```bash
npm test
npm test -- --watch
npm test -- --coverage
```

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm test` - Run tests

## Tech Stack

- React 18
- Vite
- React Router
- Context API

## Contributing

See [../../docs/CONTRIBUTING.md](../../docs/CONTRIBUTING.md)
