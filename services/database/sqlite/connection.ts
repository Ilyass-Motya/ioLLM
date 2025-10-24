import Database from 'better-sqlite3';
import { app } from 'electron';
import { existsSync, mkdirSync } from 'fs';
import { join } from 'path';

export interface SQLiteConfig {
  databasePath: string;
  enableWAL: boolean;
  maxConnections: number;
  timeout: number;
}

export class SQLiteConnection {
  private db: Database.Database | null = null;
  private config: SQLiteConfig;

  constructor(config?: Partial<SQLiteConfig>) {
    this.config = {
      databasePath: config?.databasePath || this.getDefaultDatabasePath(),
      enableWAL: config?.enableWAL ?? true,
      maxConnections: config?.maxConnections ?? 10,
      timeout: config?.timeout ?? 5000,
    };
  }

  private getDefaultDatabasePath(): string {
    const userDataPath = app?.getPath('userData') || process.cwd();
    const dbDir = join(userDataPath, 'data');

    if (!existsSync(dbDir)) {
      mkdirSync(dbDir, { recursive: true });
    }

    return join(dbDir, 'iollm.db');
  }

  async connect(): Promise<Database.Database> {
    if (this.db) {
      return this.db;
    }

    try {
      this.db = new Database(this.config.databasePath, {
        verbose: process.env.NODE_ENV === 'development' ? console.log : undefined,
      });

      // Enable WAL mode for better concurrency
      if (this.config.enableWAL) {
        this.db.pragma('journal_mode = WAL');
      }

      // Set timeout for busy database
      this.db.pragma(`busy_timeout = ${this.config.timeout}`);

      // Enable foreign keys
      this.db.pragma('foreign_keys = ON');

      return this.db;
    } catch (error) {
      throw new Error(`Failed to connect to SQLite database: ${error}`);
    }
  }

  async disconnect(): Promise<void> {
    if (this.db) {
      this.db.close();
      this.db = null;
    }
  }

  async query(sql: string, params: any[] = []): Promise<any[]> {
    const db = await this.connect();
    try {
      const stmt = db.prepare(sql);
      return stmt.all(params);
    } catch (error) {
      throw new Error(`Query failed: ${error}`);
    }
  }

  async execute(sql: string, params: any[] = []): Promise<Database.RunResult> {
    const db = await this.connect();
    try {
      const stmt = db.prepare(sql);
      return stmt.run(params);
    } catch (error) {
      throw new Error(`Execute failed: ${error}`);
    }
  }

  async transaction<T>(callback: (db: Database.Database) => T): Promise<T> {
    const db = await this.connect();
    const transaction = db.transaction(callback);
    return transaction();
  }

  getDatabase(): Database.Database | null {
    return this.db;
  }

  isConnected(): boolean {
    return this.db !== null;
  }
}

// Singleton instance
let sqliteConnection: SQLiteConnection | null = null;

export function getSQLiteConnection(): SQLiteConnection {
  if (!sqliteConnection) {
    sqliteConnection = new SQLiteConnection();
  }
  return sqliteConnection;
}

export function closeSQLiteConnection(): Promise<void> {
  if (sqliteConnection) {
    return sqliteConnection.disconnect();
  }
  return Promise.resolve();
}
