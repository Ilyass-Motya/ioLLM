# ioLLM Architecture Document

**Author:** BMad
**Date:** 2025-01-27
**Project Level:** 3 (Complex system)
**Target Scale:** Enterprise Platform

---

## Executive Summary

ioLLM is a next-generation AI platform built as a multi-platform application with a focus on privacy, performance, and user experience. The architecture follows a monorepo structure with shared packages, services, and infrastructure layers, supporting desktop, web, mobile, browser extension, and embed widget platforms.

## Technology Stack

### Frontend
- **Framework:** Electron + React + TypeScript
- **Styling:** Tailwind CSS + Shadcn/ui components
- **State Management:** Zustand + TanStack Query
- **Code Editor:** Monaco Editor
- **Build Tool:** Vite

### Backend/API
- **Runtime:** Node.js + TypeScript
- **Framework:** Express/Fastify
- **Real-time:** WebSocket (ws library)
- **Authentication:** Passport.js (for Enterprise SSO/OAuth)

### LLM & AI Layer
- **Local Inference:** llama.cpp + Ollama
- **Cloud Providers:** Official SDKs (OpenAI, Anthropic, Google, etc.)
- **Document Processing:** pdf-parse, mammoth, marked, Langchain.js
- **MCP Integration:** TypeScript MCP SDK

### Data & Storage
- **Database:** SQLite (better-sqlite3)
- **Vector DB:** LanceDB (embedded)
- **File Storage:** Local file system for documents

### Development & Deployment
- **Testing:** Vitest + Playwright
- **Code Quality:** ESLint + Prettier
- **Packaging:** Electron Builder
- **CI/CD:** GitHub Actions
- **Distribution:** Auto-updater for desktop, Docker for self-hosted

## Architecture Overview

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    ioLLM Platform                          │
├─────────────────────────────────────────────────────────────┤
│  Desktop App (Electron)  │  Web App (Next.js)  │  Mobile   │
│  - Main Process          │  - Client-side      │  - React  │
│  - Renderer Process      │  - Server-side      │  - Native │
│  - IPC Communication     │  - API Routes       │  - Bridge │
└─────────────────────────────────────────────────────────────┘
│                    Shared Packages                         │
├─────────────────────────────────────────────────────────────┤
│  Core    │  UI     │  Types  │  Utils  │  SDK   │  Features │
│  - Logic │  - Components │  - Interfaces │  - Helpers │  - API │  - Modules │
└─────────────────────────────────────────────────────────────┘
│                    Services Layer                          │
├─────────────────────────────────────────────────────────────┤
│  Database │  LLM    │  Security │  Sync   │  MCP   │  AI     │
│  - SQLite │  - Ollama │  - Auth   │  - Cloud │  - Tools │  - RAG │
└─────────────────────────────────────────────────────────────┘
│                    Infrastructure Layer                    │
├─────────────────────────────────────────────────────────────┤
│  API     │  IPC    │  Logging │  Monitor │  Trace │  Config │
│  - REST  │  - Electron │  - Winston │  - Metrics │  - OpenTelemetry │  - Env │
└─────────────────────────────────────────────────────────────┘
```

### Communication Architecture

**REST + WebSocket Hybrid Pattern:**

```
┌─────────────────┐    REST API    ┌─────────────────┐
│   Frontend      │ ──────────────► │   Backend       │
│   (Electron)    │                │   (Node.js)     │
│                 │ ◄────────────── │                 │
└─────────────────┘   WebSocket    └─────────────────┘
```

**REST Endpoints (v1):**
- `GET /api/v1/health` - Health check
- `POST /api/v1/chat` - Send message
- `GET /api/v1/models` - List available models
- `POST /api/v1/upload` - Upload documents
- `GET /api/v1/workspaces` - List workspaces
- `GET /api/v1/personas` - List AI personas
- `POST /api/v1/personas` - Create AI persona
- `GET /api/v1/mcp/tools` - List MCP tools
- `POST /api/v1/mcp/tools` - Configure MCP tool

**WebSocket Events:**
- `message:stream` - Real-time chat responses
- `model:status` - Model loading progress
- `workspace:update` - Workspace changes
- `system:notification` - System notifications

### API Versioning Strategy

**Versioning Approach:**
- **URL Path Versioning:** `/api/v1/`, `/api/v2/`, etc.
- **Backward Compatibility:** Maintain v1 endpoints for 12 months after v2 release
- **Deprecation Policy:** 6-month notice before endpoint removal
- **Content Negotiation:** Accept header for API version preference

**API Version Structure:**
```
/api/v1/
├── /health          # System health
├── /chat            # Chat functionality
├── /models          # AI model management
├── /workspaces      # Workspace management
├── /personas        # AI persona management
├── /mcp             # MCP tools integration
├── /documents       # Document management
├── /auth            # Authentication
└── /admin           # Administrative functions
```

**Version Lifecycle:**
- **v1 (Current):** Initial API version with core functionality
- **v2 (Future):** Enhanced features, improved performance
- **v3 (Future):** Advanced AI capabilities, enterprise features

**API Versioning Implementation:**
```typescript
// Express router setup
app.use('/api/v1', v1Router)
app.use('/api/v2', v2Router)

// Route handler example
router.post('/chat', async (req: Request, res: Response) => {
  const { message, workspaceId } = req.body
  // Process chat request
  res.json({ messageId: 'uuid', response: 'AI response' })
})

// API version middleware
const apiVersionMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const version = req.path.split('/')[2] // Extract version from /api/v1/...
  req.apiVersion = version
  next()
}
```

## Project Structure

### Monorepo Organization

```
ioLLM/
├── apps/
│   ├── desktop/          # Electron desktop application
│   ├── web/              # Next.js web application
│   ├── mobile/           # React Native mobile app
│   ├── browser-extension/ # Browser extension
│   └── embed/            # Embed widget
├── packages/
│   ├── core/             # Core business logic
│   ├── ui/               # Shared UI components
│   ├── types/            # TypeScript type definitions
│   ├── utils/            # Utility functions
│   └── sdk/              # SDK for external integrations
├── features/
│   ├── chat/             # Chat functionality
│   ├── personas/         # AI personas
│   ├── workspaces/       # Workspace management
│   └── content-creation/ # Content creation workflows
├── services/
│   ├── database/         # Database service
│   ├── llm/              # LLM service
│   ├── security/         # Security service
│   ├── sync/             # Sync service
│   ├── mcp/              # MCP tools
│   └── ai/               # AI processing
└── infrastructure/
    ├── api/              # API layer
    ├── ipc/              # IPC communication
    ├── logging/          # Logging service
    ├── monitoring/       # Monitoring service
    ├── tracing/          # Tracing service
    └── config/           # Configuration
```

### Package Dependencies

```
apps/desktop → packages/core, packages/ui, packages/types
apps/web → packages/core, packages/ui, packages/types
apps/mobile → packages/core, packages/ui, packages/types
packages/core → services/database, services/llm, services/security
services/database → infrastructure/api, infrastructure/logging
services/llm → infrastructure/api, infrastructure/monitoring
```

## Data Architecture

### Database Schema

**SQLite Tables:**
- `users` - User accounts and preferences
- `workspaces` - Workspace configurations
- `personas` - AI persona definitions
- `messages` - Chat message history
- `documents` - Uploaded document metadata
- `mcp_tools` - MCP tool configurations

**LanceDB Collections:**
- `embeddings` - Document embeddings for RAG
- `persona_embeddings` - Persona-specific embeddings
- `workspace_embeddings` - Workspace-specific embeddings

### Data Flow

```
User Input → Frontend Validation → REST API → Business Logic →
AI Processing → WebSocket Stream → Frontend Update → UI Render
```

## Security Architecture

### Authentication & Authorization

```typescript
interface JWTPayload {
  userId: string
  workspaceId: string
  permissions: string[]
  exp: number
}
```

**Security Layers:**
1. **Frontend:** Input validation, XSS protection
2. **API:** JWT authentication, rate limiting
3. **Database:** SQL injection prevention, encryption
4. **AI:** Prompt injection protection, content filtering

### Privacy & Data Protection

- **Local-first processing:** All AI processing happens locally
- **No data tracking:** Zero analytics or user tracking
- **Encrypted storage:** All sensitive data encrypted at rest
- **Secure communication:** HTTPS/WSS for all communications

## Performance Architecture

### Performance Requirements

- **Response Time:** <2 seconds for chat responses
- **Memory Usage:** <1GB for desktop application
- **Startup Time:** <5 seconds for application startup
- **Battery Usage:** Optimized for minimal battery consumption

### Optimization Strategies

1. **Lazy Loading:** Load components and features on demand
2. **Caching:** Intelligent caching of AI responses and embeddings
3. **Streaming:** Real-time streaming of AI responses
4. **Resource Management:** Efficient memory and CPU usage

## Deployment Architecture

### Desktop Application

- **Platform:** Electron with auto-updater
- **Distribution:** GitHub Releases, direct download
- **Updates:** Automatic updates with user consent
- **Packaging:** Electron Builder for multi-platform builds

### Web Application

- **Platform:** Next.js with Vercel deployment
- **CDN:** Global CDN for static assets
- **Caching:** Edge caching for optimal performance
- **SSL:** Automatic SSL certificates

### Mobile Application

- **Platform:** React Native with Expo
- **Distribution:** App Store, Google Play Store
- **Updates:** Over-the-air updates via Expo
- **Native:** Native modules for platform-specific features

## Monitoring & Observability

### Logging

- **Structured Logging:** JSON-formatted logs with correlation IDs
- **Log Levels:** DEBUG, INFO, WARN, ERROR, FATAL
- **Log Rotation:** Automatic log rotation and cleanup
- **Log Aggregation:** Centralized log collection and analysis

### Monitoring

- **Metrics:** Application performance metrics
- **Health Checks:** Automated health monitoring
- **Alerting:** Proactive alerting for critical issues
- **Dashboards:** Real-time monitoring dashboards

### Tracing

- **Distributed Tracing:** End-to-end request tracing
- **Performance Profiling:** Detailed performance analysis
- **Error Tracking:** Comprehensive error tracking and reporting
- **User Analytics:** Privacy-preserving usage analytics

## Development Workflow

### Code Organization

- **Monorepo:** Single repository with multiple packages
- **Workspaces:** Yarn workspaces for dependency management
- **Shared Code:** Common code in shared packages
- **Type Safety:** Full TypeScript coverage across all packages

### Testing Strategy

- **Unit Tests:** Vitest for unit testing
- **Integration Tests:** API and service integration tests
- **E2E Tests:** Playwright for end-to-end testing
- **Performance Tests:** Load testing and performance benchmarks

### CI/CD Pipeline

- **Build:** Automated builds for all platforms
- **Test:** Automated testing on all changes
- **Deploy:** Automated deployment to staging and production
- **Release:** Automated release management

## Scalability Considerations

### Horizontal Scaling

- **Microservices:** Service-oriented architecture for scalability
- **Load Balancing:** Distributed load across multiple instances
- **Caching:** Distributed caching for improved performance
- **Database:** Database sharding and replication

### Vertical Scaling

- **Resource Optimization:** Efficient resource utilization
- **Memory Management:** Optimized memory usage patterns
- **CPU Optimization:** Multi-threading and async processing
- **Storage:** Efficient storage and retrieval patterns

## Future Considerations

### Technology Evolution

- **AI Models:** Support for new AI models and capabilities
- **Platform Updates:** Support for new platform features
- **Security:** Continuous security updates and improvements
- **Performance:** Ongoing performance optimizations

### Feature Extensions

- **Plugin System:** Extensible plugin architecture
- **API Extensions:** RESTful API for third-party integrations
- **Custom Models:** Support for custom AI models
- **Enterprise Features:** Advanced enterprise capabilities

---

## Conclusion

This architecture provides a solid foundation for ioLLM's multi-platform AI platform, ensuring scalability, maintainability, and performance while maintaining privacy and security standards. The modular design allows for independent development and deployment of different components while maintaining consistency across platforms.
