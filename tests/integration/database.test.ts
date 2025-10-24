import fs from 'fs-extra';
import path from 'path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { DatabaseService } from '../../../services/database/database-service';
import { APIKeyModel } from '../../../services/database/models/api-key';
import { ConversationModel } from '../../../services/database/models/conversation';
import { DocumentModel } from '../../../services/database/models/document';
import { DocumentChunkModel } from '../../../services/database/models/document-chunk';
import { DocumentEmbeddingModel } from '../../../services/database/models/document-embedding';
import { KnowledgeStackModel } from '../../../services/database/models/knowledge-stack';
import { MCPServerModel } from '../../../services/database/models/mcp-server';
import { MessageModel } from '../../../services/database/models/message';
import { PersonaModel } from '../../../services/database/models/persona';
import { PluginModel } from '../../../services/database/models/plugin';
import { SettingModel } from '../../../services/database/models/setting';
import { UserModel } from '../../../services/database/models/user';
import { WorkspaceModel } from '../../../services/database/models/workspace';

// Mock electron app for testing
const mockApp = {
  getPath: (name: string) => {
    if (name === 'userData') {
      return path.join(__dirname, '.test-data');
    }
    return '';
  },
};

(global as any).app = mockApp;

describe('Database Integration Tests', () => {
  let databaseService: DatabaseService;
  let testDataDir: string;

  beforeEach(async () => {
    testDataDir = mockApp.getPath('userData');

    // Clean up test data
    if (fs.existsSync(testDataDir)) {
      fs.removeSync(testDataDir);
    }

    // Create test data directory
    fs.ensureDirSync(testDataDir);

    // Initialize database service
    databaseService = new DatabaseService();
    await databaseService.initialize();
  });

  afterEach(async () => {
    if (databaseService) {
      await databaseService.close();
    }
    if (fs.existsSync(testDataDir)) {
      fs.removeSync(testDataDir);
    }
  });

  describe('Database Service Initialization', () => {
    it('should initialize database service', async () => {
      expect(databaseService).toBeDefined();
      expect(databaseService.sqlite).toBeDefined();
      expect(databaseService.lancedb).toBeDefined();
      expect(databaseService.migrations).toBeDefined();
      expect(databaseService.rollback).toBeDefined();
      expect(databaseService.performanceMonitor).toBeDefined();
      expect(databaseService.connectionPool).toBeDefined();
      expect(databaseService.queryOptimizer).toBeDefined();
    });

    it('should run migrations on initialization', async () => {
      // Verify that tables were created by checking if we can query them
      const tables = databaseService.sqlite.all(`
        SELECT name FROM sqlite_master
        WHERE type='table' AND name NOT LIKE 'sqlite_%'
        ORDER BY name
      `);

      const tableNames = tables.map((t: any) => t.name);
      expect(tableNames).toContain('users');
      expect(tableNames).toContain('workspaces');
      expect(tableNames).toContain('conversations');
      expect(tableNames).toContain('messages');
      expect(tableNames).toContain('personas');
      expect(tableNames).toContain('knowledge_stacks');
      expect(tableNames).toContain('documents');
      expect(tableNames).toContain('document_chunks');
      expect(tableNames).toContain('mcp_servers');
      expect(tableNames).toContain('plugins');
      expect(tableNames).toContain('settings');
      expect(tableNames).toContain('api_keys');
      expect(tableNames).toContain('schema_versions');
    });
  });

  describe('SQLite Operations', () => {
    it('should create and retrieve user', () => {
      const user = new UserModel('user-1', 'test@example.com', 'Test User');

      // Insert user
      databaseService.sqlite.run(`
        INSERT INTO users (id, email, name, role, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `, [
        user.id,
        user.email,
        user.name,
        user.role,
        user.createdAt.getTime(),
        user.updatedAt.getTime()
      ]);

      // Retrieve user
      const retrievedUser = databaseService.sqlite.get(`
        SELECT * FROM users WHERE id = ?
      `, [user.id]);

      expect(retrievedUser).toBeDefined();
      expect(retrievedUser.id).toBe(user.id);
      expect(retrievedUser.email).toBe(user.email);
      expect(retrievedUser.name).toBe(user.name);
      expect(retrievedUser.role).toBe(user.role);
    });

    it('should create and retrieve workspace', () => {
      const workspace = new WorkspaceModel('workspace-1', 'user-1', 'Test Workspace');

      // Insert workspace
      databaseService.sqlite.run(`
        INSERT INTO workspaces (id, user_id, name, settings, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `, [
        workspace.id,
        workspace.userId,
        workspace.name,
        JSON.stringify(workspace.settings),
        workspace.createdAt.getTime(),
        workspace.updatedAt.getTime()
      ]);

      // Retrieve workspace
      const retrievedWorkspace = databaseService.sqlite.get(`
        SELECT * FROM workspaces WHERE id = ?
      `, [workspace.id]);

      expect(retrievedWorkspace).toBeDefined();
      expect(retrievedWorkspace.id).toBe(workspace.id);
      expect(retrievedWorkspace.user_id).toBe(workspace.userId);
      expect(retrievedWorkspace.name).toBe(workspace.name);
    });

    it('should create and retrieve conversation', () => {
      const conversation = new ConversationModel('conv-1', 'workspace-1', 'Test Conversation');

      // Insert conversation
      databaseService.sqlite.run(`
        INSERT INTO conversations (id, workspace_id, title, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?)
      `, [
        conversation.id,
        conversation.workspaceId,
        conversation.title,
        conversation.createdAt.getTime(),
        conversation.updatedAt.getTime()
      ]);

      // Retrieve conversation
      const retrievedConversation = databaseService.sqlite.get(`
        SELECT * FROM conversations WHERE id = ?
      `, [conversation.id]);

      expect(retrievedConversation).toBeDefined();
      expect(retrievedConversation.id).toBe(conversation.id);
      expect(retrievedConversation.workspace_id).toBe(conversation.workspaceId);
      expect(retrievedConversation.title).toBe(conversation.title);
    });

    it('should create and retrieve message', () => {
      const message = new MessageModel('msg-1', 'conv-1', 'user', 'Hello, world!');

      // Insert message
      databaseService.sqlite.run(`
        INSERT INTO messages (id, conversation_id, role, content, created_at)
        VALUES (?, ?, ?, ?, ?)
      `, [
        message.id,
        message.conversationId,
        message.role,
        message.content,
        message.createdAt.getTime()
      ]);

      // Retrieve message
      const retrievedMessage = databaseService.sqlite.get(`
        SELECT * FROM messages WHERE id = ?
      `, [message.id]);

      expect(retrievedMessage).toBeDefined();
      expect(retrievedMessage.id).toBe(message.id);
      expect(retrievedMessage.conversation_id).toBe(message.conversationId);
      expect(retrievedMessage.role).toBe(message.role);
      expect(retrievedMessage.content).toBe(message.content);
    });

    it('should create and retrieve persona', () => {
      const persona = new PersonaModel('persona-1', 'workspace-1', 'Test Persona', 'You are a helpful assistant.');

      // Insert persona
      databaseService.sqlite.run(`
        INSERT INTO personas (id, workspace_id, name, system_prompt, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `, [
        persona.id,
        persona.workspaceId,
        persona.name,
        persona.systemPrompt,
        persona.createdAt.getTime(),
        persona.updatedAt.getTime()
      ]);

      // Retrieve persona
      const retrievedPersona = databaseService.sqlite.get(`
        SELECT * FROM personas WHERE id = ?
      `, [persona.id]);

      expect(retrievedPersona).toBeDefined();
      expect(retrievedPersona.id).toBe(persona.id);
      expect(retrievedPersona.workspace_id).toBe(persona.workspaceId);
      expect(retrievedPersona.name).toBe(persona.name);
      expect(retrievedPersona.system_prompt).toBe(persona.systemPrompt);
    });

    it('should create and retrieve knowledge stack', () => {
      const stack = new KnowledgeStackModel('stack-1', 'workspace-1', 'Test Stack');

      // Insert knowledge stack
      databaseService.sqlite.run(`
        INSERT INTO knowledge_stacks (id, workspace_id, name, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?)
      `, [
        stack.id,
        stack.workspaceId,
        stack.name,
        stack.createdAt.getTime(),
        stack.updatedAt.getTime()
      ]);

      // Retrieve knowledge stack
      const retrievedStack = databaseService.sqlite.get(`
        SELECT * FROM knowledge_stacks WHERE id = ?
      `, [stack.id]);

      expect(retrievedStack).toBeDefined();
      expect(retrievedStack.id).toBe(stack.id);
      expect(retrievedStack.workspace_id).toBe(stack.workspaceId);
      expect(retrievedStack.name).toBe(stack.name);
    });

    it('should create and retrieve document', () => {
      const document = new DocumentModel('doc-1', 'stack-1', 'test.pdf');

      // Insert document
      databaseService.sqlite.run(`
        INSERT INTO documents (id, stack_id, filename, status, chunk_count, metadata, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        document.id,
        document.stackId,
        document.filename,
        document.status,
        document.chunkCount,
        JSON.stringify(document.metadata),
        document.createdAt.getTime(),
        document.updatedAt.getTime()
      ]);

      // Retrieve document
      const retrievedDocument = databaseService.sqlite.get(`
        SELECT * FROM documents WHERE id = ?
      `, [document.id]);

      expect(retrievedDocument).toBeDefined();
      expect(retrievedDocument.id).toBe(document.id);
      expect(retrievedDocument.stack_id).toBe(document.stackId);
      expect(retrievedDocument.filename).toBe(document.filename);
      expect(retrievedDocument.status).toBe(document.status);
    });

    it('should create and retrieve document chunk', () => {
      const chunk = new DocumentChunkModel('chunk-1', 'doc-1', 0, 'This is a test chunk.');

      // Insert document chunk
      databaseService.sqlite.run(`
        INSERT INTO document_chunks (id, document_id, chunk_index, text, metadata, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `, [
        chunk.id,
        chunk.documentId,
        chunk.chunkIndex,
        chunk.text,
        JSON.stringify(chunk.metadata),
        chunk.createdAt.getTime()
      ]);

      // Retrieve document chunk
      const retrievedChunk = databaseService.sqlite.get(`
        SELECT * FROM document_chunks WHERE id = ?
      `, [chunk.id]);

      expect(retrievedChunk).toBeDefined();
      expect(retrievedChunk.id).toBe(chunk.id);
      expect(retrievedChunk.document_id).toBe(chunk.documentId);
      expect(retrievedChunk.chunk_index).toBe(chunk.chunkIndex);
      expect(retrievedChunk.text).toBe(chunk.text);
    });

    it('should create and retrieve MCP server', () => {
      const server = new MCPServerModel('server-1', 'Test Server', 'builtin');

      // Insert MCP server
      databaseService.sqlite.run(`
        INSERT INTO mcp_servers (id, name, type, config, enabled, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `, [
        server.id,
        server.name,
        server.type,
        JSON.stringify(server.config),
        server.enabled ? 1 : 0,
        server.createdAt.getTime(),
        server.updatedAt.getTime()
      ]);

      // Retrieve MCP server
      const retrievedServer = databaseService.sqlite.get(`
        SELECT * FROM mcp_servers WHERE id = ?
      `, [server.id]);

      expect(retrievedServer).toBeDefined();
      expect(retrievedServer.id).toBe(server.id);
      expect(retrievedServer.name).toBe(server.name);
      expect(retrievedServer.type).toBe(server.type);
      expect(retrievedServer.enabled).toBe(1);
    });

    it('should create and retrieve plugin', () => {
      const plugin = new PluginModel('plugin-1', 'Test Plugin', '1.0.0');

      // Insert plugin
      databaseService.sqlite.run(`
        INSERT INTO plugins (id, name, version, config, enabled, installed_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `, [
        plugin.id,
        plugin.name,
        plugin.version,
        JSON.stringify(plugin.config),
        plugin.enabled ? 1 : 0,
        plugin.installedAt.getTime(),
        plugin.updatedAt.getTime()
      ]);

      // Retrieve plugin
      const retrievedPlugin = databaseService.sqlite.get(`
        SELECT * FROM plugins WHERE id = ?
      `, [plugin.id]);

      expect(retrievedPlugin).toBeDefined();
      expect(retrievedPlugin.id).toBe(plugin.id);
      expect(retrievedPlugin.name).toBe(plugin.name);
      expect(retrievedPlugin.version).toBe(plugin.version);
      expect(retrievedPlugin.enabled).toBe(1);
    });

    it('should create and retrieve setting', () => {
      const setting = new SettingModel('theme', 'dark');

      // Insert setting
      databaseService.sqlite.run(`
        INSERT INTO settings (key, value, updated_at)
        VALUES (?, ?, ?)
      `, [
        setting.key,
        JSON.stringify(setting.value),
        setting.updatedAt.getTime()
      ]);

      // Retrieve setting
      const retrievedSetting = databaseService.sqlite.get(`
        SELECT * FROM settings WHERE key = ?
      `, [setting.key]);

      expect(retrievedSetting).toBeDefined();
      expect(retrievedSetting.key).toBe(setting.key);
      expect(JSON.parse(retrievedSetting.value)).toBe(setting.value);
    });

    it('should create and retrieve API key', () => {
      const apiKey = new APIKeyModel('key-1', 'openai', 'encrypted-key');

      // Insert API key
      databaseService.sqlite.run(`
        INSERT INTO api_keys (id, provider, encrypted_key, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?)
      `, [
        apiKey.id,
        apiKey.provider,
        apiKey.encryptedKey,
        apiKey.createdAt.getTime(),
        apiKey.updatedAt.getTime()
      ]);

      // Retrieve API key
      const retrievedApiKey = databaseService.sqlite.get(`
        SELECT * FROM api_keys WHERE id = ?
      `, [apiKey.id]);

      expect(retrievedApiKey).toBeDefined();
      expect(retrievedApiKey.id).toBe(apiKey.id);
      expect(retrievedApiKey.provider).toBe(apiKey.provider);
      expect(retrievedApiKey.encrypted_key).toBe(apiKey.encryptedKey);
    });
  });

  describe('LanceDB Operations', () => {
    it('should create embeddings table', async () => {
      const table = await databaseService.lancedb.createEmbeddingsTable();
      expect(table).toBeDefined();
    });

    it('should insert and retrieve embeddings', async () => {
      const embedding = new DocumentEmbeddingModel(
        'embedding-1',
        'chunk-1',
        'document-1',
        'stack-1',
        'This is a test document chunk.',
        [0.1, 0.2, 0.3, 0.4, 0.5]
      );

      // Insert embedding
      await databaseService.lancedb.insertEmbedding(embedding.toJSON());

      // Retrieve embeddings by document
      const embeddings = await databaseService.lancedb.getEmbeddingsByDocument('document-1');
      expect(embeddings).toHaveLength(1);
      expect(embeddings[0].text).toBe('This is a test document chunk.');
    });

    it('should search similar embeddings', async () => {
      // Insert test embeddings
      const embeddings = [
        new DocumentEmbeddingModel(
          'embedding-1',
          'chunk-1',
          'document-1',
          'stack-1',
          'Machine learning is a subset of artificial intelligence.',
          [0.1, 0.2, 0.3, 0.4, 0.5]
        ),
        new DocumentEmbeddingModel(
          'embedding-2',
          'chunk-2',
          'document-2',
          'stack-1',
          'Deep learning uses neural networks with multiple layers.',
          [0.6, 0.7, 0.8, 0.9, 1.0]
        ),
      ];

      await databaseService.lancedb.insertEmbeddings(embeddings.map(e => e.toJSON()));

      // Search for similar embeddings
      const queryEmbedding = [0.15, 0.25, 0.35, 0.45, 0.55];
      const results = await databaseService.lancedb.searchSimilar(queryEmbedding, 'stack-1', 2, 0.5);

      expect(results).toHaveLength(1);
      expect(results[0].text).toBe('Machine learning is a subset of artificial intelligence.');
    });
  });

  describe('Database Relationships', () => {
    it('should maintain user-workspace relationship', () => {
      // Create user
      const user = new UserModel('user-1', 'test@example.com', 'Test User');
      databaseService.sqlite.run(`
        INSERT INTO users (id, email, name, role, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `, [user.id, user.email, user.name, user.role, user.createdAt.getTime(), user.updatedAt.getTime()]);

      // Create workspace for user
      const workspace = new WorkspaceModel('workspace-1', user.id, 'Test Workspace');
      databaseService.sqlite.run(`
        INSERT INTO workspaces (id, user_id, name, settings, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `, [workspace.id, workspace.userId, workspace.name, JSON.stringify(workspace.settings), workspace.createdAt.getTime(), workspace.updatedAt.getTime()]);

      // Verify relationship
      const workspaceWithUser = databaseService.sqlite.get(`
        SELECT w.*, u.email as user_email
        FROM workspaces w
        JOIN users u ON w.user_id = u.id
        WHERE w.id = ?
      `, [workspace.id]);

      expect(workspaceWithUser).toBeDefined();
      expect(workspaceWithUser.user_id).toBe(user.id);
      expect(workspaceWithUser.user_email).toBe(user.email);
    });

    it('should maintain workspace-conversation relationship', () => {
      // Create workspace
      const workspace = new WorkspaceModel('workspace-1', 'user-1', 'Test Workspace');
      databaseService.sqlite.run(`
        INSERT INTO workspaces (id, user_id, name, settings, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `, [workspace.id, workspace.userId, workspace.name, JSON.stringify(workspace.settings), workspace.createdAt.getTime(), workspace.updatedAt.getTime()]);

      // Create conversation for workspace
      const conversation = new ConversationModel('conv-1', workspace.id, 'Test Conversation');
      databaseService.sqlite.run(`
        INSERT INTO conversations (id, workspace_id, title, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?)
      `, [conversation.id, conversation.workspaceId, conversation.title, conversation.createdAt.getTime(), conversation.updatedAt.getTime()]);

      // Verify relationship
      const conversationWithWorkspace = databaseService.sqlite.get(`
        SELECT c.*, w.name as workspace_name
        FROM conversations c
        JOIN workspaces w ON c.workspace_id = w.id
        WHERE c.id = ?
      `, [conversation.id]);

      expect(conversationWithWorkspace).toBeDefined();
      expect(conversationWithWorkspace.workspace_id).toBe(workspace.id);
      expect(conversationWithWorkspace.workspace_name).toBe(workspace.name);
    });

    it('should maintain conversation-message relationship', () => {
      // Create conversation
      const conversation = new ConversationModel('conv-1', 'workspace-1', 'Test Conversation');
      databaseService.sqlite.run(`
        INSERT INTO conversations (id, workspace_id, title, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?)
      `, [conversation.id, conversation.workspaceId, conversation.title, conversation.createdAt.getTime(), conversation.updatedAt.getTime()]);

      // Create message for conversation
      const message = new MessageModel('msg-1', conversation.id, 'user', 'Hello, world!');
      databaseService.sqlite.run(`
        INSERT INTO messages (id, conversation_id, role, content, created_at)
        VALUES (?, ?, ?, ?, ?)
      `, [message.id, message.conversationId, message.role, message.content, message.createdAt.getTime()]);

      // Verify relationship
      const messageWithConversation = databaseService.sqlite.get(`
        SELECT m.*, c.title as conversation_title
        FROM messages m
        JOIN conversations c ON m.conversation_id = c.id
        WHERE m.id = ?
      `, [message.id]);

      expect(messageWithConversation).toBeDefined();
      expect(messageWithConversation.conversation_id).toBe(conversation.id);
      expect(messageWithConversation.conversation_title).toBe(conversation.title);
    });

    it('should maintain stack-document relationship', () => {
      // Create knowledge stack
      const stack = new KnowledgeStackModel('stack-1', 'workspace-1', 'Test Stack');
      databaseService.sqlite.run(`
        INSERT INTO knowledge_stacks (id, workspace_id, name, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?)
      `, [stack.id, stack.workspaceId, stack.name, stack.createdAt.getTime(), stack.updatedAt.getTime()]);

      // Create document for stack
      const document = new DocumentModel('doc-1', stack.id, 'test.pdf');
      databaseService.sqlite.run(`
        INSERT INTO documents (id, stack_id, filename, status, chunk_count, metadata, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `, [document.id, document.stackId, document.filename, document.status, document.chunkCount, JSON.stringify(document.metadata), document.createdAt.getTime(), document.updatedAt.getTime()]);

      // Verify relationship
      const documentWithStack = databaseService.sqlite.get(`
        SELECT d.*, s.name as stack_name
        FROM documents d
        JOIN knowledge_stacks s ON d.stack_id = s.id
        WHERE d.id = ?
      `, [document.id]);

      expect(documentWithStack).toBeDefined();
      expect(documentWithStack.stack_id).toBe(stack.id);
      expect(documentWithStack.stack_name).toBe(stack.name);
    });

    it('should maintain document-chunk relationship', () => {
      // Create document
      const document = new DocumentModel('doc-1', 'stack-1', 'test.pdf');
      databaseService.sqlite.run(`
        INSERT INTO documents (id, stack_id, filename, status, chunk_count, metadata, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `, [document.id, document.stackId, document.filename, document.status, document.chunkCount, JSON.stringify(document.metadata), document.createdAt.getTime(), document.updatedAt.getTime()]);

      // Create chunk for document
      const chunk = new DocumentChunkModel('chunk-1', document.id, 0, 'This is a test chunk.');
      databaseService.sqlite.run(`
        INSERT INTO document_chunks (id, document_id, chunk_index, text, metadata, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `, [chunk.id, chunk.documentId, chunk.chunkIndex, chunk.text, JSON.stringify(chunk.metadata), chunk.createdAt.getTime()]);

      // Verify relationship
      const chunkWithDocument = databaseService.sqlite.get(`
        SELECT c.*, d.filename as document_filename
        FROM document_chunks c
        JOIN documents d ON c.document_id = d.id
        WHERE c.id = ?
      `, [chunk.id]);

      expect(chunkWithDocument).toBeDefined();
      expect(chunkWithDocument.document_id).toBe(document.id);
      expect(chunkWithDocument.document_filename).toBe(document.filename);
    });
  });

  describe('Performance Monitoring', () => {
    it('should monitor query performance', () => {
      const start = Date.now();

      // Execute a query and monitor its performance
      const result = databaseService.sqlite.all(`
        SELECT name FROM sqlite_master
        WHERE type='table' AND name NOT LIKE 'sqlite_%'
        ORDER BY name
      `);

      const end = Date.now();
      const duration = end - start;

      expect(result).toBeDefined();
      expect(duration).toBeGreaterThan(0);
      expect(duration).toBeLessThan(1000); // Should complete within 1 second
    });

    it('should optimize queries', () => {
      // Test query optimization
      const analysis = databaseService.queryOptimizer.analyze(`
        SELECT * FROM users WHERE email = 'test@example.com'
      `);

      expect(analysis).toBeDefined();
      expect(typeof analysis).toBe('string');
    });
  });

  describe('Database Cleanup', () => {
    it('should close database connections', async () => {
      await databaseService.close();

      // Verify that the service can be closed without errors
      expect(databaseService).toBeDefined();
    });
  });
});
