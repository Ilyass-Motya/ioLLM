import fs from 'fs-extra';
import path from 'path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { BackupManager } from '../../../services/backup/backup-manager';
import { RestoreManager } from '../../../services/backup/restore-manager';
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

describe('Database End-to-End Tests', () => {
  let databaseService: DatabaseService;
  let backupManager: BackupManager;
  let restoreManager: RestoreManager;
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

    // Initialize backup and restore managers
    backupManager = new BackupManager();
    restoreManager = new RestoreManager();
  });

  afterEach(async () => {
    if (databaseService) {
      await databaseService.close();
    }
    if (fs.existsSync(testDataDir)) {
      fs.removeSync(testDataDir);
    }
  });

  describe('Complete User Workflow', () => {
    it('should handle complete user registration and workspace creation', async () => {
      // 1. Create user
      const user = new UserModel('user-1', 'test@example.com', 'Test User', 'admin');
      databaseService.sqlite.run(`
        INSERT INTO users (id, email, name, role, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `, [user.id, user.email, user.name, user.role, user.createdAt.getTime(), user.updatedAt.getTime()]);

      // 2. Create workspace for user
      const workspace = new WorkspaceModel('workspace-1', user.id, 'My Workspace', 'icon.png', '#FF0000', { theme: 'dark' });
      databaseService.sqlite.run(`
        INSERT INTO workspaces (id, user_id, name, icon, color, settings, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `, [workspace.id, workspace.userId, workspace.name, workspace.icon, workspace.color, JSON.stringify(workspace.settings), workspace.createdAt.getTime(), workspace.updatedAt.getTime()]);

      // 3. Create persona for workspace
      const persona = new PersonaModel('persona-1', workspace.id, 'Assistant', 'You are a helpful assistant.', 'avatar.png', 'gpt-4', { temperature: 0.7 });
      databaseService.sqlite.run(`
        INSERT INTO personas (id, workspace_id, name, system_prompt, avatar, model, settings, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [persona.id, persona.workspaceId, persona.name, persona.systemPrompt, persona.avatar, persona.model, JSON.stringify(persona.settings), persona.createdAt.getTime(), persona.updatedAt.getTime()]);

      // 4. Create conversation
      const conversation = new ConversationModel('conv-1', workspace.id, 'Test Conversation', persona.id);
      databaseService.sqlite.run(`
        INSERT INTO conversations (id, workspace_id, title, persona_id, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `, [conversation.id, conversation.workspaceId, conversation.title, conversation.personaId, conversation.createdAt.getTime(), conversation.updatedAt.getTime()]);

      // 5. Create messages
      const userMessage = new MessageModel('msg-1', conversation.id, 'user', 'Hello, how are you?');
      const assistantMessage = new MessageModel('msg-2', conversation.id, 'assistant', 'I am doing well, thank you for asking!');

      databaseService.sqlite.run(`
        INSERT INTO messages (id, conversation_id, role, content, created_at)
        VALUES (?, ?, ?, ?, ?)
      `, [userMessage.id, userMessage.conversationId, userMessage.role, userMessage.content, userMessage.createdAt.getTime()]);

      databaseService.sqlite.run(`
        INSERT INTO messages (id, conversation_id, role, content, created_at)
        VALUES (?, ?, ?, ?, ?)
      `, [assistantMessage.id, assistantMessage.conversationId, assistantMessage.role, assistantMessage.content, assistantMessage.createdAt.getTime()]);

      // 6. Verify complete workflow
      const userWithWorkspace = databaseService.sqlite.get(`
        SELECT u.*, w.name as workspace_name, w.color as workspace_color
        FROM users u
        JOIN workspaces w ON u.id = w.user_id
        WHERE u.id = ?
      `, [user.id]);

      expect(userWithWorkspace).toBeDefined();
      expect(userWithWorkspace.email).toBe(user.email);
      expect(userWithWorkspace.workspace_name).toBe(workspace.name);
      expect(userWithWorkspace.workspace_color).toBe(workspace.color);

      const conversationWithMessages = databaseService.sqlite.all(`
        SELECT c.*, m.role, m.content
        FROM conversations c
        LEFT JOIN messages m ON c.id = m.conversation_id
        WHERE c.id = ?
        ORDER BY m.created_at
      `, [conversation.id]);

      expect(conversationWithMessages).toHaveLength(2);
      expect(conversationWithMessages[0].role).toBe('user');
      expect(conversationWithMessages[1].role).toBe('assistant');
    });
  });

  describe('Knowledge Management Workflow', () => {
    it('should handle complete knowledge stack creation and document processing', async () => {
      // 1. Create workspace
      const workspace = new WorkspaceModel('workspace-1', 'user-1', 'Knowledge Workspace');
      databaseService.sqlite.run(`
        INSERT INTO workspaces (id, user_id, name, settings, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `, [workspace.id, workspace.userId, workspace.name, JSON.stringify(workspace.settings), workspace.createdAt.getTime(), workspace.updatedAt.getTime()]);

      // 2. Create knowledge stack
      const stack = new KnowledgeStackModel('stack-1', workspace.id, 'Technical Documentation', 'A collection of technical documents', 'text-embedding-ada-002');
      databaseService.sqlite.run(`
        INSERT INTO knowledge_stacks (id, workspace_id, name, description, embedding_model, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `, [stack.id, stack.workspaceId, stack.name, stack.description, stack.embeddingModel, stack.createdAt.getTime(), stack.updatedAt.getTime()]);

      // 3. Create document
      const document = new DocumentModel('doc-1', stack.id, 'technical-guide.pdf', 'application/pdf', 1024, '/path/to/technical-guide.pdf', 'completed', 3, { author: 'Tech Team' });
      databaseService.sqlite.run(`
        INSERT INTO documents (id, stack_id, filename, file_type, file_size, file_path, status, chunk_count, metadata, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [document.id, document.stackId, document.filename, document.fileType, document.fileSize, document.filePath, document.status, document.chunkCount, JSON.stringify(document.metadata), document.createdAt.getTime(), document.updatedAt.getTime()]);

      // 4. Create document chunks
      const chunks = [
        new DocumentChunkModel('chunk-1', document.id, 0, 'Introduction to the technical guide.'),
        new DocumentChunkModel('chunk-2', document.id, 1, 'Main concepts and principles.'),
        new DocumentChunkModel('chunk-3', document.id, 2, 'Implementation details and examples.')
      ];

      for (const chunk of chunks) {
        databaseService.sqlite.run(`
          INSERT INTO document_chunks (id, document_id, chunk_index, text, metadata, created_at)
          VALUES (?, ?, ?, ?, ?, ?)
        `, [chunk.id, chunk.documentId, chunk.chunkIndex, chunk.text, JSON.stringify(chunk.metadata), chunk.createdAt.getTime()]);
      }

      // 5. Create embeddings for chunks
      const embeddings = [
        new DocumentEmbeddingModel('embedding-1', chunks[0].id, document.id, stack.id, chunks[0].text, [0.1, 0.2, 0.3, 0.4, 0.5], { page: 1 }),
        new DocumentEmbeddingModel('embedding-2', chunks[1].id, document.id, stack.id, chunks[1].text, [0.6, 0.7, 0.8, 0.9, 1.0], { page: 2 }),
        new DocumentEmbeddingModel('embedding-3', chunks[2].id, document.id, stack.id, chunks[2].text, [1.1, 1.2, 1.3, 1.4, 1.5], { page: 3 })
      ];

      await databaseService.lancedb.insertEmbeddings(embeddings.map(e => e.toJSON()));

      // 6. Verify complete knowledge workflow
      const stackWithDocuments = databaseService.sqlite.get(`
        SELECT s.*, COUNT(d.id) as document_count
        FROM knowledge_stacks s
        LEFT JOIN documents d ON s.id = d.stack_id
        WHERE s.id = ?
        GROUP BY s.id
      `, [stack.id]);

      expect(stackWithDocuments).toBeDefined();
      expect(stackWithDocuments.document_count).toBe(1);

      const documentWithChunks = databaseService.sqlite.all(`
        SELECT d.*, c.chunk_index, c.text
        FROM documents d
        LEFT JOIN document_chunks c ON d.id = c.document_id
        WHERE d.id = ?
        ORDER BY c.chunk_index
      `, [document.id]);

      expect(documentWithChunks).toHaveLength(3);
      expect(documentWithChunks[0].chunk_index).toBe(0);
      expect(documentWithChunks[1].chunk_index).toBe(1);
      expect(documentWithChunks[2].chunk_index).toBe(2);

      // 7. Test vector search
      const queryEmbedding = [0.15, 0.25, 0.35, 0.45, 0.55];
      const searchResults = await databaseService.lancedb.searchSimilar(queryEmbedding, stack.id, 2, 0.5);

      expect(searchResults).toHaveLength(1);
      expect(searchResults[0].text).toBe('Introduction to the technical guide.');
    });
  });

  describe('System Configuration Workflow', () => {
    it('should handle complete system setup and configuration', async () => {
      // 1. Create MCP servers
      const builtinServer = new MCPServerModel('server-1', 'Built-in Server', 'builtin', { type: 'core' });
      const customServer = new MCPServerModel('server-2', 'Custom Server', 'custom', { endpoint: 'http://localhost:3000' });

      databaseService.sqlite.run(`
        INSERT INTO mcp_servers (id, name, type, config, enabled, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `, [builtinServer.id, builtinServer.name, builtinServer.type, JSON.stringify(builtinServer.config), builtinServer.enabled ? 1 : 0, builtinServer.createdAt.getTime(), builtinServer.updatedAt.getTime()]);

      databaseService.sqlite.run(`
        INSERT INTO mcp_servers (id, name, type, config, enabled, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `, [customServer.id, customServer.name, customServer.type, JSON.stringify(customServer.config), customServer.enabled ? 1 : 0, customServer.createdAt.getTime(), customServer.updatedAt.getTime()]);

      // 2. Create plugins
      const plugin1 = new PluginModel('plugin-1', 'Code Formatter', '1.0.0', 'Plugin Author', true, { autoFormat: true });
      const plugin2 = new PluginModel('plugin-2', 'Syntax Highlighter', '2.1.0', 'Another Author', false, { theme: 'dark' });

      databaseService.sqlite.run(`
        INSERT INTO plugins (id, name, version, author, config, enabled, installed_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `, [plugin1.id, plugin1.name, plugin1.version, plugin1.author, JSON.stringify(plugin1.config), plugin1.enabled ? 1 : 0, plugin1.installedAt.getTime(), plugin1.updatedAt.getTime()]);

      databaseService.sqlite.run(`
        INSERT INTO plugins (id, name, version, author, config, enabled, installed_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `, [plugin2.id, plugin2.name, plugin2.version, plugin2.author, JSON.stringify(plugin2.config), plugin2.enabled ? 1 : 0, plugin2.installedAt.getTime(), plugin2.updatedAt.getTime()]);

      // 3. Create settings
      const settings = [
        new SettingModel('theme', 'dark'),
        new SettingModel('language', 'en'),
        new SettingModel('autoSave', true),
        new SettingModel('notifications', { email: true, push: false })
      ];

      for (const setting of settings) {
        databaseService.sqlite.run(`
          INSERT INTO settings (key, value, updated_at)
          VALUES (?, ?, ?)
        `, [setting.key, JSON.stringify(setting.value), setting.updatedAt.getTime()]);
      }

      // 4. Create API keys
      const apiKeys = [
        new APIKeyModel('key-1', 'openai', 'encrypted-openai-key', 'OpenAI Key'),
        new APIKeyModel('key-2', 'anthropic', 'encrypted-anthropic-key', 'Anthropic Key')
      ];

      for (const apiKey of apiKeys) {
        databaseService.sqlite.run(`
          INSERT INTO api_keys (id, provider, encrypted_key, nickname, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?)
        `, [apiKey.id, apiKey.provider, apiKey.encryptedKey, apiKey.nickname, apiKey.createdAt.getTime(), apiKey.updatedAt.getTime()]);
      }

      // 5. Verify system configuration
      const enabledServers = databaseService.sqlite.all(`
        SELECT * FROM mcp_servers WHERE enabled = 1
      `);
      expect(enabledServers).toHaveLength(2);

      const enabledPlugins = databaseService.sqlite.all(`
        SELECT * FROM plugins WHERE enabled = 1
      `);
      expect(enabledPlugins).toHaveLength(1);

      const allSettings = databaseService.sqlite.all(`
        SELECT * FROM settings ORDER BY key
      `);
      expect(allSettings).toHaveLength(4);

      const allApiKeys = databaseService.sqlite.all(`
        SELECT * FROM api_keys ORDER BY provider
      `);
      expect(allApiKeys).toHaveLength(2);
    });
  });

  describe('Backup and Recovery Workflow', () => {
    it('should handle complete backup and restore process', async () => {
      // 1. Create test data
      const user = new UserModel('user-1', 'test@example.com', 'Test User');
      databaseService.sqlite.run(`
        INSERT INTO users (id, email, name, role, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `, [user.id, user.email, user.name, user.role, user.createdAt.getTime(), user.updatedAt.getTime()]);

      const workspace = new WorkspaceModel('workspace-1', user.id, 'Test Workspace');
      databaseService.sqlite.run(`
        INSERT INTO workspaces (id, user_id, name, settings, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `, [workspace.id, workspace.userId, workspace.name, JSON.stringify(workspace.settings), workspace.createdAt.getTime(), workspace.updatedAt.getTime()]);

      // 2. Create embeddings
      const embedding = new DocumentEmbeddingModel('embedding-1', 'chunk-1', 'document-1', 'stack-1', 'Test content', [0.1, 0.2, 0.3, 0.4, 0.5]);
      await databaseService.lancedb.insertEmbedding(embedding.toJSON());

      // 3. Perform backup
      const backupResult = await backupManager.runFullBackup();
      expect(backupResult.sqlitePath).toBeDefined();
      expect(backupResult.lancedbPath).toBeDefined();

      // 4. Verify backup files exist
      expect(fs.existsSync(backupResult.sqlitePath)).toBe(true);
      expect(fs.existsSync(backupResult.lancedbPath)).toBe(true);

      // 5. List available backups
      const sqliteBackups = await restoreManager.listAvailableBackups('sqlite');
      const lancedbBackups = await restoreManager.listAvailableBackups('lancedb');

      expect(sqliteBackups).toHaveLength(1);
      expect(lancedbBackups).toHaveLength(1);

      // 6. Simulate data loss by removing original files
      const originalSqlitePath = path.join(testDataDir, 'iollm.sqlite');
      const originalLancedbPath = path.join(testDataDir, 'lancedb');

      if (fs.existsSync(originalSqlitePath)) {
        fs.removeSync(originalSqlitePath);
      }
      if (fs.existsSync(originalLancedbPath)) {
        fs.removeSync(originalLancedbPath);
      }

      // 7. Restore from backup
      await restoreManager.restoreSQLite(sqliteBackups[0]);
      await restoreManager.restoreLanceDB(lancedbBackups[0]);

      // 8. Verify restoration
      expect(fs.existsSync(originalSqlitePath)).toBe(true);
      expect(fs.existsSync(originalLancedbPath)).toBe(true);

      // 9. Verify data integrity
      const restoredUser = databaseService.sqlite.get(`
        SELECT * FROM users WHERE id = ?
      `, [user.id]);

      expect(restoredUser).toBeDefined();
      expect(restoredUser.email).toBe(user.email);

      const restoredWorkspace = databaseService.sqlite.get(`
        SELECT * FROM workspaces WHERE id = ?
      `, [workspace.id]);

      expect(restoredWorkspace).toBeDefined();
      expect(restoredWorkspace.name).toBe(workspace.name);
    });
  });

  describe('Performance and Scalability', () => {
    it('should handle large datasets efficiently', async () => {
      const startTime = Date.now();

      // Create multiple users
      const users = [];
      for (let i = 0; i < 100; i++) {
        const user = new UserModel(`user-${i}`, `user${i}@example.com`, `User ${i}`);
        users.push(user);

        databaseService.sqlite.run(`
          INSERT INTO users (id, email, name, role, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?)
        `, [user.id, user.email, user.name, user.role, user.createdAt.getTime(), user.updatedAt.getTime()]);
      }

      // Create multiple workspaces
      const workspaces = [];
      for (let i = 0; i < 50; i++) {
        const workspace = new WorkspaceModel(`workspace-${i}`, `user-${i}`, `Workspace ${i}`);
        workspaces.push(workspace);

        databaseService.sqlite.run(`
          INSERT INTO workspaces (id, user_id, name, settings, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?)
        `, [workspace.id, workspace.userId, workspace.name, JSON.stringify(workspace.settings), workspace.createdAt.getTime(), workspace.updatedAt.getTime()]);
      }

      // Create multiple conversations
      const conversations = [];
      for (let i = 0; i < 200; i++) {
        const conversation = new ConversationModel(`conv-${i}`, `workspace-${i % 50}`, `Conversation ${i}`);
        conversations.push(conversation);

        databaseService.sqlite.run(`
          INSERT INTO conversations (id, workspace_id, title, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?)
        `, [conversation.id, conversation.workspaceId, conversation.title, conversation.createdAt.getTime(), conversation.updatedAt.getTime()]);
      }

      // Create multiple messages
      const messages = [];
      for (let i = 0; i < 1000; i++) {
        const message = new MessageModel(`msg-${i}`, `conv-${i % 200}`, 'user', `Message ${i}`);
        messages.push(message);

        databaseService.sqlite.run(`
          INSERT INTO messages (id, conversation_id, role, content, created_at)
          VALUES (?, ?, ?, ?, ?)
        `, [message.id, message.conversationId, message.role, message.content, message.createdAt.getTime()]);
      }

      const endTime = Date.now();
      const duration = endTime - startTime;

      // Verify performance
      expect(duration).toBeLessThan(5000); // Should complete within 5 seconds

      // Verify data integrity
      const userCount = databaseService.sqlite.get(`
        SELECT COUNT(*) as count FROM users
      `);
      expect(userCount.count).toBe(100);

      const workspaceCount = databaseService.sqlite.get(`
        SELECT COUNT(*) as count FROM workspaces
      `);
      expect(workspaceCount.count).toBe(50);

      const conversationCount = databaseService.sqlite.get(`
        SELECT COUNT(*) as count FROM conversations
      `);
      expect(conversationCount.count).toBe(200);

      const messageCount = databaseService.sqlite.get(`
        SELECT COUNT(*) as count FROM messages
      `);
      expect(messageCount.count).toBe(1000);
    });

    it('should handle concurrent operations', async () => {
      const promises = [];

      // Simulate concurrent user creation
      for (let i = 0; i < 10; i++) {
        const promise = new Promise<void>((resolve) => {
          setTimeout(() => {
            const user = new UserModel(`concurrent-user-${i}`, `concurrent${i}@example.com`, `Concurrent User ${i}`);
            databaseService.sqlite.run(`
              INSERT INTO users (id, email, name, role, created_at, updated_at)
              VALUES (?, ?, ?, ?, ?, ?)
            `, [user.id, user.email, user.name, user.role, user.createdAt.getTime(), user.updatedAt.getTime()]);
            resolve();
          }, Math.random() * 100);
        });
        promises.push(promise);
      }

      await Promise.all(promises);

      // Verify all users were created
      const userCount = databaseService.sqlite.get(`
        SELECT COUNT(*) as count FROM users WHERE id LIKE 'concurrent-user-%'
      `);
      expect(userCount.count).toBe(10);
    });
  });

  describe('Error Handling and Recovery', () => {
    it('should handle database errors gracefully', async () => {
      // Test invalid SQL
      expect(() => {
        databaseService.sqlite.run('INVALID SQL SYNTAX');
      }).toThrow();

      // Test constraint violations
      const user = new UserModel('user-1', 'test@example.com', 'Test User');
      databaseService.sqlite.run(`
        INSERT INTO users (id, email, name, role, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `, [user.id, user.email, user.name, user.role, user.createdAt.getTime(), user.updatedAt.getTime()]);

      // Try to insert duplicate user
      expect(() => {
        databaseService.sqlite.run(`
          INSERT INTO users (id, email, name, role, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?)
        `, [user.id, user.email, user.name, user.role, user.createdAt.getTime(), user.updatedAt.getTime()]);
      }).toThrow();
    });

    it('should handle migration errors gracefully', async () => {
      // Test rollback functionality
      const currentVersion = databaseService.sqlite.get(`
        SELECT version FROM schema_versions ORDER BY version DESC LIMIT 1
      `);

      expect(currentVersion).toBeDefined();
      expect(currentVersion.version).toBe('1.0.0');

      // Test rollback to previous version
      await databaseService.rollback.rollback('0.0.0');

      // Verify tables were dropped
      const tables = databaseService.sqlite.all(`
        SELECT name FROM sqlite_master
        WHERE type='table' AND name NOT LIKE 'sqlite_%'
        ORDER BY name
      `);

      const tableNames = tables.map((t: any) => t.name);
      expect(tableNames).not.toContain('users');
      expect(tableNames).not.toContain('workspaces');
      expect(tableNames).not.toContain('conversations');
      expect(tableNames).not.toContain('messages');
    });
  });

  describe('Data Integrity and Consistency', () => {
    it('should maintain referential integrity', async () => {
      // Create user
      const user = new UserModel('user-1', 'test@example.com', 'Test User');
      databaseService.sqlite.run(`
        INSERT INTO users (id, email, name, role, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `, [user.id, user.email, user.name, user.role, user.createdAt.getTime(), user.updatedAt.getTime()]);

      // Create workspace
      const workspace = new WorkspaceModel('workspace-1', user.id, 'Test Workspace');
      databaseService.sqlite.run(`
        INSERT INTO workspaces (id, user_id, name, settings, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `, [workspace.id, workspace.userId, workspace.name, JSON.stringify(workspace.settings), workspace.createdAt.getTime(), workspace.updatedAt.getTime()]);

      // Create conversation
      const conversation = new ConversationModel('conv-1', workspace.id, 'Test Conversation');
      databaseService.sqlite.run(`
        INSERT INTO conversations (id, workspace_id, title, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?)
      `, [conversation.id, conversation.workspaceId, conversation.title, conversation.createdAt.getTime(), conversation.updatedAt.getTime()]);

      // Create message
      const message = new MessageModel('msg-1', conversation.id, 'user', 'Hello, world!');
      databaseService.sqlite.run(`
        INSERT INTO messages (id, conversation_id, role, content, created_at)
        VALUES (?, ?, ?, ?, ?)
      `, [message.id, message.conversationId, message.role, message.content, message.createdAt.getTime()]);

      // Test cascade delete
      databaseService.sqlite.run(`
        DELETE FROM users WHERE id = ?
      `, [user.id]);

      // Verify cascade delete worked
      const remainingWorkspace = databaseService.sqlite.get(`
        SELECT * FROM workspaces WHERE id = ?
      `, [workspace.id]);
      expect(remainingWorkspace).toBeUndefined();

      const remainingConversation = databaseService.sqlite.get(`
        SELECT * FROM conversations WHERE id = ?
      `, [conversation.id]);
      expect(remainingConversation).toBeUndefined();

      const remainingMessage = databaseService.sqlite.get(`
        SELECT * FROM messages WHERE id = ?
      `, [message.id]);
      expect(remainingMessage).toBeUndefined();
    });

    it('should maintain data consistency across operations', async () => {
      // Create user and workspace
      const user = new UserModel('user-1', 'test@example.com', 'Test User');
      databaseService.sqlite.run(`
        INSERT INTO users (id, email, name, role, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `, [user.id, user.email, user.name, user.role, user.createdAt.getTime(), user.updatedAt.getTime()]);

      const workspace = new WorkspaceModel('workspace-1', user.id, 'Test Workspace');
      databaseService.sqlite.run(`
        INSERT INTO workspaces (id, user_id, name, settings, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `, [workspace.id, workspace.userId, workspace.name, JSON.stringify(workspace.settings), workspace.createdAt.getTime(), workspace.updatedAt.getTime()]);

      // Test transaction rollback
      expect(() => {
        databaseService.sqlite.transaction((db) => {
          db.prepare('INSERT INTO workspaces (id, user_id, name, settings, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)').run('workspace-2', user.id, 'Another Workspace', '{}', Date.now(), Date.now());
          // This will cause an error due to invalid SQL
          db.prepare('INVALID SQL SYNTAX').run();
        });
      }).toThrow();

      // Verify transaction was rolled back
      const workspaceCount = databaseService.sqlite.get(`
        SELECT COUNT(*) as count FROM workspaces
      `);
      expect(workspaceCount.count).toBe(1); // Only the original workspace should exist
    });
  });
});
