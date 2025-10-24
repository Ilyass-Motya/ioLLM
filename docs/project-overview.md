# ioLLM Project Overview

**Project Name:** ioLLM
**Type:** Next-Generation LLM Application Platform
**Architecture:** Monorepo with Multi-Platform Support
**Repository Type:** Monorepo with 9 distinct parts
**Primary Language:** TypeScript
**Start Date:** 2025-01-27

## Executive Summary

ioLLM is a comprehensive next-generation LLM application platform that provides a unified interface for all AI models with advanced features including local model support, RAG (Retrieval-Augmented Generation), MCP (Model Context Protocol) toolkits, and multi-platform deployment. The platform addresses critical pain points in the current AI tooling ecosystem by providing a single, secure, and powerful interface for all AI interactions.

## Project Structure

This is a **monorepo** project with multiple distinct applications and shared packages:

### Applications (5 parts)
- **Desktop App** - Electron-based desktop application
- **Web App** - React/Vite web application
- **Mobile App** - React Native/Expo mobile application
- **Browser Extension** - Webpack-based browser extension
- **Embed Widget** - Vite-based embeddable widget

### Shared Infrastructure (4 parts)
- **Packages** - Shared TypeScript libraries and SDKs
- **Features** - Modular feature implementations
- **Services** - Backend services and infrastructure
- **Infrastructure** - API, IPC, logging, monitoring, tracing

## Technology Stack Summary

| Category | Technology | Version | Purpose |
|----------|------------|---------|---------|
| **Frontend** | React | 18.2.0 | UI Framework |
| **Frontend** | TypeScript | 5.0.0 | Type Safety |
| **Frontend** | Vite | 5.0.0 | Build Tool (Web/Embed) |
| **Desktop** | Electron | 27.0.0 | Desktop App Framework |
| **Mobile** | React Native | 0.73.0 | Mobile App Framework |
| **Mobile** | Expo | 50.0.0 | Mobile Development Platform |
| **Extension** | Webpack | 5.0.0 | Browser Extension Build |
| **Backend** | Node.js | >=18.0.0 | Runtime Environment |
| **Backend** | Python | 3.x | ML Runtime |
| **Build** | Turbo | 1.10.0 | Monorepo Build System |
| **Package Manager** | pnpm | 8.0.0 | Package Management |
| **Testing** | Jest/Pytest | Latest | Testing Framework |
| **Linting** | ESLint | 8.0.0 | Code Quality |
| **Formatting** | Prettier | 3.0.0 | Code Formatting |

## Architecture Type

**Multi-Platform Monorepo Architecture** with:
- **Shared Packages:** Common libraries and SDKs
- **Feature-Based Organization:** Modular feature implementations
- **Service-Oriented Backend:** Microservices architecture
- **Cross-Platform UI:** Shared UI components across platforms
- **Plugin System:** Extensible architecture with MCP support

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

## Development Workflow

### Prerequisites
- Node.js >=18.0.0
- pnpm >=8.0.0
- Python 3.x (for ML runtime)
- Git

### Quick Start
```bash
# Install dependencies
pnpm install

# Setup Python runtime
pnpm run python:setup

# Start all services
pnpm run dev

# Or start specific platforms
pnpm run dev:web
pnpm run dev:desktop
pnpm run dev:mobile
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

## Repository Structure

```
ioLLM/
├── apps/                    # Platform applications
│   ├── desktop/            # Electron desktop app
│   ├── web/               # React web app
│   └── mobile/            # React Native mobile app
├── packages/              # Shared libraries
│   ├── core/              # Core business logic
│   ├── ui/                # Shared UI components
│   ├── types/             # TypeScript type definitions
│   ├── utils/             # Utility functions
│   └── sdk/               # SDK packages (TS/Python)
├── features/              # Feature modules
│   ├── chat/              # Chat functionality
│   ├── knowledge/         # RAG and document processing
│   ├── mcp/               # MCP toolkit integration
│   ├── plugins/           # Plugin system
│   └── theming/           # Theme system
├── services/              # Backend services
│   ├── llm/               # LLM service integration
│   ├── database/          # Database layer
│   ├── embeddings/        # Vector embeddings
│   └── python-runtime/    # Python ML runtime
├── infrastructure/        # Infrastructure layer
│   ├── api/               # REST API
│   ├── websocket/         # WebSocket connections
│   ├── ipc/               # Inter-process communication
│   └── tracing/           # OpenTelemetry tracing
├── browser-extension/     # Browser extension
├── embed/                 # Embeddable widget
└── docs/                  # Documentation
```

## Next Steps

1. **Review Architecture** - Examine detailed architecture documentation
2. **Explore Features** - Understand feature implementations
3. **Development Setup** - Follow development guide for local setup
4. **API Reference** - Review API contracts and endpoints
5. **Contributing** - Follow contribution guidelines for development

## Links to Detailed Documentation

- [Architecture Documentation](./architecture.md) - Detailed technical architecture
- [Source Tree Analysis](./source-tree-analysis.md) - Complete directory structure
- [API Contracts](./api-contracts.md) - API endpoints and schemas
- [Development Guide](./development-guide.md) - Local development setup
- [Component Inventory](./component-inventory.md) - UI component library
- [Integration Architecture](./integration-architecture.md) - Cross-platform integration
