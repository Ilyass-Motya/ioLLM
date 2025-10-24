export const version = '1.0.0';
export const name = 'Initial Schema';
export const description = 'Create initial database schema with all core tables';

export const up = `
-- Users table
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  role TEXT CHECK(role IN ('admin', 'member', 'viewer')) DEFAULT 'member',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

-- Workspaces table
CREATE TABLE workspaces (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(id),
  name TEXT NOT NULL,
  icon TEXT,
  color TEXT,
  settings JSON,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

-- Conversations table
CREATE TABLE conversations (
  id TEXT PRIMARY KEY,
  workspace_id TEXT REFERENCES workspaces(id) ON DELETE CASCADE,
  title TEXT,
  persona_id TEXT REFERENCES personas(id),
  parent_conversation_id TEXT REFERENCES conversations(id),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

-- Messages table
CREATE TABLE messages (
  id TEXT PRIMARY KEY,
  conversation_id TEXT REFERENCES conversations(id) ON DELETE CASCADE,
  role TEXT CHECK(role IN ('user', 'assistant', 'system', 'tool')) NOT NULL,
  content TEXT NOT NULL,
  model TEXT,
  tokens_input INTEGER,
  tokens_output INTEGER,
  cost_usd REAL,
  metadata JSON,
  created_at INTEGER NOT NULL
);

-- Personas table
CREATE TABLE personas (
  id TEXT PRIMARY KEY,
  workspace_id TEXT REFERENCES workspaces(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  avatar TEXT,
  system_prompt TEXT NOT NULL,
  model TEXT,
  settings JSON,
  knowledge_stack_ids JSON,
  mcp_toolkit_ids JSON,
  is_builtin BOOLEAN DEFAULT 0,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

-- Knowledge Stacks table
CREATE TABLE knowledge_stacks (
  id TEXT PRIMARY KEY,
  workspace_id TEXT REFERENCES workspaces(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  embedding_model TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

-- Documents table
CREATE TABLE documents (
  id TEXT PRIMARY KEY,
  stack_id TEXT REFERENCES knowledge_stacks(id) ON DELETE CASCADE,
  filename TEXT NOT NULL,
  file_type TEXT,
  file_size INTEGER,
  file_path TEXT,
  status TEXT CHECK(status IN ('pending', 'processing', 'completed', 'failed')) DEFAULT 'pending',
  chunk_count INTEGER DEFAULT 0,
  metadata JSON,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

-- Document Chunks table
CREATE TABLE document_chunks (
  id TEXT PRIMARY KEY,
  document_id TEXT REFERENCES documents(id) ON DELETE CASCADE,
  chunk_index INTEGER NOT NULL,
  text TEXT NOT NULL,
  metadata JSON,
  created_at INTEGER NOT NULL
);

-- MCP Servers table
CREATE TABLE mcp_servers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT CHECK(type IN ('builtin', 'custom')),
  config JSON,
  enabled BOOLEAN DEFAULT 1,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

-- Plugins table
CREATE TABLE plugins (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  version TEXT NOT NULL,
  author TEXT,
  enabled BOOLEAN DEFAULT 1,
  config JSON,
  installed_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

-- Settings table
CREATE TABLE settings (
  key TEXT PRIMARY KEY,
  value JSON NOT NULL,
  updated_at INTEGER NOT NULL
);

-- API Keys table
CREATE TABLE api_keys (
  id TEXT PRIMARY KEY,
  provider TEXT NOT NULL,
  encrypted_key TEXT NOT NULL,
  nickname TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

-- Create indexes for performance
CREATE INDEX idx_conversations_workspace ON conversations(workspace_id);
CREATE INDEX idx_messages_conversation ON messages(conversation_id);
CREATE INDEX idx_messages_created_at ON messages(created_at);
CREATE INDEX idx_documents_stack ON documents(stack_id);
CREATE INDEX idx_chunks_document ON document_chunks(document_id);
CREATE INDEX idx_personas_workspace ON personas(workspace_id);
CREATE INDEX idx_stacks_workspace ON knowledge_stacks(workspace_id);
`;

export const down = `
-- Drop indexes
DROP INDEX IF EXISTS idx_conversations_workspace;
DROP INDEX IF EXISTS idx_messages_conversation;
DROP INDEX IF EXISTS idx_messages_created_at;
DROP INDEX IF EXISTS idx_documents_stack;
DROP INDEX IF EXISTS idx_chunks_document;
DROP INDEX IF EXISTS idx_personas_workspace;
DROP INDEX IF EXISTS idx_stacks_workspace;

-- Drop tables in reverse order
DROP TABLE IF EXISTS api_keys;
DROP TABLE IF EXISTS settings;
DROP TABLE IF EXISTS plugins;
DROP TABLE IF EXISTS mcp_servers;
DROP TABLE IF EXISTS document_chunks;
DROP TABLE IF EXISTS documents;
DROP TABLE IF EXISTS knowledge_stacks;
DROP TABLE IF EXISTS personas;
DROP TABLE IF EXISTS messages;
DROP TABLE IF EXISTS conversations;
DROP TABLE IF EXISTS workspaces;
DROP TABLE IF EXISTS users;
`;
