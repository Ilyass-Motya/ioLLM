import { SQLiteConnection } from './connection';

export class SQLiteQueries {
  constructor(private connection: SQLiteConnection) { }

  // User operations
  async createUser(userData: {
    id: string;
    email: string;
    name?: string;
    role?: string;
  }): Promise<void> {
    await this.connection.execute(
      `INSERT INTO users (id, email, name, role, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        userData.id,
        userData.email,
        userData.name || null,
        userData.role || 'member',
        Date.now(),
        Date.now(),
      ]
    );
  }

  async getUserById(id: string): Promise<any> {
    const users = await this.connection.query(
      'SELECT * FROM users WHERE id = ?',
      [id]
    );
    return users[0] || null;
  }

  async getUserByEmail(email: string): Promise<any> {
    const users = await this.connection.query(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );
    return users[0] || null;
  }

  // Workspace operations
  async createWorkspace(workspaceData: {
    id: string;
    userId: string;
    name: string;
    icon?: string;
    color?: string;
    settings?: any;
  }): Promise<void> {
    await this.connection.execute(
      `INSERT INTO workspaces (id, user_id, name, icon, color, settings, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        workspaceData.id,
        workspaceData.userId,
        workspaceData.name,
        workspaceData.icon || null,
        workspaceData.color || null,
        JSON.stringify(workspaceData.settings || {}),
        Date.now(),
        Date.now(),
      ]
    );
  }

  async getWorkspacesByUserId(userId: string): Promise<any[]> {
    return await this.connection.query(
      'SELECT * FROM workspaces WHERE user_id = ? ORDER BY created_at DESC',
      [userId]
    );
  }

  async getWorkspaceById(id: string): Promise<any> {
    const workspaces = await this.connection.query(
      'SELECT * FROM workspaces WHERE id = ?',
      [id]
    );
    return workspaces[0] || null;
  }

  // Conversation operations
  async createConversation(conversationData: {
    id: string;
    workspaceId: string;
    title?: string;
    personaId?: string;
    parentConversationId?: string;
  }): Promise<void> {
    await this.connection.execute(
      `INSERT INTO conversations (id, workspace_id, title, persona_id, parent_conversation_id, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        conversationData.id,
        conversationData.workspaceId,
        conversationData.title || null,
        conversationData.personaId || null,
        conversationData.parentConversationId || null,
        Date.now(),
        Date.now(),
      ]
    );
  }

  async getConversationsByWorkspaceId(workspaceId: string): Promise<any[]> {
    return await this.connection.query(
      'SELECT * FROM conversations WHERE workspace_id = ? ORDER BY updated_at DESC',
      [workspaceId]
    );
  }

  // Message operations
  async createMessage(messageData: {
    id: string;
    conversationId: string;
    role: 'user' | 'assistant' | 'system' | 'tool';
    content: string;
    model?: string;
    tokensInput?: number;
    tokensOutput?: number;
    costUsd?: number;
    metadata?: any;
  }): Promise<void> {
    await this.connection.execute(
      `INSERT INTO messages (id, conversation_id, role, content, model, tokens_input, tokens_output, cost_usd, metadata, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        messageData.id,
        messageData.conversationId,
        messageData.role,
        messageData.content,
        messageData.model || null,
        messageData.tokensInput || null,
        messageData.tokensOutput || null,
        messageData.costUsd || null,
        JSON.stringify(messageData.metadata || {}),
        Date.now(),
      ]
    );
  }

  async getMessagesByConversationId(conversationId: string): Promise<any[]> {
    return await this.connection.query(
      'SELECT * FROM messages WHERE conversation_id = ? ORDER BY created_at ASC',
      [conversationId]
    );
  }

  // Persona operations
  async createPersona(personaData: {
    id: string;
    workspaceId: string;
    name: string;
    avatar?: string;
    systemPrompt: string;
    model?: string;
    settings?: any;
    knowledgeStackIds?: string[];
    mcpToolkitIds?: string[];
    isBuiltin?: boolean;
  }): Promise<void> {
    await this.connection.execute(
      `INSERT INTO personas (id, workspace_id, name, avatar, system_prompt, model, settings, knowledge_stack_ids, mcp_toolkit_ids, is_builtin, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        personaData.id,
        personaData.workspaceId,
        personaData.name,
        personaData.avatar || null,
        personaData.systemPrompt,
        personaData.model || null,
        JSON.stringify(personaData.settings || {}),
        JSON.stringify(personaData.knowledgeStackIds || []),
        JSON.stringify(personaData.mcpToolkitIds || []),
        personaData.isBuiltin ? 1 : 0,
        Date.now(),
        Date.now(),
      ]
    );
  }

  async getPersonasByWorkspaceId(workspaceId: string): Promise<any[]> {
    return await this.connection.query(
      'SELECT * FROM personas WHERE workspace_id = ? ORDER BY created_at DESC',
      [workspaceId]
    );
  }

  // Knowledge Stack operations
  async createKnowledgeStack(stackData: {
    id: string;
    workspaceId: string;
    name: string;
    description?: string;
    embeddingModel?: string;
  }): Promise<void> {
    await this.connection.execute(
      `INSERT INTO knowledge_stacks (id, workspace_id, name, description, embedding_model, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        stackData.id,
        stackData.workspaceId,
        stackData.name,
        stackData.description || null,
        stackData.embeddingModel || null,
        Date.now(),
        Date.now(),
      ]
    );
  }

  async getKnowledgeStacksByWorkspaceId(workspaceId: string): Promise<any[]> {
    return await this.connection.query(
      'SELECT * FROM knowledge_stacks WHERE workspace_id = ? ORDER BY created_at DESC',
      [workspaceId]
    );
  }

  // Document operations
  async createDocument(documentData: {
    id: string;
    stackId: string;
    filename: string;
    fileType?: string;
    fileSize?: number;
    filePath?: string;
    status?: string;
    chunkCount?: number;
    metadata?: any;
  }): Promise<void> {
    await this.connection.execute(
      `INSERT INTO documents (id, stack_id, filename, file_type, file_size, file_path, status, chunk_count, metadata, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        documentData.id,
        documentData.stackId,
        documentData.filename,
        documentData.fileType || null,
        documentData.fileSize || null,
        documentData.filePath || null,
        documentData.status || 'pending',
        documentData.chunkCount || 0,
        JSON.stringify(documentData.metadata || {}),
        Date.now(),
        Date.now(),
      ]
    );
  }

  async getDocumentsByStackId(stackId: string): Promise<any[]> {
    return await this.connection.query(
      'SELECT * FROM documents WHERE stack_id = ? ORDER BY created_at DESC',
      [stackId]
    );
  }

  // Settings operations
  async getSetting(key: string): Promise<any> {
    const settings = await this.connection.query(
      'SELECT value FROM settings WHERE key = ?',
      [key]
    );
    return settings[0] ? JSON.parse(settings[0].value) : null;
  }

  async setSetting(key: string, value: any): Promise<void> {
    await this.connection.execute(
      `INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES (?, ?, ?)`,
      [key, JSON.stringify(value), Date.now()]
    );
  }

  // API Key operations
  async createApiKey(keyData: {
    id: string;
    provider: string;
    encryptedKey: string;
    nickname?: string;
  }): Promise<void> {
    await this.connection.execute(
      `INSERT INTO api_keys (id, provider, encrypted_key, nickname, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        keyData.id,
        keyData.provider,
        keyData.encryptedKey,
        keyData.nickname || null,
        Date.now(),
        Date.now(),
      ]
    );
  }

  async getApiKeysByProvider(provider: string): Promise<any[]> {
    return await this.connection.query(
      'SELECT * FROM api_keys WHERE provider = ? ORDER BY created_at DESC',
      [provider]
    );
  }

  // Generic query methods
  async rawQuery(sql: string, params: any[] = []): Promise<any[]> {
    return await this.connection.query(sql, params);
  }

  async rawExecute(sql: string, params: any[] = []): Promise<any> {
    return await this.connection.execute(sql, params);
  }
}
