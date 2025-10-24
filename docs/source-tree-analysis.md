# Source Tree Analysis - ioLLM

**Project:** ioLLM Next-Generation LLM Platform
**Type:** Monorepo with Multi-Platform Support
**Analysis Date:** 2025-01-27

## Complete Directory Structure

```
ioLLM/                                    # Project root
├── apps/                                 # Platform Applications
│   ├── desktop/                         # Electron Desktop App
│   │   ├── electron/                    # Electron main process
│   │   │   ├── main.ts                  # Main process entry point
│   │   │   ├── preload.ts               # Preload script
│   │   │   └── native/                  # Native integrations
│   │   │       └── audio.ts             # Audio processing
│   │   ├── renderer/                    # Electron renderer process
│   │   │   ├── App.tsx                   # Main app component
│   │   │   ├── index.html               # HTML template
│   │   │   └── main.ts                  # Renderer entry point
│   │   ├── package.json                 # Desktop app dependencies
│   │   ├── electron-builder.yml         # Electron build config
│   │   └── tsconfig.json                # TypeScript config
│   │
│   ├── mobile/                          # React Native Mobile App
│   │   ├── android/                     # Android-specific code
│   │   ├── ios/                         # iOS-specific code
│   │   ├── src/                         # Mobile app source
│   │   │   ├── App.tsx                  # Main app component
│   │   │   ├── components/              # Mobile components
│   │   │   └── screens/                 # Screen components
│   │   ├── app.json                     # Expo configuration
│   │   ├── package.json                 # Mobile dependencies
│   │   └── tsconfig.json                # TypeScript config
│   │
│   └── web/                             # React Web Application
│       ├── public/                      # Static assets
│       │   ├── manifest.json            # Web app manifest
│       │   └── robots.txt                # SEO robots file
│       ├── src/                         # Web app source
│       │   ├── App.tsx                  # Main app component
│       │   ├── main.tsx                 # Web entry point
│       │   └── vite-env.d.ts            # Vite type definitions
│       ├── package.json                 # Web app dependencies
│       ├── tsconfig.json                # TypeScript config
│       ├── vercel.json                  # Vercel deployment config
│       └── vite.config.ts                # Vite build configuration
│
├── packages/                            # Shared Libraries
│   ├── config/                         # Configuration packages
│   │   ├── eslint/                      # ESLint configuration
│   │   └── typescript/                 # TypeScript configuration
│   │
│   ├── core/                           # Core Business Logic
│   │   ├── index.ts                     # Core library entry
│   │   ├── package.json                 # Core dependencies
│   │   └── tsconfig.json                # TypeScript config
│   │
│   ├── sdk/                            # Software Development Kits
│   │   ├── typescript/                  # TypeScript SDK
│   │   │   ├── src/                     # SDK source code
│   │   │   ├── package.json             # SDK dependencies
│   │   │   └── tsconfig.json            # TypeScript config
│   │   ├── python/                      # Python SDK
│   │   │   ├── iollm/                   # Python package
│   │   │   ├── tests/                   # Python tests
│   │   │   ├── requirements.txt         # Python dependencies
│   │   │   └── pyproject.toml           # Python project config
│   │   └── docs/                        # SDK documentation
│   │
│   ├── types/                          # TypeScript Type Definitions
│   │   ├── index.ts                     # Main type exports
│   │   ├── package.json                 # Types dependencies
│   │   └── tsconfig.json                # TypeScript config
│   │
│   ├── ui/                             # Shared UI Components
│   │   ├── components/                 # React components
│   │   ├── hooks/                       # React hooks
│   │   ├── styles/                      # Shared styles
│   │   ├── package.json                 # UI dependencies
│   │   └── tsconfig.json                # TypeScript config
│   │
│   └── utils/                          # Utility Functions
│       ├── index.ts                     # Utility exports
│       ├── package.json                 # Utils dependencies
│       └── tsconfig.json                # TypeScript config
│
├── features/                           # Feature Modules
│   ├── analytics/                      # Analytics Feature
│   │   ├── components/                 # Analytics components
│   │   ├── hooks/                       # Analytics hooks
│   │   ├── services/                    # Analytics services
│   │   ├── store/                       # Analytics state
│   │   ├── types/                       # Analytics types
│   │   └── utils/                       # Analytics utilities
│   │
│   ├── auth/                           # Authentication Feature
│   │   ├── components/                   # Auth components
│   │   ├── hooks/                       # Auth hooks
│   │   ├── services/                    # Auth services
│   │   ├── store/                       # Auth state
│   │   ├── types/                       # Auth types
│   │   └── utils/                       # Auth utilities
│   │
│   ├── chat/                           # Chat Feature
│   │   ├── components/                 # Chat components
│   │   │   ├── MessageInput.tsx         # Message input
│   │   │   ├── MessageList.tsx         # Message list
│   │   │   ├── CodeBlock.tsx           # Code highlighting
│   │   │   ├── FileUpload.tsx          # File upload
│   │   │   ├── VoiceInput.tsx          # Voice input
│   │   │   ├── MessageActions.tsx      # Message actions
│   │   │   └── BranchSelector.tsx       # Conversation branching
│   │   ├── hooks/                       # Chat hooks
│   │   ├── services/                    # Chat services
│   │   ├── store/                       # Chat state management
│   │   ├── types/                       # Chat types
│   │   └── utils/                       # Chat utilities
│   │
│   ├── knowledge/                      # Knowledge Management
│   │   ├── components/                 # Knowledge components
│   │   ├── hooks/                       # Knowledge hooks
│   │   ├── services/                    # Knowledge services
│   │   ├── store/                       # Knowledge state
│   │   ├── types/                       # Knowledge types
│   │   └── utils/                       # Knowledge utilities
│   │
│   ├── mcp/                            # MCP Toolkit Integration
│   │   ├── components/                 # MCP components
│   │   ├── hooks/                       # MCP hooks
│   │   ├── servers/                     # MCP servers
│   │   │   ├── filesystem/              # Filesystem server
│   │   │   ├── browser/                 # Browser server
│   │   │   ├── code-execution/          # Code execution server
│   │   │   └── search/                  # Search server
│   │   ├── services/                    # MCP services
│   │   ├── store/                       # MCP state
│   │   ├── types/                       # MCP types
│   │   └── utils/                       # MCP utilities
│   │
│   ├── personas/                       # AI Personas
│   │   ├── developer.ts                 # Developer persona
│   │   ├── researcher.ts               # Researcher persona
│   │   ├── writer.ts                    # Writer persona
│   │   └── analyst.ts                   # Analyst persona
│   │
│   ├── plugins/                         # Plugin System
│   │   ├── cli/                         # Plugin CLI
│   │   ├── marketplace/                 # Plugin marketplace
│   │   ├── registry/                    # Plugin registry
│   │   └── templates/                   # Plugin templates
│   │
│   ├── settings/                        # Settings Management
│   │   ├── components/                 # Settings components
│   │   ├── hooks/                       # Settings hooks
│   │   ├── services/                    # Settings services
│   │   ├── store/                       # Settings state
│   │   ├── types/                       # Settings types
│   │   └── utils/                       # Settings utilities
│   │
│   ├── sync/                            # Cross-Device Sync
│   │   ├── components/                 # Sync components
│   │   ├── hooks/                       # Sync hooks
│   │   ├── services/                    # Sync services
│   │   ├── store/                       # Sync state
│   │   ├── types/                       # Sync types
│   │   └── utils/                       # Sync utilities
│   │
│   ├── theming/                         # Theme System
│   │   ├── components/                 # Theme components
│   │   ├── hooks/                       # Theme hooks
│   │   ├── services/                    # Theme services
│   │   ├── store/                       # Theme state
│   │   ├── types/                       # Theme types
│   │   ├── utils/                       # Theme utilities
│   │   └── themes/                      # Theme definitions
│   │
│   └── workspaces/                      # Workspace Management
│       ├── components/                 # Workspace components
│       ├── hooks/                       # Workspace hooks
│       ├── services/                    # Workspace services
│       ├── store/                       # Workspace state
│       ├── types/                       # Workspace types
│       └── utils/                       # Workspace utilities
│
├── services/                           # Backend Services
│   ├── backup/                          # Backup Service
│   │   ├── backup-manager.ts            # Backup management
│   │   ├── storage-adapter.ts           # Storage adapter
│   │   └── scheduler.ts                 # Backup scheduler
│   │
│   ├── collector/                       # Data Collection Service
│   │   ├── queue/                       # Job queue
│   │   ├── processors/                 # Data processors
│   │   ├── workers/                     # Background workers
│   │   └── package.json                 # Collector dependencies
│   │
│   ├── database/                        # Database Service
│   │   ├── models/                      # Database models
│   │   ├── migrations/                  # Database migrations
│   │   ├── queries/                     # Database queries
│   │   └── connections/                 # Database connections
│   │
│   ├── documents/                       # Document Processing
│   │   ├── parsers/                     # Document parsers
│   │   ├── chunking/                    # Text chunking
│   │   ├── metadata/                    # Metadata extraction
│   │   └── storage/                     # Document storage
│   │
│   ├── embeddings/                      # Vector Embeddings
│   │   ├── providers/                   # Embedding providers
│   │   ├── pipeline/                    # Embedding pipeline
│   │   ├── storage/                     # Vector storage
│   │   └── queries/                     # Vector queries
│   │
│   ├── filesystem/                      # File System Service
│   │   ├── watchers/                    # File watchers
│   │   ├── operations/                  # File operations
│   │   └── permissions/                 # File permissions
│   │
│   ├── llm/                             # LLM Service Integration
│   │   ├── providers/                   # LLM providers
│   │   ├── models/                        # Model management
│   │   ├── streaming/                   # Streaming responses
│   │   └── caching/                     # Response caching
│   │
│   ├── python-runtime/                  # Python ML Runtime
│   │   ├── venv/                        # Python virtual environment
│   │   ├── requirements.txt             # Python dependencies
│   │   ├── main.py                      # Python runtime entry
│   │   └── tests/                       # Python tests
│   │
│   ├── security/                        # Security Service
│   │   ├── encryption/                  # Encryption utilities
│   │   ├── authentication/              # Auth services
│   │   ├── authorization/               # Authorization
│   │   └── audit/                       # Security audit
│   │
│   ├── sync/                            # Sync Service
│   │   ├── cloud/                       # Cloud sync
│   │   ├── local/                       # Local sync
│   │   ├── conflict/                    # Conflict resolution
│   │   └── encryption/                  # Sync encryption
│   │
│   ├── telemetry/                       # Telemetry Service
│   │   ├── metrics/                     # Metrics collection
│   │   ├── events/                      # Event tracking
│   │   └── reporting/                   # Telemetry reporting
│   │
│   ├── updates/                         # Update Service
│   │   ├── checker/                     # Update checker
│   │   ├── downloader/                  # Update downloader
│   │   └── installer/                   # Update installer
│   │
│   └── workers/                         # Background Workers
│       ├── chunking-worker.ts           # Text chunking worker
│       ├── embedding-worker.ts          # Embedding worker
│       └── processing-worker.ts         # Processing worker
│
├── infrastructure/                      # Infrastructure Layer
│   ├── api/                             # REST API
│   │   ├── routes/                      # API routes
│   │   ├── middleware/                  # API middleware
│   │   ├── controllers/                 # API controllers
│   │   └── schemas/                     # API schemas
│   │
│   ├── ipc/                             # Inter-Process Communication
│   │   ├── channels/                    # IPC channels
│   │   ├── handlers/                    # IPC handlers
│   │   └── types/                        # IPC types
│   │
│   ├── logging/                         # Logging System
│   │   ├── logger.ts                    # Main logger
│   │   ├── transports/                  # Log transports
│   │   └── formatters/                  # Log formatters
│   │
│   ├── monitoring/                      # Monitoring System
│   │   ├── metrics/                     # Metrics collection
│   │   ├── alerts/                      # Alert system
│   │   └── dashboards/                  # Monitoring dashboards
│   │
│   ├── tracing/                         # OpenTelemetry Tracing
│   │   ├── instrumentation/             # Tracing instrumentation
│   │   ├── exporters/                   # Trace exporters
│   │   └── components/                  # Trace components
│   │
│   └── websocket/                       # WebSocket System
│       ├── server.ts                    # WebSocket server
│       ├── handlers/                    # WebSocket handlers
│       └── middleware/                  # WebSocket middleware
│
├── browser-extension/                   # Browser Extension
│   ├── src/                             # Extension source
│   │   ├── background/                  # Background scripts
│   │   ├── content/                     # Content scripts
│   │   ├── popup/                       # Popup interface
│   │   ├── options/                     # Options page
│   │   ├── api/                         # Extension API
│   │   └── utils/                       # Extension utilities
│   ├── public/                          # Extension assets
│   │   └── icons/                       # Extension icons
│   ├── manifest.json                    # Extension manifest
│   ├── package.json                     # Extension dependencies
│   ├── tsconfig.json                    # TypeScript config
│   └── webpack.config.js                # Webpack configuration
│
├── embed/                               # Embeddable Widget
│   ├── src/                             # Widget source
│   │   ├── ChatInterface.tsx            # Chat interface
│   │   ├── Widget.tsx                   # Main widget
│   │   ├── components/                  # Widget components
│   │   ├── api/                         # Widget API
│   │   ├── styles/                      # Widget styles
│   │   ├── types/                       # Widget types
│   │   └── utils/                       # Widget utilities
│   ├── public/                          # Widget assets
│   │   └── embed.html                   # Widget HTML
│   ├── package.json                     # Widget dependencies
│   ├── tsconfig.json                    # TypeScript config
│   └── vite.config.ts                   # Vite configuration
│
├── storage/                             # Data Storage
│   ├── documents/                       # Document storage
│   ├── hotdir/                          # Hot directory
│   ├── lancedb/                         # Vector database
│   ├── logs/                            # Log storage
│   ├── plugins/                         # Plugin storage
│   ├── vector-cache/                    # Vector cache
│   └── workspaces/                      # Workspace storage
│
├── tests/                               # Test Suite
│   ├── e2e/                             # End-to-end tests
│   ├── integration/                     # Integration tests
│   ├── unit/                            # Unit tests
│   ├── fixtures/                        # Test fixtures
│   └── mocks/                           # Test mocks
│
├── scripts/                             # Build Scripts
│   ├── build/                           # Build scripts
│   ├── dev/                             # Development scripts
│   ├── release/                         # Release scripts
│   ├── migrations/                      # Database migrations
│   ├── setup.js                         # Setup script
│   ├── check-env.js                     # Environment check
│   ├── generate-keys.js                 # Key generation
│   ├── init-database.js                 # Database initialization
│   └── seed-data.js                     # Data seeding
│
├── docker/                              # Docker Configuration
│   ├── healthcheck.sh                   # Health check script
│   └── nginx.conf                        # Nginx configuration
│
├── docs/                                # Documentation
│   ├── api/                             # API documentation
│   ├── architecture/                    # Architecture docs
│   ├── deployment/                      # Deployment guides
│   ├── development/                     # Development guides
│   ├── features/                        # Feature documentation
│   ├── sdk/                             # SDK documentation
│   └── stories/                         # User stories
│
├── bmad/                                # BMAD Method Framework
│   ├── core/                            # Core BMAD functionality
│   ├── bmb/                             # BMAD Builder
│   ├── bmm/                             # Business Management Method
│   └── cis/                             # Creative Innovation System
│
├── package.json                         # Root package configuration
├── pnpm-workspace.yaml                  # pnpm workspace config
├── turbo.json                           # Turbo build configuration
├── tsconfig.json                        # Root TypeScript config
├── requirements.txt                     # Python dependencies
├── pyproject.toml                       # Python project config
├── docker-compose.dev.yml               # Development Docker config
├── docker-compose.prod.yml              # Production Docker config
├── IOLLM-PROJECT-STRUCTURE.md           # Project structure doc
└── README.md                            # Project README
```

## Critical Directories Analysis

### Entry Points
- **Desktop:** `apps/desktop/electron/main.ts`
- **Web:** `apps/web/src/main.tsx`
- **Mobile:** `apps/mobile/src/App.tsx`
- **Extension:** `browser-extension/src/background/index.ts`
- **Embed:** `embed/src/main.tsx`

### Shared Libraries
- **Core:** `packages/core/` - Business logic
- **UI:** `packages/ui/` - Shared components
- **Types:** `packages/types/` - TypeScript definitions
- **Utils:** `packages/utils/` - Utility functions
- **SDK:** `packages/sdk/` - Developer SDKs

### Feature Modules
- **Chat:** `features/chat/` - Chat functionality
- **Knowledge:** `features/knowledge/` - RAG and documents
- **MCP:** `features/mcp/` - Toolkit integration
- **Plugins:** `features/plugins/` - Plugin system
- **Theming:** `features/theming/` - Theme system

### Backend Services
- **LLM:** `services/llm/` - AI model integration
- **Database:** `services/database/` - Data persistence
- **Embeddings:** `services/embeddings/` - Vector processing
- **Python:** `services/python-runtime/` - ML runtime

### Infrastructure
- **API:** `infrastructure/api/` - REST endpoints
- **WebSocket:** `infrastructure/websocket/` - Real-time communication
- **IPC:** `infrastructure/ipc/` - Inter-process communication
- **Tracing:** `infrastructure/tracing/` - Observability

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

### Build System Integration
- **Turbo Monorepo** → Unified build system across all packages
- **TypeScript** → Shared type definitions across all packages
- **pnpm Workspaces** → Efficient dependency management
- **Docker** → Containerized deployment for all services
