import { app } from 'electron';
import { existsSync, mkdirSync } from 'fs';
import { join } from 'path';
import lancedb from 'vectordb';

export interface LanceDBConfig {
  databasePath: string;
  maxConnections: number;
  timeout: number;
}

export interface DocumentEmbedding {
  id: string;
  chunk_id: string;
  document_id: string;
  stack_id: string;
  text: string;
  embedding: number[];
  metadata: {
    filename: string;
    page?: number;
    section?: string;
    start_char?: number;
    end_char?: number;
  };
  created_at: number;
}

export class LanceDBConnection {
  private db: lancedb.Connection | null = null;
  private config: LanceDBConfig;

  constructor(config?: Partial<LanceDBConfig>) {
    this.config = {
      databasePath: config?.databasePath || this.getDefaultDatabasePath(),
      maxConnections: config?.maxConnections ?? 10,
      timeout: config?.timeout ?? 5000,
    };
  }

  private getDefaultDatabasePath(): string {
    const userDataPath = app?.getPath('userData') || process.cwd();
    const dbDir = join(userDataPath, 'data', 'lancedb');

    if (!existsSync(dbDir)) {
      mkdirSync(dbDir, { recursive: true });
    }

    return dbDir;
  }

  async connect(): Promise<lancedb.Connection> {
    if (this.db) {
      return this.db;
    }

    try {
      this.db = await lancedb.connect(this.config.databasePath);
      return this.db;
    } catch (error) {
      throw new Error(`Failed to connect to LanceDB: ${error}`);
    }
  }

  async disconnect(): Promise<void> {
    if (this.db) {
      await this.db.close();
      this.db = null;
    }
  }

  async createTable(name: string, schema: any): Promise<lancedb.Table> {
    const db = await this.connect();
    try {
      return await db.createTable(name, schema);
    } catch (error) {
      throw new Error(`Failed to create table ${name}: ${error}`);
    }
  }

  async getTable(name: string): Promise<lancedb.Table> {
    const db = await this.connect();
    try {
      return await db.openTable(name);
    } catch (error) {
      throw new Error(`Failed to open table ${name}: ${error}`);
    }
  }

  async listTables(): Promise<string[]> {
    const db = await this.connect();
    try {
      return await db.tableNames();
    } catch (error) {
      throw new Error(`Failed to list tables: ${error}`);
    }
  }

  async dropTable(name: string): Promise<void> {
    const db = await this.connect();
    try {
      await db.dropTable(name);
    } catch (error) {
      throw new Error(`Failed to drop table ${name}: ${error}`);
    }
  }

  async tableExists(name: string): Promise<boolean> {
    try {
      const tables = await this.listTables();
      return tables.includes(name);
    } catch (error) {
      return false;
    }
  }

  getConnection(): lancedb.Connection | null {
    return this.db;
  }

  isConnected(): boolean {
    return this.db !== null;
  }
}

// Singleton instance
let lancedbConnection: LanceDBConnection | null = null;

export function getLanceDBConnection(): LanceDBConnection {
  if (!lancedbConnection) {
    lancedbConnection = new LanceDBConnection();
  }
  return lancedbConnection;
}

export function closeLanceDBConnection(): Promise<void> {
  if (lancedbConnection) {
    return lancedbConnection.disconnect();
  }
  return Promise.resolve();
}
