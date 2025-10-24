import { join } from 'path';
import { LanceDBConnection, getLanceDBConnection } from './lancedb';
import { MigrationRunner } from './migrations';
import { SQLiteConnection, getSQLiteConnection } from './sqlite';

export interface DatabaseConfig {
  sqlite?: {
    databasePath?: string;
    enableWAL?: boolean;
    maxConnections?: number;
    timeout?: number;
  };
  lancedb?: {
    databasePath?: string;
    maxConnections?: number;
    timeout?: number;
  };
  migrations?: {
    path?: string;
    autoRun?: boolean;
  };
}

export class DatabaseService {
  private sqliteConnection: SQLiteConnection;
  private lancedbConnection: LanceDBConnection;
  private migrationRunner: MigrationRunner;
  private isInitialized = false;

  constructor(config?: DatabaseConfig) {
    this.sqliteConnection = getSQLiteConnection();
    this.lancedbConnection = getLanceDBConnection();

    const migrationsPath = config?.migrations?.path || join(__dirname, 'migrations', 'history');
    this.migrationRunner = new MigrationRunner(this.sqliteConnection, migrationsPath);
  }

  async initialize(): Promise<void> {
    if (this.isInitialized) {
      return;
    }

    try {
      // Initialize SQLite connection
      await this.sqliteConnection.connect();
      console.log('✅ SQLite connection established');

      // Initialize LanceDB connection
      await this.lancedbConnection.connect();
      console.log('✅ LanceDB connection established');

      // Run migrations if auto-run is enabled
      if (this.migrationRunner) {
        await this.migrationRunner.initialize();
        const results = await this.migrationRunner.runMigrations();

        if (results.length > 0) {
          console.log(`✅ ${results.length} migrations executed`);
        }
      }

      // Create LanceDB embeddings table
      await this.createLanceDBTables();

      this.isInitialized = true;
      console.log('✅ Database service initialized successfully');
    } catch (error) {
      console.error('❌ Failed to initialize database service:', error);
      throw error;
    }
  }

  async close(): Promise<void> {
    try {
      await this.sqliteConnection.disconnect();
      await this.lancedbConnection.disconnect();
      this.isInitialized = false;
      console.log('✅ Database connections closed');
    } catch (error) {
      console.error('❌ Error closing database connections:', error);
      throw error;
    }
  }

  private async createLanceDBTables(): Promise<void> {
    try {
      // Create embeddings table if it doesn't exist
      const exists = await this.lancedbConnection.tableExists('embeddings');
      if (!exists) {
        await this.lancedbConnection.createTable('embeddings', [
          { name: 'id', type: 'string' },
          { name: 'chunk_id', type: 'string' },
          { name: 'document_id', type: 'string' },
          { name: 'stack_id', type: 'string' },
          { name: 'text', type: 'string' },
          { name: 'embedding', type: 'float32' },
          { name: 'metadata', type: 'string' },
          { name: 'created_at', type: 'int64' },
        ]);
        console.log('✅ LanceDB embeddings table created');
      }
    } catch (error) {
      console.error('❌ Failed to create LanceDB tables:', error);
      throw error;
    }
  }

  getSQLiteConnection(): SQLiteConnection {
    return this.sqliteConnection;
  }

  getLanceDBConnection(): LanceDBConnection {
    return this.lancedbConnection;
  }

  getMigrationRunner(): MigrationRunner {
    return this.migrationRunner;
  }

  async getStatus(): Promise<{
    sqlite: boolean;
    lancedb: boolean;
    migrations: any;
  }> {
    const sqliteStatus = this.sqliteConnection.isConnected();
    const lancedbStatus = this.lancedbConnection.isConnected();

    let migrationStatus = null;
    if (this.migrationRunner) {
      migrationStatus = await this.migrationRunner.getStatus();
    }

    return {
      sqlite: sqliteStatus,
      lancedb: lancedbStatus,
      migrations: migrationStatus,
    };
  }

  async healthCheck(): Promise<{
    healthy: boolean;
    issues: string[];
  }> {
    const issues: string[] = [];

    try {
      // Test SQLite connection
      await this.sqliteConnection.query('SELECT 1');
    } catch (error) {
      issues.push(`SQLite connection failed: ${error}`);
    }

    try {
      // Test LanceDB connection
      await this.lancedbConnection.listTables();
    } catch (error) {
      issues.push(`LanceDB connection failed: ${error}`);
    }

    return {
      healthy: issues.length === 0,
      issues,
    };
  }
}

// Singleton instance
let databaseService: DatabaseService | null = null;

export function getDatabaseService(config?: DatabaseConfig): DatabaseService {
  if (!databaseService) {
    databaseService = new DatabaseService(config);
  }
  return databaseService;
}

export async function initializeDatabase(config?: DatabaseConfig): Promise<DatabaseService> {
  const service = getDatabaseService(config);
  await service.initialize();
  return service;
}

export async function closeDatabase(): Promise<void> {
  if (databaseService) {
    await databaseService.close();
    databaseService = null;
  }
}
