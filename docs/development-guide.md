# Development Guide - ioLLM

**Project:** ioLLM Next-Generation LLM Platform
**Type:** Monorepo Development Setup
**Last Updated:** 2025-01-27

## Prerequisites

### Required Software
- **Node.js** >=18.0.0
- **pnpm** >=8.0.0 (package manager)
- **Python** 3.x (for ML runtime)
- **Git** (version control)
- **Docker** (optional, for containerized development)

### Platform-Specific Requirements

#### Desktop Development
- **Electron** (automatically installed)
- **Platform SDKs:**
  - Windows: Visual Studio Build Tools
  - macOS: Xcode Command Line Tools
  - Linux: build-essential, libnss3-dev

#### Mobile Development
- **Expo CLI** (for React Native)
- **Platform SDKs:**
  - Android: Android Studio, Android SDK
  - iOS: Xcode (macOS only)

#### Browser Extension Development
- **Chrome/Edge** (for testing)
- **Webpack** (build tool)

## Environment Setup

### 1. Clone Repository
```bash
git clone <repository-url>
cd ioLLM
```

### 2. Install Dependencies
```bash
# Install all dependencies using pnpm
pnpm install

# Verify installation
pnpm run check-env
```

### 3. Python Runtime Setup
```bash
# Setup Python virtual environment
pnpm run python:setup

# Verify Python setup
pnpm run python:test
```

### 4. Database Initialization
```bash
# Initialize database
pnpm run init-db

# Seed with sample data (optional)
pnpm run seed-db
```

### 5. Generate Keys
```bash
# Generate encryption keys
pnpm run generate-keys
```

## Development Commands

### Start Development Servers

#### All Platforms
```bash
# Start all services
pnpm run dev

# Start all services with log watching
pnpm run start:all
pnpm run watch:logs
```

#### Individual Platforms
```bash
# Web application
pnpm run dev:web

# Desktop application
pnpm run dev:desktop

# Mobile application
pnpm run dev:mobile

# Browser extension
pnpm run dev:extension

# Embed widget
pnpm run dev:embed
```

### Build Commands

#### All Platforms
```bash
# Build all packages
pnpm run build

# Clean all builds
pnpm run clean
```

#### Individual Platforms
```bash
# Web build
pnpm run build:web

# Desktop build
pnpm run build:desktop

# Mobile build
pnpm run build:mobile

# Extension build
pnpm run build:extension

# Embed build
pnpm run build:embed
```

### Testing Commands

#### All Tests
```bash
# Run all tests
pnpm run test

# Run specific test suites
pnpm run test:unit
pnpm run test:integration
pnpm run test:e2e
```

#### Platform-Specific Tests
```bash
# Python tests
pnpm run test:python

# Plugin tests
pnpm run test:plugins

# SDK tests
pnpm run test:sdk

# Sync tests
pnpm run sync:test
```

### Code Quality Commands

#### Linting and Formatting
```bash
# Run linting
pnpm run lint

# Fix linting issues
pnpm run lint:fix

# Check formatting
pnpm run format:check

# Format code
pnpm run format
```

#### Type Checking
```bash
# Type check all packages
pnpm run type-check
```

## Development Workflow

### 1. Feature Development

#### Create New Feature
```bash
# Navigate to features directory
cd features/

# Create new feature directory
mkdir my-feature
cd my-feature

# Create feature structure
mkdir -p {components,hooks,services,store,types,utils}
```

#### Feature Structure
```
features/my-feature/
├── components/          # React components
├── hooks/              # React hooks
├── services/           # Business logic
├── store/              # State management
├── types/              # TypeScript types
├── utils/              # Utility functions
└── index.ts            # Feature exports
```

### 2. Package Development

#### Create New Package
```bash
# Navigate to packages directory
cd packages/

# Create new package
mkdir my-package
cd my-package

# Initialize package
npm init -y

# Add to workspace
# Update pnpm-workspace.yaml
```

#### Package Structure
```
packages/my-package/
├── src/                # Source code
├── dist/               # Built code
├── tests/              # Tests
├── package.json        # Package config
├── tsconfig.json       # TypeScript config
└── README.md           # Package documentation
```

### 3. Service Development

#### Create New Service
```bash
# Navigate to services directory
cd services/

# Create new service
mkdir my-service
cd my-service

# Create service structure
mkdir -p {src,tests,config}
```

#### Service Structure
```
services/my-service/
├── src/                # Service source
├── tests/              # Service tests
├── config/             # Service configuration
├── package.json        # Service dependencies
└── README.md           # Service documentation
```

## Platform-Specific Development

### Desktop Application (Electron)

#### Development
```bash
# Start desktop app in development
pnpm run dev:desktop

# Build for specific platform
pnpm run build:desktop
```

#### Platform Builds
```bash
# Windows build
pnpm run build:desktop -- --win

# macOS build
pnpm run build:desktop -- --mac

# Linux build
pnpm run build:desktop -- --linux
```

### Mobile Application (React Native/Expo)

#### Development
```bash
# Start mobile app
pnpm run dev:mobile

# Start with specific platform
expo start --android
expo start --ios
```

#### Platform Builds
```bash
# Android build
pnpm run build:mobile -- --android

# iOS build
pnpm run build:mobile -- --ios
```

### Browser Extension

#### Development
```bash
# Start extension development
pnpm run dev:extension

# Build extension
pnpm run build:extension
```

#### Testing Extension
1. Build the extension: `pnpm run build:extension`
2. Open Chrome/Edge
3. Go to `chrome://extensions/`
4. Enable "Developer mode"
5. Click "Load unpacked"
6. Select `browser-extension/dist/` directory

### Web Application

#### Development
```bash
# Start web app
pnpm run dev:web

# Preview production build
pnpm run build:web
pnpm run preview
```

## Docker Development

### Development Environment
```bash
# Start development containers
pnpm run docker:dev

# Start production containers
pnpm run docker:prod
```

### Build Docker Images
```bash
# Build all images
pnpm run docker:build
```

## Common Development Tasks

### 1. Adding Dependencies

#### Root Dependencies
```bash
# Add to root package.json
pnpm add <package-name>

# Add dev dependency
pnpm add -D <package-name>
```

#### Package Dependencies
```bash
# Add to specific package
pnpm add <package-name> --filter @iollm/my-package

# Add dev dependency to package
pnpm add -D <package-name> --filter @iollm/my-package
```

### 2. Running Scripts

#### Package Scripts
```bash
# Run script in specific package
pnpm run <script-name> --filter @iollm/my-package

# Run script in all packages
pnpm run <script-name>
```

### 3. Database Operations

#### Reset Database
```bash
# Reset database to clean state
pnpm run reset:db

# Initialize fresh database
pnpm run init-db
```

#### Database Migrations
```bash
# Run migrations
pnpm run migrations

# Create new migration
# (See scripts/migrations/ for migration tools)
```

### 4. Plugin Development

#### Plugin CLI
```bash
# Initialize new plugin
pnpm run plugin:init

# Validate plugin
pnpm run plugin:validate

# Publish plugin
pnpm run plugin:publish
```

### 5. Tracing and Debugging

#### Trace Analysis
```bash
# Analyze traces
pnpm run trace:analyze
```

#### Log Watching
```bash
# Watch logs in real-time
pnpm run watch:logs
```

## Troubleshooting

### Common Issues

#### 1. Dependency Issues
```bash
# Clear pnpm cache
pnpm store prune

# Reinstall dependencies
rm -rf node_modules
pnpm install
```

#### 2. Python Runtime Issues
```bash
# Recreate Python environment
rm -rf services/python-runtime/venv
pnpm run python:setup
```

#### 3. Build Issues
```bash
# Clean all builds
pnpm run clean

# Rebuild everything
pnpm run build
```

#### 4. Database Issues
```bash
# Reset database
pnpm run reset:db

# Reinitialize database
pnpm run init-db
```

### Environment Variables

#### Required Environment Variables
```bash
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/iollm

# Redis (for queues)
REDIS_URL=redis://localhost:6379

# Python Runtime
PYTHON_RUNTIME_PATH=./services/python-runtime

# Encryption
ENCRYPTION_KEY=<generated-key>

# API Keys (optional)
OPENAI_API_KEY=<your-key>
ANTHROPIC_API_KEY=<your-key>
```

#### Development Environment
```bash
# Copy environment template
cp .env.example .env

# Edit environment variables
nano .env
```

## Performance Optimization

### Development Performance
```bash
# Use turbo for faster builds
pnpm run build --turbo

# Parallel development
pnpm run dev --parallel
```

### Production Optimization
```bash
# Production build with optimizations
pnpm run build --production

# Analyze bundle size
pnpm run build:analyze
```

## Contributing

### Code Style
- **TypeScript** for all new code
- **ESLint** for linting
- **Prettier** for formatting
- **Conventional Commits** for commit messages

### Testing
- **Unit tests** for business logic
- **Integration tests** for API endpoints
- **E2E tests** for user workflows
- **Python tests** for ML components

### Documentation
- **README.md** for each package
- **TypeScript types** for APIs
- **JSDoc comments** for functions
- **Architecture docs** for complex systems

## Next Steps

1. **Review Architecture** - Understand the system design
2. **Explore Features** - Learn about existing features
3. **Read API Docs** - Understand the API structure
4. **Check Examples** - Look at example implementations
5. **Join Community** - Connect with other developers
