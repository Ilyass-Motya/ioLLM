import { describe, expect, it } from 'vitest';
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

describe('Database Models', () => {
  describe('UserModel', () => {
    it('should create user with required fields', () => {
      const user = new UserModel('user-1', 'test@example.com', 'Test User');

      expect(user.id).toBe('user-1');
      expect(user.email).toBe('test@example.com');
      expect(user.name).toBe('Test User');
      expect(user.role).toBe('member');
      expect(user.createdAt).toBeInstanceOf(Date);
      expect(user.updatedAt).toBeInstanceOf(Date);
    });

    it('should create user with all fields', () => {
      const user = new UserModel(
        'user-1',
        'test@example.com',
        'Test User',
        'admin',
        new Date('2023-01-01'),
        new Date('2023-01-02')
      );

      expect(user.role).toBe('admin');
      expect(user.createdAt).toEqual(new Date('2023-01-01'));
      expect(user.updatedAt).toEqual(new Date('2023-01-02'));
    });

    it('should validate email format', () => {
      expect(() => {
        new UserModel('user-1', 'invalid-email', 'Test User');
      }).toThrow('Invalid email format');
    });

    it('should validate role', () => {
      expect(() => {
        new UserModel('user-1', 'test@example.com', 'Test User', 'invalid-role' as any);
      }).toThrow('Invalid role');
    });

    it('should update user', () => {
      const user = new UserModel('user-1', 'test@example.com', 'Test User');
      const originalUpdatedAt = user.updatedAt;

      user.update({ name: 'Updated Name', role: 'admin' });

      expect(user.name).toBe('Updated Name');
      expect(user.role).toBe('admin');
      expect(user.updatedAt.getTime()).toBeGreaterThan(originalUpdatedAt.getTime());
    });

    it('should convert to JSON', () => {
      const user = new UserModel('user-1', 'test@example.com', 'Test User');
      const json = user.toJSON();

      expect(json.id).toBe('user-1');
      expect(json.email).toBe('test@example.com');
      expect(json.name).toBe('Test User');
      expect(json.role).toBe('member');
    });
  });

  describe('WorkspaceModel', () => {
    it('should create workspace with required fields', () => {
      const workspace = new WorkspaceModel('workspace-1', 'user-1', 'Test Workspace');

      expect(workspace.id).toBe('workspace-1');
      expect(workspace.userId).toBe('user-1');
      expect(workspace.name).toBe('Test Workspace');
      expect(workspace.settings).toEqual({});
      expect(workspace.createdAt).toBeInstanceOf(Date);
      expect(workspace.updatedAt).toBeInstanceOf(Date);
    });

    it('should create workspace with all fields', () => {
      const workspace = new WorkspaceModel(
        'workspace-1',
        'user-1',
        'Test Workspace',
        'icon.png',
        '#FF0000',
        { theme: 'dark' },
        new Date('2023-01-01'),
        new Date('2023-01-02')
      );

      expect(workspace.icon).toBe('icon.png');
      expect(workspace.color).toBe('#FF0000');
      expect(workspace.settings).toEqual({ theme: 'dark' });
    });

    it('should update workspace', () => {
      const workspace = new WorkspaceModel('workspace-1', 'user-1', 'Test Workspace');
      const originalUpdatedAt = workspace.updatedAt;

      workspace.update({ name: 'Updated Workspace', color: '#00FF00' });

      expect(workspace.name).toBe('Updated Workspace');
      expect(workspace.color).toBe('#00FF00');
      expect(workspace.updatedAt.getTime()).toBeGreaterThan(originalUpdatedAt.getTime());
    });
  });

  describe('ConversationModel', () => {
    it('should create conversation with required fields', () => {
      const conversation = new ConversationModel('conv-1', 'workspace-1');

      expect(conversation.id).toBe('conv-1');
      expect(conversation.workspaceId).toBe('workspace-1');
      expect(conversation.title).toBeNull();
      expect(conversation.personaId).toBeNull();
      expect(conversation.parentConversationId).toBeNull();
      expect(conversation.createdAt).toBeInstanceOf(Date);
      expect(conversation.updatedAt).toBeInstanceOf(Date);
    });

    it('should create conversation with all fields', () => {
      const conversation = new ConversationModel(
        'conv-1',
        'workspace-1',
        'Test Conversation',
        'persona-1',
        'parent-conv-1',
        new Date('2023-01-01'),
        new Date('2023-01-02')
      );

      expect(conversation.title).toBe('Test Conversation');
      expect(conversation.personaId).toBe('persona-1');
      expect(conversation.parentConversationId).toBe('parent-conv-1');
    });

    it('should update conversation', () => {
      const conversation = new ConversationModel('conv-1', 'workspace-1');
      const originalUpdatedAt = conversation.updatedAt;

      conversation.update({ title: 'Updated Title', personaId: 'persona-2' });

      expect(conversation.title).toBe('Updated Title');
      expect(conversation.personaId).toBe('persona-2');
      expect(conversation.updatedAt.getTime()).toBeGreaterThan(originalUpdatedAt.getTime());
    });
  });

  describe('MessageModel', () => {
    it('should create message with required fields', () => {
      const message = new MessageModel('msg-1', 'conv-1', 'user', 'Hello, world!');

      expect(message.id).toBe('msg-1');
      expect(message.conversationId).toBe('conv-1');
      expect(message.role).toBe('user');
      expect(message.content).toBe('Hello, world!');
      expect(message.model).toBeNull();
      expect(message.tokensInput).toBeNull();
      expect(message.tokensOutput).toBeNull();
      expect(message.costUsd).toBeNull();
      expect(message.metadata).toEqual({});
      expect(message.createdAt).toBeInstanceOf(Date);
    });

    it('should create message with all fields', () => {
      const message = new MessageModel(
        'msg-1',
        'conv-1',
        'assistant',
        'Hello, world!',
        'gpt-4',
        100,
        50,
        0.01,
        { source: 'api' },
        new Date('2023-01-01')
      );

      expect(message.model).toBe('gpt-4');
      expect(message.tokensInput).toBe(100);
      expect(message.tokensOutput).toBe(50);
      expect(message.costUsd).toBe(0.01);
      expect(message.metadata).toEqual({ source: 'api' });
    });

    it('should validate role', () => {
      expect(() => {
        new MessageModel('msg-1', 'conv-1', 'invalid-role' as any, 'Hello, world!');
      }).toThrow('Invalid role');
    });

    it('should update message', () => {
      const message = new MessageModel('msg-1', 'conv-1', 'user', 'Hello, world!');

      message.update({ content: 'Updated content', model: 'gpt-4' });

      expect(message.content).toBe('Updated content');
      expect(message.model).toBe('gpt-4');
    });
  });

  describe('PersonaModel', () => {
    it('should create persona with required fields', () => {
      const persona = new PersonaModel('persona-1', 'workspace-1', 'Test Persona', 'You are a helpful assistant.');

      expect(persona.id).toBe('persona-1');
      expect(persona.workspaceId).toBe('workspace-1');
      expect(persona.name).toBe('Test Persona');
      expect(persona.systemPrompt).toBe('You are a helpful assistant.');
      expect(persona.model).toBeNull();
      expect(persona.settings).toEqual({});
      expect(persona.knowledgeStackIds).toEqual([]);
      expect(persona.mcpToolkitIds).toEqual([]);
      expect(persona.isBuiltin).toBe(false);
      expect(persona.createdAt).toBeInstanceOf(Date);
      expect(persona.updatedAt).toBeInstanceOf(Date);
    });

    it('should create persona with all fields', () => {
      const persona = new PersonaModel(
        'persona-1',
        'workspace-1',
        'Test Persona',
        'You are a helpful assistant.',
        'avatar.png',
        'gpt-4',
        { temperature: 0.7 },
        ['stack-1', 'stack-2'],
        ['toolkit-1'],
        true,
        new Date('2023-01-01'),
        new Date('2023-01-02')
      );

      expect(persona.avatar).toBe('avatar.png');
      expect(persona.model).toBe('gpt-4');
      expect(persona.settings).toEqual({ temperature: 0.7 });
      expect(persona.knowledgeStackIds).toEqual(['stack-1', 'stack-2']);
      expect(persona.mcpToolkitIds).toEqual(['toolkit-1']);
      expect(persona.isBuiltin).toBe(true);
    });

    it('should update persona', () => {
      const persona = new PersonaModel('persona-1', 'workspace-1', 'Test Persona', 'You are a helpful assistant.');
      const originalUpdatedAt = persona.updatedAt;

      persona.update({ name: 'Updated Persona', systemPrompt: 'Updated prompt' });

      expect(persona.name).toBe('Updated Persona');
      expect(persona.systemPrompt).toBe('Updated prompt');
      expect(persona.updatedAt.getTime()).toBeGreaterThan(originalUpdatedAt.getTime());
    });
  });

  describe('KnowledgeStackModel', () => {
    it('should create knowledge stack with required fields', () => {
      const stack = new KnowledgeStackModel('stack-1', 'workspace-1', 'Test Stack');

      expect(stack.id).toBe('stack-1');
      expect(stack.workspaceId).toBe('workspace-1');
      expect(stack.name).toBe('Test Stack');
      expect(stack.description).toBeNull();
      expect(stack.embeddingModel).toBeNull();
      expect(stack.createdAt).toBeInstanceOf(Date);
      expect(stack.updatedAt).toBeInstanceOf(Date);
    });

    it('should create knowledge stack with all fields', () => {
      const stack = new KnowledgeStackModel(
        'stack-1',
        'workspace-1',
        'Test Stack',
        'A test knowledge stack',
        'text-embedding-ada-002',
        new Date('2023-01-01'),
        new Date('2023-01-02')
      );

      expect(stack.description).toBe('A test knowledge stack');
      expect(stack.embeddingModel).toBe('text-embedding-ada-002');
    });

    it('should update knowledge stack', () => {
      const stack = new KnowledgeStackModel('stack-1', 'workspace-1', 'Test Stack');
      const originalUpdatedAt = stack.updatedAt;

      stack.update({ name: 'Updated Stack', description: 'Updated description' });

      expect(stack.name).toBe('Updated Stack');
      expect(stack.description).toBe('Updated description');
      expect(stack.updatedAt.getTime()).toBeGreaterThan(originalUpdatedAt.getTime());
    });
  });

  describe('DocumentModel', () => {
    it('should create document with required fields', () => {
      const document = new DocumentModel('doc-1', 'stack-1', 'test.pdf');

      expect(document.id).toBe('doc-1');
      expect(document.stackId).toBe('stack-1');
      expect(document.filename).toBe('test.pdf');
      expect(document.fileType).toBeNull();
      expect(document.fileSize).toBeNull();
      expect(document.filePath).toBeNull();
      expect(document.status).toBe('pending');
      expect(document.chunkCount).toBe(0);
      expect(document.metadata).toEqual({});
      expect(document.createdAt).toBeInstanceOf(Date);
      expect(document.updatedAt).toBeInstanceOf(Date);
    });

    it('should create document with all fields', () => {
      const document = new DocumentModel(
        'doc-1',
        'stack-1',
        'test.pdf',
        'application/pdf',
        1024,
        '/path/to/test.pdf',
        'completed',
        5,
        { author: 'Test Author' },
        new Date('2023-01-01'),
        new Date('2023-01-02')
      );

      expect(document.fileType).toBe('application/pdf');
      expect(document.fileSize).toBe(1024);
      expect(document.filePath).toBe('/path/to/test.pdf');
      expect(document.status).toBe('completed');
      expect(document.chunkCount).toBe(5);
      expect(document.metadata).toEqual({ author: 'Test Author' });
    });

    it('should validate status', () => {
      expect(() => {
        new DocumentModel('doc-1', 'stack-1', 'test.pdf', null, null, null, 'invalid-status' as any);
      }).toThrow('Invalid status');
    });

    it('should update document', () => {
      const document = new DocumentModel('doc-1', 'stack-1', 'test.pdf');
      const originalUpdatedAt = document.updatedAt;

      document.update({ status: 'completed', chunkCount: 5 });

      expect(document.status).toBe('completed');
      expect(document.chunkCount).toBe(5);
      expect(document.updatedAt.getTime()).toBeGreaterThan(originalUpdatedAt.getTime());
    });
  });

  describe('DocumentChunkModel', () => {
    it('should create document chunk with required fields', () => {
      const chunk = new DocumentChunkModel('chunk-1', 'doc-1', 0, 'This is a test chunk.');

      expect(chunk.id).toBe('chunk-1');
      expect(chunk.documentId).toBe('doc-1');
      expect(chunk.chunkIndex).toBe(0);
      expect(chunk.text).toBe('This is a test chunk.');
      expect(chunk.metadata).toEqual({});
      expect(chunk.createdAt).toBeInstanceOf(Date);
    });

    it('should create document chunk with all fields', () => {
      const chunk = new DocumentChunkModel(
        'chunk-1',
        'doc-1',
        0,
        'This is a test chunk.',
        { page: 1, section: 'introduction' },
        new Date('2023-01-01')
      );

      expect(chunk.metadata).toEqual({ page: 1, section: 'introduction' });
    });

    it('should update document chunk', () => {
      const chunk = new DocumentChunkModel('chunk-1', 'doc-1', 0, 'This is a test chunk.');

      chunk.update({ text: 'Updated chunk text' });

      expect(chunk.text).toBe('Updated chunk text');
    });
  });

  describe('MCPServerModel', () => {
    it('should create MCP server with required fields', () => {
      const server = new MCPServerModel('server-1', 'Test Server', 'builtin');

      expect(server.id).toBe('server-1');
      expect(server.name).toBe('Test Server');
      expect(server.type).toBe('builtin');
      expect(server.config).toEqual({});
      expect(server.enabled).toBe(true);
      expect(server.createdAt).toBeInstanceOf(Date);
      expect(server.updatedAt).toBeInstanceOf(Date);
    });

    it('should create MCP server with all fields', () => {
      const server = new MCPServerModel(
        'server-1',
        'Test Server',
        'custom',
        { endpoint: 'http://localhost:3000' },
        false,
        new Date('2023-01-01'),
        new Date('2023-01-02')
      );

      expect(server.type).toBe('custom');
      expect(server.config).toEqual({ endpoint: 'http://localhost:3000' });
      expect(server.enabled).toBe(false);
    });

    it('should validate type', () => {
      expect(() => {
        new MCPServerModel('server-1', 'Test Server', 'invalid-type' as any);
      }).toThrow('Invalid type');
    });

    it('should update MCP server', () => {
      const server = new MCPServerModel('server-1', 'Test Server', 'builtin');
      const originalUpdatedAt = server.updatedAt;

      server.update({ name: 'Updated Server', enabled: false });

      expect(server.name).toBe('Updated Server');
      expect(server.enabled).toBe(false);
      expect(server.updatedAt.getTime()).toBeGreaterThan(originalUpdatedAt.getTime());
    });
  });

  describe('PluginModel', () => {
    it('should create plugin with required fields', () => {
      const plugin = new PluginModel('plugin-1', 'Test Plugin', '1.0.0');

      expect(plugin.id).toBe('plugin-1');
      expect(plugin.name).toBe('Test Plugin');
      expect(plugin.version).toBe('1.0.0');
      expect(plugin.author).toBeNull();
      expect(plugin.enabled).toBe(true);
      expect(plugin.config).toEqual({});
      expect(plugin.installedAt).toBeInstanceOf(Date);
      expect(plugin.updatedAt).toBeInstanceOf(Date);
    });

    it('should create plugin with all fields', () => {
      const plugin = new PluginModel(
        'plugin-1',
        'Test Plugin',
        '1.0.0',
        'Test Author',
        false,
        { setting1: 'value1' },
        new Date('2023-01-01'),
        new Date('2023-01-02')
      );

      expect(plugin.author).toBe('Test Author');
      expect(plugin.enabled).toBe(false);
      expect(plugin.config).toEqual({ setting1: 'value1' });
    });

    it('should update plugin', () => {
      const plugin = new PluginModel('plugin-1', 'Test Plugin', '1.0.0');
      const originalUpdatedAt = plugin.updatedAt;

      plugin.update({ version: '2.0.0', enabled: false });

      expect(plugin.version).toBe('2.0.0');
      expect(plugin.enabled).toBe(false);
      expect(plugin.updatedAt.getTime()).toBeGreaterThan(originalUpdatedAt.getTime());
    });
  });

  describe('SettingModel', () => {
    it('should create setting with required fields', () => {
      const setting = new SettingModel('theme', 'dark');

      expect(setting.key).toBe('theme');
      expect(setting.value).toBe('dark');
      expect(setting.updatedAt).toBeInstanceOf(Date);
    });

    it('should create setting with all fields', () => {
      const setting = new SettingModel('theme', 'dark', new Date('2023-01-01'));

      expect(setting.updatedAt).toEqual(new Date('2023-01-01'));
    });

    it('should update setting', () => {
      const setting = new SettingModel('theme', 'dark');
      const originalUpdatedAt = setting.updatedAt;

      setting.update('light');

      expect(setting.value).toBe('light');
      expect(setting.updatedAt.getTime()).toBeGreaterThan(originalUpdatedAt.getTime());
    });
  });

  describe('APIKeyModel', () => {
    it('should create API key with required fields', () => {
      const apiKey = new APIKeyModel('key-1', 'openai', 'encrypted-key');

      expect(apiKey.id).toBe('key-1');
      expect(apiKey.provider).toBe('openai');
      expect(apiKey.encryptedKey).toBe('encrypted-key');
      expect(apiKey.nickname).toBeNull();
      expect(apiKey.createdAt).toBeInstanceOf(Date);
      expect(apiKey.updatedAt).toBeInstanceOf(Date);
    });

    it('should create API key with all fields', () => {
      const apiKey = new APIKeyModel(
        'key-1',
        'openai',
        'encrypted-key',
        'My OpenAI Key',
        new Date('2023-01-01'),
        new Date('2023-01-02')
      );

      expect(apiKey.nickname).toBe('My OpenAI Key');
    });

    it('should update API key', () => {
      const apiKey = new APIKeyModel('key-1', 'openai', 'encrypted-key');
      const originalUpdatedAt = apiKey.updatedAt;

      apiKey.update({ nickname: 'Updated Key', encryptedKey: 'new-encrypted-key' });

      expect(apiKey.nickname).toBe('Updated Key');
      expect(apiKey.encryptedKey).toBe('new-encrypted-key');
      expect(apiKey.updatedAt.getTime()).toBeGreaterThan(originalUpdatedAt.getTime());
    });
  });

  describe('DocumentEmbeddingModel', () => {
    it('should create document embedding with required fields', () => {
      const embedding = new DocumentEmbeddingModel(
        'embedding-1',
        'chunk-1',
        'document-1',
        'stack-1',
        'This is a test document chunk.',
        [0.1, 0.2, 0.3, 0.4, 0.5]
      );

      expect(embedding.id).toBe('embedding-1');
      expect(embedding.chunkId).toBe('chunk-1');
      expect(embedding.documentId).toBe('document-1');
      expect(embedding.stackId).toBe('stack-1');
      expect(embedding.text).toBe('This is a test document chunk.');
      expect(embedding.embedding).toEqual([0.1, 0.2, 0.3, 0.4, 0.5]);
      expect(embedding.metadata).toEqual({});
      expect(embedding.createdAt).toBeInstanceOf(Date);
    });

    it('should create document embedding with all fields', () => {
      const embedding = new DocumentEmbeddingModel(
        'embedding-1',
        'chunk-1',
        'document-1',
        'stack-1',
        'This is a test document chunk.',
        [0.1, 0.2, 0.3, 0.4, 0.5],
        { filename: 'test.pdf', page: 1 },
        new Date('2023-01-01')
      );

      expect(embedding.metadata).toEqual({ filename: 'test.pdf', page: 1 });
    });

    it('should get embedding dimensions', () => {
      const embedding = new DocumentEmbeddingModel(
        'embedding-1',
        'chunk-1',
        'document-1',
        'stack-1',
        'Test text',
        [0.1, 0.2, 0.3, 0.4, 0.5]
      );

      expect(embedding.getEmbeddingDimensions()).toBe(5);
    });

    it('should get text length', () => {
      const embedding = new DocumentEmbeddingModel(
        'embedding-1',
        'chunk-1',
        'document-1',
        'stack-1',
        'This is a test sentence.',
        [0.1, 0.2, 0.3, 0.4, 0.5]
      );

      expect(embedding.getTextLength()).toBe(26);
    });

    it('should get word count', () => {
      const embedding = new DocumentEmbeddingModel(
        'embedding-1',
        'chunk-1',
        'document-1',
        'stack-1',
        'This is a test sentence with multiple words.',
        [0.1, 0.2, 0.3, 0.4, 0.5]
      );

      expect(embedding.getWordCount()).toBe(8);
    });

    it('should manage tags', () => {
      const embedding = new DocumentEmbeddingModel(
        'embedding-1',
        'chunk-1',
        'document-1',
        'stack-1',
        'Test text',
        [0.1, 0.2, 0.3, 0.4, 0.5]
      );

      embedding.addTag('important');
      embedding.addTag('technical');

      expect(embedding.hasTag('important')).toBe(true);
      expect(embedding.hasTag('technical')).toBe(true);
      expect(embedding.hasTag('irrelevant')).toBe(false);

      embedding.removeTag('technical');
      expect(embedding.hasTag('technical')).toBe(false);
    });

    it('should manage metadata', () => {
      const embedding = new DocumentEmbeddingModel(
        'embedding-1',
        'chunk-1',
        'document-1',
        'stack-1',
        'Test text',
        [0.1, 0.2, 0.3, 0.4, 0.5]
      );

      embedding.setMetadata('language', 'en');
      expect(embedding.getMetadata('language')).toBe('en');

      expect(embedding.hasMetadata('language')).toBe(true);
      expect(embedding.hasMetadata('author')).toBe(false);
    });
  });
});
