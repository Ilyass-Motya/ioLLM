# ioLLM Documentation Index

**Project:** ioLLM Next-Generation LLM Platform
**Type:** Monorepo with Multi-Platform Support
**Last Updated:** 2025-01-27

## Project Overview

- **Type:** Monorepo with 9 distinct parts
- **Primary Language:** TypeScript
- **Architecture:** Multi-Platform LLM Application Platform
- **Repository Structure:** Feature-based organization with shared packages

## Quick Reference

### Platform Applications
- **Desktop App** - Electron-based desktop application
- **Web App** - React/Vite web application
- **Mobile App** - React Native/Expo mobile application
- **Browser Extension** - Webpack-based browser extension
- **Embed Widget** - Vite-based embeddable widget

### Shared Infrastructure
- **Packages** - Shared TypeScript libraries and SDKs
- **Features** - Modular feature implementations
- **Services** - Backend services and infrastructure
- **Infrastructure** - API, IPC, logging, monitoring, tracing

## Generated Documentation

- [Project Overview](./project-overview.md) - Executive summary and project details
- [Source Tree Analysis](./source-tree-analysis.md) - Complete directory structure with annotations
- [Development Guide](./development-guide.md) - Local development setup and workflow
- [Architecture - Desktop](./architecture-desktop.md) _(To be generated)_
- [Architecture - Web](./architecture-web.md) _(To be generated)_
- [Architecture - Mobile](./architecture-mobile.md) _(To be generated)_
- [Architecture - Extension](./architecture-extension.md) _(To be generated)_
- [Architecture - Embed](./architecture-embed.md) _(To be generated)_
- [Architecture - Packages](./architecture-packages.md) _(To be generated)_
- [Architecture - Features](./architecture-features.md) _(To be generated)_
- [Architecture - Services](./architecture-services.md) _(To be generated)_
- [Architecture - Infrastructure](./architecture-infrastructure.md) _(To be generated)_
- [Component Inventory - Desktop](./component-inventory-desktop.md) _(To be generated)_
- [Component Inventory - Web](./component-inventory-web.md) _(To be generated)_
- [Component Inventory - Mobile](./component-inventory-mobile.md) _(To be generated)_
- [Component Inventory - Extension](./component-inventory-extension.md) _(To be generated)_
- [Component Inventory - Embed](./component-inventory-embed.md) _(To be generated)_
- [API Contracts - Services](./api-contracts-services.md) _(To be generated)_
- [API Contracts - Infrastructure](./api-contracts-infrastructure.md) _(To be generated)_
- [Data Models - Services](./data-models-services.md) _(To be generated)_
- [Integration Architecture](./integration-architecture.md) _(To be generated)_

## Existing Documentation

- [PRD-ioLLM.md](./PRD-ioLLM.md) - Product Requirements Document v2.0
- [Architecture Decision Records](./architecture/decision-records/README.md) - ADR documentation
- [API Documentation](./api/) - REST, IPC, and WebSocket APIs
- [Deployment Guides](./deployment/) - Platform-specific deployment
- [Development Guides](./development/) - Development setup and workflows
- [Feature Documentation](./features/) - Feature-specific documentation
- [SDK Documentation](./sdk/) - TypeScript and Python SDKs

## Getting Started

### For Developers
1. **Read the Development Guide** - [development-guide.md](./development-guide.md)
2. **Understand the Architecture** - Review architecture documentation
3. **Explore the Source Tree** - [source-tree-analysis.md](./source-tree-analysis.md)
4. **Set up Local Environment** - Follow development guide
5. **Review API Documentation** - Understand the API structure

### For Contributors
1. **Review Contributing Guidelines** - [development/contributing.md](./development/contributing.md)
2. **Understand Code Style** - Follow TypeScript and ESLint rules
3. **Read Testing Guide** - [development/testing.md](./development/testing.md)
4. **Check Architecture Decisions** - [architecture/decision-records/](./architecture/decision-records/)
5. **Join the Community** - Connect with other contributors

### For Users
1. **Read the PRD** - [PRD-ioLLM.md](./PRD-ioLLM.md) for feature overview
2. **Check Deployment Guides** - [deployment/](./deployment/) for installation
3. **Explore Features** - [features/](./features/) for feature documentation
4. **Use SDKs** - [sdk/](./sdk/) for integration development

## Project Structure Summary

### Applications (5 parts)
- **Desktop** (`apps/desktop/`) - Electron desktop app
- **Web** (`apps/web/`) - React web app
- **Mobile** (`apps/mobile/`) - React Native mobile app
- **Extension** (`browser-extension/`) - Browser extension
- **Embed** (`embed/`) - Embeddable widget

### Shared Infrastructure (4 parts)
- **Packages** (`packages/`) - Shared libraries and SDKs
- **Features** (`features/`) - Modular feature implementations
- **Services** (`services/`) - Backend services
- **Infrastructure** (`infrastructure/`) - API and infrastructure layer

## Technology Stack

| Category | Technology | Purpose |
|----------|------------|---------|
| **Frontend** | React 18.2.0 | UI Framework |
| **Frontend** | TypeScript 5.0.0 | Type Safety |
| **Desktop** | Electron 27.0.0 | Desktop App |
| **Mobile** | React Native 0.73.0 | Mobile App |
| **Mobile** | Expo 50.0.0 | Mobile Platform |
| **Build** | Vite 5.0.0 | Web Build Tool |
| **Build** | Webpack 5.0.0 | Extension Build |
| **Build** | Turbo 1.10.0 | Monorepo Build |
| **Backend** | Node.js >=18.0.0 | Runtime |
| **Backend** | Python 3.x | ML Runtime |
| **Package Manager** | pnpm 8.0.0 | Dependency Management |

## Development Commands

### Quick Start
```bash
# Install dependencies
pnpm install

# Setup Python runtime
pnpm run python:setup

# Start all services
pnpm run dev
```

### Platform-Specific Development
```bash
# Web development
pnpm run dev:web

# Desktop development
pnpm run dev:desktop

# Mobile development
pnpm run dev:mobile

# Extension development
pnpm run dev:extension

# Embed development
pnpm run dev:embed
```

### Build Commands
```bash
# Build all platforms
pnpm run build

# Build specific platform
pnpm run build:web
pnpm run build:desktop
pnpm run build:mobile
```

## Key Features

### Core Capabilities
- **Unified AI Interface** - Single interface for all AI models
- **Local Model Support** - One-click Ollama integration
- **Advanced RAG** - Optimized vector search and hybrid retrieval
- **MCP Toolkits** - Native and custom tool integrations
- **Multi-Platform** - Desktop, Web, Mobile, Extension, Embed
- **Security-First** - Local processing with encryption
- **Developer SDKs** - TypeScript and Python SDKs

### Advanced Features
- **Split Chat** - Compare model responses side-by-side
- **Workspace Isolation** - Project-based conversation organization
- **Voice Input** - Speech recognition and processing
- **File Processing** - Document upload and OCR
- **Real-time Sync** - Cross-device synchronization
- **Plugin Marketplace** - Extensible plugin system
- **Advanced Theming** - Custom theme system
- **Telemetry & Tracing** - Comprehensive monitoring

## Integration Points

### Cross-Platform Integration
- **Shared UI Components** → All platforms use `packages/ui/`
- **Common Business Logic** → All platforms use `packages/core/`
- **Unified State Management** → Features share state patterns
- **API Communication** → All platforms connect to `infrastructure/api/`

### Service Integration
- **LLM Service** → All features connect to `services/llm/`
- **Database Service** → All features persist via `services/database/`
- **Sync Service** → Cross-device synchronization via `services/sync/`
- **Python Runtime** → ML processing via `services/python-runtime/`

## Next Steps

1. **Review Project Overview** - [project-overview.md](./project-overview.md)
2. **Set up Development Environment** - [development-guide.md](./development-guide.md)
3. **Explore Source Structure** - [source-tree-analysis.md](./source-tree-analysis.md)
4. **Understand Architecture** - Review architecture documentation
5. **Start Contributing** - Follow contributing guidelines

---

**Note:** This documentation is generated by the BMAD document-project workflow. For the most up-to-date information, refer to the individual documentation files and the source code.
