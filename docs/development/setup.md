# Development Environment Setup

This guide will help you set up the ioLLM development environment.

## Prerequisites

- **Node.js**: 18.0.0 or higher
- **pnpm**: 8.0.0 or higher (recommended package manager)
- **Git**: Latest version

## Quick Setup

1. **Clone the repository**:
   ```bash
   git clone https://github.com/your-org/iollm.git
   cd iollm
   ```

2. **Run the automated setup**:
   ```bash
   node scripts/setup-dev.js
   ```

   This script will:
   - Check Node.js and pnpm versions
   - Install all dependencies
   - Run type checking
   - Build all packages
   - Verify the setup

## Manual Setup

If you prefer to set up manually:

1. **Install dependencies**:
   ```bash
   pnpm install
   ```

2. **Type check**:
   ```bash
   pnpm type-check
   ```

3. **Build packages**:
   ```bash
   pnpm build
   ```

## Development Commands

### Core Commands
- `pnpm dev` - Start all development servers
- `pnpm build` - Build all packages
- `pnpm test` - Run all tests
- `pnpm lint` - Run linter
- `pnpm type-check` - Run TypeScript type checking

### Platform-Specific Development
- `pnpm dev:desktop` - Start desktop app (Electron)
- `pnpm dev:web` - Start web app (Vite)
- `pnpm dev:mobile` - Start mobile app (React Native/Expo)
- `pnpm dev:embed` - Start embed widget
- `pnpm dev:extension` - Start browser extension

### Testing Commands
- `pnpm test:unit` - Run unit tests
- `pnpm test:integration` - Run integration tests
- `pnpm test:e2e` - Run end-to-end tests

### Build Commands
- `pnpm build:desktop` - Build desktop app
- `pnpm build:web` - Build web app
- `pnpm build:mobile` - Build mobile app
- `pnpm build:embed` - Build embed widget
- `pnpm build:extension` - Build browser extension

## Project Structure

```
iollm/
├── apps/                    # Applications
│   ├── desktop/            # Electron desktop app
│   ├── web/                # Web application
│   └── mobile/             # React Native mobile app
├── packages/               # Shared packages
│   ├── core/               # Core utilities
│   ├── types/              # TypeScript types
│   ├── ui/                 # UI components
│   ├── utils/              # Utility functions
│   └── sdk/                # SDK packages
├── features/               # Feature modules
├── services/               # Backend services
├── infrastructure/         # Infrastructure code
├── browser-extension/      # Browser extension
├── embed/                  # Embed widget
└── tests/                  # Test files
```

## Workspace Configuration

The project uses pnpm workspaces for monorepo management:

- **Root workspace**: Contains shared dependencies and build tools
- **Package workspaces**: Each package has its own dependencies
- **App workspaces**: Each application has platform-specific dependencies

## TypeScript Configuration

- **Root tsconfig.json**: Project references and shared configuration
- **Package tsconfig.json**: Individual package configurations
- **Composite projects**: Enables incremental builds and better IDE support

## Troubleshooting

### Common Issues

1. **Node.js version mismatch**:
   ```bash
   nvm use 18  # or your preferred Node.js version manager
   ```

2. **pnpm not found**:
   ```bash
   npm install -g pnpm
   ```

3. **TypeScript errors**:
   ```bash
   pnpm type-check
   ```

4. **Build failures**:
   ```bash
   pnpm clean
   pnpm install
   pnpm build
   ```

### Performance Issues

- **Slow installs**: Use `pnpm install --frozen-lockfile`
- **Slow builds**: Use `pnpm build --filter=package-name` for specific packages
- **Memory issues**: Increase Node.js memory limit: `NODE_OPTIONS="--max-old-space-size=4096"`

## IDE Setup

### VS Code

Recommended extensions:
- TypeScript and JavaScript Language Features
- ESLint
- Prettier
- Auto Rename Tag
- Bracket Pair Colorizer

### Settings

Create `.vscode/settings.json`:
```json
{
  "typescript.preferences.includePackageJsonAutoImports": "auto",
  "typescript.suggest.autoImports": true,
  "editor.formatOnSave": true,
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  }
}
```

## Contributing

1. **Create a feature branch**:
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make your changes**:
   - Follow the coding standards
   - Add tests for new functionality
   - Update documentation as needed

3. **Test your changes**:
   ```bash
   pnpm test
   pnpm lint
   pnpm type-check
   ```

4. **Submit a pull request**:
   - Ensure all checks pass
   - Include a clear description
   - Reference any related issues

## Getting Help

- **Documentation**: Check the `docs/` directory
- **Issues**: Create a GitHub issue
- **Discussions**: Use GitHub Discussions for questions
- **Discord**: Join our Discord server for real-time help
