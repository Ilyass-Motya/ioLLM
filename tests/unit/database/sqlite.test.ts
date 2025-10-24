import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { MessageModel } from '../../../services/database/models/message';
import { PersonaModel } from '../../../services/database/models/persona';
import { WorkspaceModel } from '../../../services/database/models/workspace';
import { SQLiteConnection } from '../../../services/database/sqlite';
import { SQLiteQueries } from '../../../services/database/sqlite/queries';

describe('SQLite Database', () => {
  let connection: SQLiteConnection;
  let queries: SQLiteQueries;

  beforeEach(async () => {
    connection = new SQLiteConnection({
      databasePath: ':memory:', // Use in-memory database for tests
    });
    await connection.connect();
    queries = new SQLiteQueries(connection);
  });

  afterEach(async () => {
    await connection.disconnect();
  });

  describe('Connection', () => {
    it('should connect to database', async () => {
      expect(connection.isConnected()).toBe(true);
    });

    it('should execute queries', async () => {
      const result = await connection.query('SELECT 1 as test');
      expect(result).toEqual([{ test: 1 }]);
    });

    it('should handle transactions', async () => {
      await connection.transaction(async (db) => {
        const stmt = db.prepare('CREATE TABLE test (id INTEGER PRIMARY KEY, name TEXT)');
        stmt.run();

        const insertStmt = db.prepare('INSERT INTO test (name) VALUES (?)');
        insertStmt.run('test');
      });

      const result = await connection.query('SELECT * FROM test');
      expect(result).toEqual([{ id: 1, name: 'test' }]);
    });
  });

  describe('Workspace Operations', () => {
    it('should create workspace', async () => {
      const workspaceData = {
        id: 'workspace-1',
        userId: 'user-1',
        name: 'Test Workspace',
        icon: '🏠',
        color: '#ff0000',
        settings: { defaultModel: 'gpt-4' },
      };

      await queries.createWorkspace(workspaceData);
      const workspace = await queries.getWorkspaceById('workspace-1');

      expect(workspace).toBeDefined();
      expect(workspace.name).toBe('Test Workspace');
    });

    it('should get workspaces by user', async () => {
      // Create test workspaces
      await queries.createWorkspace({
        id: 'workspace-1',
        userId: 'user-1',
        name: 'Workspace 1',
      });

      await queries.createWorkspace({
        id: 'workspace-2',
        userId: 'user-1',
        name: 'Workspace 2',
      });

      const workspaces = await queries.getWorkspacesByUserId('user-1');
      expect(workspaces).toHaveLength(2);
    });
  });

  describe('Persona Operations', () => {
    it('should create persona', async () => {
      const personaData = {
        id: 'persona-1',
        workspaceId: 'workspace-1',
        name: 'Test Persona',
        systemPrompt: 'You are a helpful assistant.',
        model: 'gpt-4',
        settings: { temperature: 0.7 },
        knowledgeStackIds: ['stack-1'],
        mcpToolkitIds: ['filesystem'],
      };

      await queries.createPersona(personaData);
      const personas = await queries.getPersonasByWorkspaceId('workspace-1');

      expect(personas).toHaveLength(1);
      expect(personas[0].name).toBe('Test Persona');
    });
  });

  describe('Message Operations', () => {
    it('should create message', async () => {
      const messageData = {
        id: 'message-1',
        conversationId: 'conversation-1',
        role: 'user' as const,
        content: 'Hello, world!',
        model: 'gpt-4',
        tokensInput: 10,
        tokensOutput: 5,
        costUsd: 0.001,
        metadata: { timestamp: Date.now() },
      };

      await queries.createMessage(messageData);
      const messages = await queries.getMessagesByConversationId('conversation-1');

      expect(messages).toHaveLength(1);
      expect(messages[0].content).toBe('Hello, world!');
    });
  });

  describe('Settings Operations', () => {
    it('should set and get settings', async () => {
      const settings = { theme: 'dark', language: 'en' };
      await queries.setSetting('user_preferences', settings);

      const retrieved = await queries.getSetting('user_preferences');
      expect(retrieved).toEqual(settings);
    });
  });

  describe('API Key Operations', () => {
    it('should create and retrieve API keys', async () => {
      const keyData = {
        id: 'key-1',
        provider: 'openai',
        encryptedKey: 'encrypted-key-data',
        nickname: 'My OpenAI Key',
      };

      await queries.createApiKey(keyData);
      const keys = await queries.getApiKeysByProvider('openai');

      expect(keys).toHaveLength(1);
      expect(keys[0].provider).toBe('openai');
    });
  });
});

describe('Database Models', () => {
  describe('WorkspaceModel', () => {
    it('should create workspace model', () => {
      const workspace = new WorkspaceModel(
        'workspace-1',
        'user-1',
        'Test Workspace',
        '🏠',
        '#ff0000',
        { defaultModel: 'gpt-4' }
      );

      expect(workspace.id).toBe('workspace-1');
      expect(workspace.name).toBe('Test Workspace');
    });

    it('should update workspace', () => {
      const workspace = new WorkspaceModel('workspace-1', 'user-1', 'Test Workspace');

      workspace.update({
        name: 'Updated Workspace',
        settings: { theme: 'dark' },
      });

      expect(workspace.name).toBe('Updated Workspace');
      expect(workspace.settings.theme).toBe('dark');
    });
  });

  describe('PersonaModel', () => {
    it('should create persona model', () => {
      const persona = new PersonaModel(
        'persona-1',
        'workspace-1',
        'Test Persona',
        'You are a helpful assistant.',
        '👨‍💻',
        'gpt-4',
        { temperature: 0.7 },
        ['stack-1'],
        ['filesystem']
      );

      expect(persona.id).toBe('persona-1');
      expect(persona.name).toBe('Test Persona');
      expect(persona.knowledgeStackIds).toContain('stack-1');
    });

    it('should update persona', () => {
      const persona = new PersonaModel('persona-1', 'workspace-1', 'Test Persona', 'You are helpful.');

      persona.update({
        name: 'Updated Persona',
        settings: { temperature: 0.8 },
      });

      expect(persona.name).toBe('Updated Persona');
      expect(persona.settings.temperature).toBe(0.8);
    });
  });

  describe('MessageModel', () => {
    it('should create message model', () => {
      const message = new MessageModel(
        'message-1',
        'conversation-1',
        'user',
        'Hello, world!',
        'gpt-4',
        10,
        5,
        0.001
      );

      expect(message.id).toBe('message-1');
      expect(message.content).toBe('Hello, world!');
      expect(message.getTotalTokens()).toBe(15);
    });

    it('should add citations', () => {
      const message = new MessageModel('message-1', 'conversation-1', 'assistant', 'Response with citation');

      message.addCitation({
        chunkId: 'chunk-1',
        filename: 'document.pdf',
        page: 1,
        text: 'Cited text',
        confidence: 0.95,
      });

      expect(message.metadata.citations).toHaveLength(1);
      expect(message.metadata.citations![0].filename).toBe('document.pdf');
    });
  });
});
