# Contributing to ioLLM

Thank you for your interest in contributing to ioLLM! This guide will help you get started with contributing to the project.

## Getting Started

### Prerequisites

- **Node.js** >=18.0.0
- **pnpm** >=8.0.0 (package manager)
- **Git** (version control)
- **Python** 3.x (for ML runtime)
- **Docker** (optional, for containerized development)

### Development Setup

1. **Fork and clone the repository**:
   ```bash
   git clone https://github.com/your-username/iollm.git
   cd iollm
   ```

2. **Install dependencies**:
   ```bash
   pnpm install
   ```

3. **Run the development setup**:
   ```bash
   pnpm run setup
   ```

4. **Verify the setup**:
   ```bash
   pnpm run check-env
   pnpm run type-check
   pnpm run test
   ```

## Development Workflow

### 1. Create a Feature Branch

```bash
# Create and switch to a new branch
git checkout -b feature/your-feature-name

# Or for bug fixes
git checkout -b fix/your-bug-description
```

### 2. Make Your Changes

- Follow the existing code style and patterns
- Write tests for new functionality
- Update documentation as needed
- Ensure all tests pass

### 3. Test Your Changes

```bash
# Run all tests
pnpm run test

# Run specific test suites
pnpm run test:unit
pnpm run test:integration
pnpm run test:e2e

# Run linting
pnpm run lint

# Run type checking
pnpm run type-check
```

### 4. Commit Your Changes

Use conventional commit messages:

```bash
# Feature
git commit -m "feat: add new feature"

# Bug fix
git commit -m "fix: resolve issue with X"

# Documentation
git commit -m "docs: update README"

# Refactoring
git commit -m "refactor: improve code structure"
```

### 5. Push and Create Pull Request

```bash
# Push your branch
git push origin feature/your-feature-name

# Create a pull request on GitHub
```

## Code Style Guidelines

### TypeScript

- Use TypeScript for all new code
- Define proper types and interfaces
- Use strict type checking
- Avoid `any` type when possible

### React Components

- Use functional components with hooks
- Define proper prop types
- Use meaningful component names
- Keep components focused and small

### File Organization

- Group related files together
- Use consistent naming conventions
- Keep files focused on single responsibility
- Use index files for clean exports

### Naming Conventions

- **Files**: kebab-case (`my-component.tsx`)
- **Components**: PascalCase (`MyComponent`)
- **Functions**: camelCase (`myFunction`)
- **Variables**: camelCase (`myVariable`)
- **Constants**: UPPER_SNAKE_CASE (`MY_CONSTANT`)

## Testing Guidelines

### Unit Tests

- Test individual functions and components
- Use descriptive test names
- Test edge cases and error conditions
- Mock external dependencies

### Integration Tests

- Test API endpoints
- Test database operations
- Test service interactions
- Use realistic test data

### End-to-End Tests

- Test complete user workflows
- Test cross-platform functionality
- Test error handling and recovery
- Use page object pattern

## Documentation Guidelines

### Code Documentation

- Use JSDoc for functions and classes
- Document complex algorithms
- Explain business logic
- Include usage examples

### API Documentation

- Document all public APIs
- Include request/response examples
- Document error conditions
- Keep documentation up to date

### README Files

- Include setup instructions
- Document key features
- Provide usage examples
- Keep information current

## Pull Request Guidelines

### Before Submitting

- [ ] All tests pass
- [ ] Code is properly formatted
- [ ] TypeScript types are correct
- [ ] Documentation is updated
- [ ] No console.log statements
- [ ] No commented-out code

### Pull Request Template

```markdown
## Description

Brief description of changes made.

## Type of Change

- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing

- [ ] Unit tests added/updated
- [ ] Integration tests added/updated
- [ ] E2E tests added/updated
- [ ] Manual testing completed

## Checklist

- [ ] Code follows project style guidelines
- [ ] Self-review completed
- [ ] Documentation updated
- [ ] No breaking changes (or documented)
```

## Review Process

### Code Review Checklist

- [ ] Code is readable and maintainable
- [ ] Tests are comprehensive
- [ ] Documentation is clear
- [ ] Performance implications considered
- [ ] Security implications considered
- [ ] Breaking changes documented

### Review Guidelines

- Be constructive and helpful
- Focus on the code, not the person
- Suggest improvements
- Ask questions if unclear
- Approve when ready

## Release Process

### Versioning

- Follow semantic versioning (semver)
- Update version numbers in package.json
- Update CHANGELOG.md
- Tag releases appropriately

### Release Checklist

- [ ] All tests pass
- [ ] Documentation updated
- [ ] Version numbers updated
- [ ] CHANGELOG.md updated
- [ ] Release notes prepared
- [ ] Breaking changes documented

## Community Guidelines

### Communication

- Be respectful and inclusive
- Use clear and concise language
- Ask questions when unsure
- Help others when possible

### Getting Help

- Check existing documentation
- Search existing issues
- Ask in discussions
- Create issues for bugs

## Development Tools

### Recommended VS Code Extensions

- TypeScript and JavaScript Language Features
- ESLint
- Prettier
- GitLens
- Thunder Client (for API testing)

### Useful Commands

```bash
# Development
pnpm run dev              # Start all services
pnpm run dev:web          # Start web app only
pnpm run dev:desktop      # Start desktop app only

# Building
pnpm run build            # Build all packages
pnpm run build:web        # Build web app only
pnpm run build:desktop    # Build desktop app only

# Testing
pnpm run test             # Run all tests
pnpm run test:unit        # Run unit tests only
pnpm run test:e2e         # Run E2E tests only

# Code Quality
pnpm run lint             # Run linting
pnpm run lint:fix         # Fix linting issues
pnpm run format           # Format code
pnpm run type-check       # Type check

# Database
pnpm run init-db          # Initialize database
pnpm run reset:db        # Reset database
pnpm run migrations      # Run migrations
```

## Troubleshooting

### Common Issues

1. **Dependency issues**: Clear cache and reinstall
2. **Build failures**: Check TypeScript errors
3. **Test failures**: Review test output and fix issues
4. **Database issues**: Reset and reinitialize

### Getting Help

- Check the troubleshooting guide
- Search existing issues
- Ask in discussions
- Create a new issue if needed

## Thank You

Thank you for contributing to ioLLM! Your contributions help make the project better for everyone.
