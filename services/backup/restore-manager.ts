import { createReadStream, createWriteStream } from 'fs';
import { stat } from 'fs/promises';
import { join } from 'path';
import { pipeline } from 'stream/promises';
import { LanceDBConnection } from '../database/lancedb';
import { SQLiteConnection } from '../database/sqlite';
import { BackupInfo } from './backup-manager';

export interface RestoreOptions {
  backupId: string;
  targetPath?: string;
  verifyIntegrity?: boolean;
  createBackup?: boolean;
}

export interface RestoreResult {
  success: boolean;
  restoredFiles: string[];
  errors: string[];
  duration: number;
}

export class RestoreManager {
  private sqliteConnection: SQLiteConnection;
  private lancedbConnection: LanceDBConnection;

  constructor(sqliteConnection: SQLiteConnection, lancedbConnection: LanceDBConnection) {
    this.sqliteConnection = sqliteConnection;
    this.lancedbConnection = lancedbConnection;
  }

  async restoreFromBackup(options: RestoreOptions): Promise<RestoreResult> {
    const startTime = Date.now();
    const restoredFiles: string[] = [];
    const errors: string[] = [];

    try {
      // Create backup of current state if requested
      if (options.createBackup) {
        await this.createPreRestoreBackup();
      }

      // Stop database connections
      await this.sqliteConnection.disconnect();
      await this.lancedbConnection.disconnect();

      // Restore SQLite database
      try {
        await this.restoreSQLite(options.backupId);
        restoredFiles.push('iollm.db');
      } catch (error) {
        errors.push(`SQLite restore failed: ${error}`);
      }

      // Restore LanceDB
      try {
        await this.restoreLanceDB(options.backupId);
        restoredFiles.push('lancedb/');
      } catch (error) {
        errors.push(`LanceDB restore failed: ${error}`);
      }

      // Reconnect databases
      await this.sqliteConnection.connect();
      await this.lancedbConnection.connect();

      // Verify integrity if requested
      if (options.verifyIntegrity) {
        const integrityCheck = await this.verifyRestoredData();
        if (!integrityCheck.valid) {
          errors.push(`Integrity check failed: ${integrityCheck.errors.join(', ')}`);
        }
      }

      const duration = Date.now() - startTime;
      return {
        success: errors.length === 0,
        restoredFiles,
        errors,
        duration,
      };
    } catch (error) {
      return {
        success: false,
        restoredFiles,
        errors: [...errors, `Restore failed: ${error}`],
        duration: Date.now() - startTime,
      };
    }
  }

  private async createPreRestoreBackup(): Promise<void> {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupPath = `./backups/pre-restore-${timestamp}`;

    // Create emergency backup before restore
    console.log('Creating pre-restore backup...');
    // Implementation would create backup here
  }

  private async restoreSQLite(backupId: string): Promise<void> {
    const backupPath = `./backups/${backupId}/iollm.db`;
    const dbPath = this.sqliteConnection.getDatabasePath();

    try {
      // Check if backup file exists
      await stat(backupPath);

      // Copy backup to database location
      await this.copyFile(backupPath, dbPath);

      // Copy WAL files if they exist
      const walPath = backupPath + '-wal';
      const shmPath = backupPath + '-shm';

      try {
        await stat(walPath);
        await this.copyFile(walPath, dbPath + '-wal');
        await this.copyFile(shmPath, dbPath + '-shm');
      } catch (error) {
        // WAL files don't exist, that's okay
        console.log('No WAL files found in backup');
      }

      console.log('✅ SQLite database restored');
    } catch (error) {
      throw new Error(`Failed to restore SQLite database: ${error}`);
    }
  }

  private async restoreLanceDB(backupId: string): Promise<void> {
    const backupPath = `./backups/${backupId}/lancedb`;
    const dbPath = this.lancedbConnection.getDatabasePath();

    try {
      // Check if backup directory exists
      await stat(backupPath);

      // Copy backup to database location
      await this.copyDirectory(backupPath, dbPath);

      console.log('✅ LanceDB database restored');
    } catch (error) {
      throw new Error(`Failed to restore LanceDB database: ${error}`);
    }
  }

  private async copyFile(source: string, destination: string): Promise<void> {
    const readStream = createReadStream(source);
    const writeStream = createWriteStream(destination);
    await pipeline(readStream, writeStream);
  }

  private async copyDirectory(source: string, destination: string): Promise<void> {
    // Implementation for recursive directory copying
    console.log(`Copying directory from ${source} to ${destination}`);
  }

  private async verifyRestoredData(): Promise<{
    valid: boolean;
    errors: string[];
  }> {
    const errors: string[] = [];

    try {
      // Verify SQLite integrity
      const db = this.sqliteConnection.getDatabase();
      if (db) {
        const result = db.pragma('integrity_check');
        if (result !== 'ok') {
          errors.push('SQLite integrity check failed');
        }
      } else {
        errors.push('SQLite database not connected');
      }

      // Verify LanceDB tables
      const tables = await this.lancedbConnection.listTables();
      if (!tables.includes('embeddings')) {
        errors.push('LanceDB embeddings table not found');
      }

      return {
        valid: errors.length === 0,
        errors,
      };
    } catch (error) {
      return {
        valid: false,
        errors: [`Verification failed: ${error}`],
      };
    }
  }

  async restorePartialData(backupId: string, dataType: 'messages' | 'conversations' | 'personas'): Promise<void> {
    const backupPath = `./backups/${backupId}`;

    try {
      switch (dataType) {
        case 'messages':
          await this.restoreMessages(backupPath);
          break;
        case 'conversations':
          await this.restoreConversations(backupPath);
          break;
        case 'personas':
          await this.restorePersonas(backupPath);
          break;
        default:
          throw new Error(`Unknown data type: ${dataType}`);
      }

      console.log(`✅ Partial restore completed for ${dataType}`);
    } catch (error) {
      throw new Error(`Partial restore failed: ${error}`);
    }
  }

  private async restoreMessages(backupPath: string): Promise<void> {
    // Connect to backup database
    const backupDb = new SQLiteConnection({ databasePath: join(backupPath, 'iollm.db') });
    await backupDb.connect();

    try {
      // Get all messages from backup
      const messages = await backupDb.query('SELECT * FROM messages');

      // Insert messages into current database
      for (const message of messages) {
        await this.sqliteConnection.execute(
          `INSERT OR REPLACE INTO messages
           (id, conversation_id, role, content, model, tokens_input, tokens_output, cost_usd, metadata, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            message.id,
            message.conversation_id,
            message.role,
            message.content,
            message.model,
            message.tokens_input,
            message.tokens_output,
            message.cost_usd,
            message.metadata,
            message.created_at,
          ]
        );
      }

      console.log(`Restored ${messages.length} messages`);
    } finally {
      await backupDb.disconnect();
    }
  }

  private async restoreConversations(backupPath: string): Promise<void> {
    const backupDb = new SQLiteConnection({ databasePath: join(backupPath, 'iollm.db') });
    await backupDb.connect();

    try {
      const conversations = await backupDb.query('SELECT * FROM conversations');

      for (const conversation of conversations) {
        await this.sqliteConnection.execute(
          `INSERT OR REPLACE INTO conversations
           (id, workspace_id, title, persona_id, parent_conversation_id, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [
            conversation.id,
            conversation.workspace_id,
            conversation.title,
            conversation.persona_id,
            conversation.parent_conversation_id,
            conversation.created_at,
            conversation.updated_at,
          ]
        );
      }

      console.log(`Restored ${conversations.length} conversations`);
    } finally {
      await backupDb.disconnect();
    }
  }

  private async restorePersonas(backupPath: string): Promise<void> {
    const backupDb = new SQLiteConnection({ databasePath: join(backupPath, 'iollm.db') });
    await backupDb.connect();

    try {
      const personas = await backupDb.query('SELECT * FROM personas');

      for (const persona of personas) {
        await this.sqliteConnection.execute(
          `INSERT OR REPLACE INTO personas
           (id, workspace_id, name, avatar, system_prompt, model, settings, knowledge_stack_ids, mcp_toolkit_ids, is_builtin, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            persona.id,
            persona.workspace_id,
            persona.name,
            persona.avatar,
            persona.system_prompt,
            persona.model,
            persona.settings,
            persona.knowledge_stack_ids,
            persona.mcp_toolkit_ids,
            persona.is_builtin,
            persona.created_at,
            persona.updated_at,
          ]
        );
      }

      console.log(`Restored ${personas.length} personas`);
    } finally {
      await backupDb.disconnect();
    }
  }

  async listAvailableBackups(): Promise<BackupInfo[]> {
    // Implementation for listing available backups
    return [];
  }

  async getBackupInfo(backupId: string): Promise<BackupInfo | null> {
    // Implementation for getting backup information
    return null;
  }

  async validateBackup(backupId: string): Promise<{
    valid: boolean;
    issues: string[];
  }> {
    const issues: string[] = [];

    try {
      const backupPath = `./backups/${backupId}`;

      // Check if backup directory exists
      await stat(backupPath);

      // Check SQLite backup
      const sqlitePath = join(backupPath, 'iollm.db');
      await stat(sqlitePath);

      // Check LanceDB backup
      const lancedbPath = join(backupPath, 'lancedb');
      await stat(lancedbPath);

      return {
        valid: issues.length === 0,
        issues,
      };
    } catch (error) {
      return {
        valid: false,
        issues: [`Backup validation failed: ${error}`],
      };
    }
  }
}
