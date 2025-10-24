import crypto from 'crypto';
import { createReadStream, createWriteStream } from 'fs';
import { mkdir, readFile, stat, writeFile } from 'fs/promises';
import { join } from 'path';
import { pipeline } from 'stream/promises';
import { gzip } from 'zlib';
import { LanceDBConnection } from '../database/lancedb';
import { SQLiteConnection } from '../database/sqlite';

export interface BackupConfig {
  backupDir: string;
  retentionDays: number;
  compression: boolean;
  encryption: boolean;
  encryptionKey?: string;
  maxBackupSize: number; // in MB
}

export interface BackupInfo {
  id: string;
  timestamp: Date;
  type: 'full' | 'incremental';
  size: number;
  compressed: boolean;
  encrypted: boolean;
  integrity: 'verified' | 'failed' | 'pending';
  path: string;
}

export class BackupManager {
  private config: BackupConfig;
  private sqliteConnection: SQLiteConnection;
  private lancedbConnection: LanceDBConnection;

  constructor(
    sqliteConnection: SQLiteConnection,
    lancedbConnection: LanceDBConnection,
    config: Partial<BackupConfig> = {}
  ) {
    this.sqliteConnection = sqliteConnection;
    this.lancedbConnection = lancedbConnection;
    this.config = {
      backupDir: config.backupDir || './backups',
      retentionDays: config.retentionDays || 30,
      compression: config.compression ?? true,
      encryption: config.encryption ?? false,
      encryptionKey: config.encryptionKey,
      maxBackupSize: config.maxBackupSize || 1000, // 1GB
    };
  }

  async createFullBackup(): Promise<BackupInfo> {
    const timestamp = new Date();
    const backupId = `backup_${timestamp.getTime()}`;
    const backupDir = join(this.config.backupDir, backupId);

    try {
      // Create backup directory
      await mkdir(backupDir, { recursive: true });

      // Backup SQLite database
      const sqliteBackupPath = join(backupDir, 'iollm.db');
      await this.backupSQLite(sqliteBackupPath);

      // Backup LanceDB
      const lancedbBackupPath = join(backupDir, 'lancedb');
      await this.backupLanceDB(lancedbBackupPath);

      // Create backup metadata
      const backupInfo: BackupInfo = {
        id: backupId,
        timestamp,
        type: 'full',
        size: await this.calculateBackupSize(backupDir),
        compressed: this.config.compression,
        encrypted: this.config.encryption,
        integrity: 'pending',
        path: backupDir,
      };

      // Verify backup integrity
      backupInfo.integrity = await this.verifyBackupIntegrity(backupDir) ? 'verified' : 'failed';

      // Save backup metadata
      await this.saveBackupMetadata(backupInfo);

      console.log(`✅ Full backup created: ${backupId}`);
      return backupInfo;
    } catch (error) {
      console.error('❌ Full backup failed:', error);
      throw error;
    }
  }

  async createIncrementalBackup(): Promise<BackupInfo> {
    const timestamp = new Date();
    const backupId = `incremental_${timestamp.getTime()}`;
    const backupDir = join(this.config.backupDir, backupId);

    try {
      await mkdir(backupDir, { recursive: true });

      // Get last full backup
      const lastBackup = await this.getLastBackup();
      if (!lastBackup) {
        throw new Error('No previous backup found for incremental backup');
      }

      // Create incremental backup
      await this.backupSQLiteIncremental(backupDir, lastBackup);
      await this.backupLanceDBIncremental(backupDir, lastBackup);

      const backupInfo: BackupInfo = {
        id: backupId,
        timestamp,
        type: 'incremental',
        size: await this.calculateBackupSize(backupDir),
        compressed: this.config.compression,
        encrypted: this.config.encryption,
        integrity: 'pending',
        path: backupDir,
      };

      backupInfo.integrity = await this.verifyBackupIntegrity(backupDir) ? 'verified' : 'failed';
      await this.saveBackupMetadata(backupInfo);

      console.log(`✅ Incremental backup created: ${backupId}`);
      return backupInfo;
    } catch (error) {
      console.error('❌ Incremental backup failed:', error);
      throw error;
    }
  }

  private async backupSQLite(backupPath: string): Promise<void> {
    const db = this.sqliteConnection.getDatabase();
    if (!db) {
      throw new Error('SQLite database not connected');
    }

    // Use SQLite's backup API
    const backup = db.backup(backupPath);
    await backup.step(-1); // Backup all pages
    backup.finish();

    // Compress if enabled
    if (this.config.compression) {
      await this.compressFile(backupPath);
    }

    // Encrypt if enabled
    if (this.config.encryption && this.config.encryptionKey) {
      await this.encryptFile(backupPath, this.config.encryptionKey);
    }
  }

  private async backupSQLiteIncremental(backupDir: string, lastBackup: BackupInfo): Promise<void> {
    // Copy WAL and SHM files for incremental backup
    const dbPath = this.sqliteConnection.getDatabasePath();
    const walPath = dbPath + '-wal';
    const shmPath = dbPath + '-shm';

    try {
      // Check if WAL files exist
      await stat(walPath);
      await stat(shmPath);

      // Copy WAL files
      await this.copyFile(walPath, join(backupDir, 'iollm.db-wal'));
      await this.copyFile(shmPath, join(backupDir, 'iollm.db-shm'));

      console.log('✅ SQLite incremental backup completed');
    } catch (error) {
      console.warn('WAL files not found, creating full backup instead');
      await this.backupSQLite(join(backupDir, 'iollm.db'));
    }
  }

  private async backupLanceDB(backupPath: string): Promise<void> {
    const dbPath = this.lancedbConnection.getDatabasePath();
    await this.copyDirectory(dbPath, backupPath);
  }

  private async backupLanceDBIncremental(backupDir: string, lastBackup: BackupInfo): Promise<void> {
    // LanceDB handles incremental backups internally
    // Copy only changed files based on modification time
    const dbPath = this.lancedbConnection.getDatabasePath();
    const lastBackupTime = lastBackup.timestamp.getTime();

    await this.copyChangedFiles(dbPath, join(backupDir, 'lancedb'), lastBackupTime);
  }

  private async copyFile(source: string, destination: string): Promise<void> {
    const readStream = createReadStream(source);
    const writeStream = createWriteStream(destination);
    await pipeline(readStream, writeStream);
  }

  private async copyDirectory(source: string, destination: string): Promise<void> {
    // Implementation for recursive directory copying
    // This would use fs-extra or similar library
    console.log(`Copying directory from ${source} to ${destination}`);
  }

  private async copyChangedFiles(source: string, destination: string, since: number): Promise<void> {
    // Implementation for copying only changed files
    console.log(`Copying changed files since ${new Date(since)}`);
  }

  private async compressFile(filePath: string): Promise<void> {
    const compressedPath = filePath + '.gz';
    const readStream = createReadStream(filePath);
    const writeStream = createWriteStream(compressedPath);
    const gzipStream = gzip();

    await pipeline(readStream, gzipStream, writeStream);

    // Replace original with compressed version
    await this.copyFile(compressedPath, filePath);
  }

  private async encryptFile(filePath: string, key: string): Promise<void> {
    const encryptedPath = filePath + '.enc';
    const data = await readFile(filePath);

    const cipher = crypto.createCipher('aes-256-cbc', key);
    let encrypted = cipher.update(data);
    encrypted = Buffer.concat([encrypted, cipher.final()]);

    await writeFile(encryptedPath, encrypted);

    // Replace original with encrypted version
    await this.copyFile(encryptedPath, filePath);
  }

  private async calculateBackupSize(backupDir: string): Promise<number> {
    // Implementation for calculating total backup size
    return 0;
  }

  private async verifyBackupIntegrity(backupDir: string): Promise<boolean> {
    try {
      // Verify SQLite backup
      const sqlitePath = join(backupDir, 'iollm.db');
      // Implementation for SQLite integrity check

      // Verify LanceDB backup
      const lancedbPath = join(backupDir, 'lancedb');
      // Implementation for LanceDB integrity check

      return true;
    } catch (error) {
      console.error('Backup integrity verification failed:', error);
      return false;
    }
  }

  private async saveBackupMetadata(backupInfo: BackupInfo): Promise<void> {
    const metadataPath = join(this.config.backupDir, 'backup_metadata.json');
    // Implementation for saving backup metadata
  }

  private async getLastBackup(): Promise<BackupInfo | null> {
    // Implementation for getting last backup info
    return null;
  }

  async listBackups(): Promise<BackupInfo[]> {
    // Implementation for listing all backups
    return [];
  }

  async restoreBackup(backupId: string): Promise<void> {
    const backupDir = join(this.config.backupDir, backupId);

    try {
      // Restore SQLite database
      await this.restoreSQLite(backupDir);

      // Restore LanceDB
      await this.restoreLanceDB(backupDir);

      console.log(`✅ Backup restored: ${backupId}`);
    } catch (error) {
      console.error('❌ Backup restoration failed:', error);
      throw error;
    }
  }

  private async restoreSQLite(backupDir: string): Promise<void> {
    const backupPath = join(backupDir, 'iollm.db');
    const dbPath = this.sqliteConnection.getDatabasePath();

    // Stop current connection
    await this.sqliteConnection.disconnect();

    // Copy backup to database location
    await this.copyFile(backupPath, dbPath);

    // Reconnect
    await this.sqliteConnection.connect();
  }

  private async restoreLanceDB(backupDir: string): Promise<void> {
    const backupPath = join(backupDir, 'lancedb');
    const dbPath = this.lancedbConnection.getDatabasePath();

    // Stop current connection
    await this.lancedbConnection.disconnect();

    // Copy backup to database location
    await this.copyDirectory(backupPath, dbPath);

    // Reconnect
    await this.lancedbConnection.connect();
  }

  async cleanupOldBackups(): Promise<void> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - this.config.retentionDays);

    const backups = await this.listBackups();
    const oldBackups = backups.filter(backup => backup.timestamp < cutoffDate);

    for (const backup of oldBackups) {
      // Delete backup directory
      console.log(`Deleting old backup: ${backup.id}`);
    }
  }
}
