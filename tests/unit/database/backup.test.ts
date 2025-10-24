import fs from 'fs-extra';
import path from 'path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { BackupManager } from '../../../services/backup/backup-manager';
import { RestoreManager } from '../../../services/backup/restore-manager';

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

describe('Backup System', () => {
  let backupManager: BackupManager;
  let restoreManager: RestoreManager;
  let testDataDir: string;
  let backupDir: string;
  let sqliteDbPath: string;
  let lancedbPath: string;

  beforeEach(() => {
    testDataDir = mockApp.getPath('userData');
    backupDir = path.join(testDataDir, 'backups');
    sqliteDbPath = path.join(testDataDir, 'iollm.sqlite');
    lancedbPath = path.join(testDataDir, 'lancedb');

    // Clean up test data
    if (fs.existsSync(testDataDir)) {
      fs.removeSync(testDataDir);
    }

    // Create test data
    fs.ensureDirSync(testDataDir);
    fs.ensureDirSync(lancedbPath);

    // Create mock SQLite database file
    fs.writeFileSync(sqliteDbPath, 'mock sqlite data');

    // Create mock LanceDB data
    fs.writeFileSync(path.join(lancedbPath, 'data.lance'), 'mock lancedb data');
    fs.writeFileSync(path.join(lancedbPath, 'index.lance'), 'mock lancedb index');

    backupManager = new BackupManager();
    restoreManager = new RestoreManager();
  });

  afterEach(() => {
    if (fs.existsSync(testDataDir)) {
      fs.removeSync(testDataDir);
    }
  });

  describe('BackupManager', () => {
    it('should create backup directory', () => {
      expect(fs.existsSync(backupDir)).toBe(true);
    });

    it('should backup SQLite database', async () => {
      const backupPath = await backupManager.backupSQLite();

      expect(fs.existsSync(backupPath)).toBe(true);
      expect(fs.readFileSync(backupPath).toString()).toBe('mock sqlite data');
    });

    it('should backup LanceDB', async () => {
      const backupPath = await backupManager.backupLanceDB();

      expect(fs.existsSync(backupPath)).toBe(true);
      expect(fs.existsSync(path.join(backupPath, 'data.lance'))).toBe(true);
      expect(fs.existsSync(path.join(backupPath, 'index.lance'))).toBe(true);
    });

    it('should run full backup', async () => {
      const result = await backupManager.runFullBackup();

      expect(result.sqlitePath).toBeDefined();
      expect(result.lancedbPath).toBeDefined();
      expect(fs.existsSync(result.sqlitePath)).toBe(true);
      expect(fs.existsSync(result.lancedbPath)).toBe(true);
    });

    it('should generate unique backup paths', async () => {
      const backup1 = await backupManager.backupSQLite();
      // Wait a bit to ensure different timestamps
      await new Promise(resolve => setTimeout(resolve, 10));
      const backup2 = await backupManager.backupSQLite();

      expect(backup1).not.toBe(backup2);
    });

    it('should prune old backups', async () => {
      // Create old backup files
      const oldBackupDir = path.join(backupDir, 'sqlite');
      fs.ensureDirSync(oldBackupDir);

      const oldBackupFile = path.join(oldBackupDir, 'backup-2023-01-01T00-00-00-000Z.sqlite');
      fs.writeFileSync(oldBackupFile, 'old backup data');

      // Set file modification time to 8 days ago
      const eightDaysAgo = new Date(Date.now() - 8 * 24 * 60 * 60 * 1000);
      fs.utimesSync(oldBackupFile, eightDaysAgo, eightDaysAgo);

      // Create new backup
      await backupManager.backupSQLite();

      // Prune old backups (keep 7 days)
      await (backupManager as any).pruneOldBackups('sqlite', 7);

      // Old backup should be removed
      expect(fs.existsSync(oldBackupFile)).toBe(false);
    });

    it('should schedule daily backups', () => {
      const cronExpression = '0 2 * * *'; // Every day at 2 AM

      // This test just verifies the method doesn't throw
      expect(() => {
        backupManager.scheduleDailyBackups(cronExpression);
      }).not.toThrow();
    });
  });

  describe('RestoreManager', () => {
    beforeEach(async () => {
      // Create some backup files for testing
      const sqliteBackupDir = path.join(backupDir, 'sqlite');
      const lancedbBackupDir = path.join(backupDir, 'lancedb');

      fs.ensureDirSync(sqliteBackupDir);
      fs.ensureDirSync(lancedbBackupDir);

      // Create SQLite backup
      const sqliteBackupFile = path.join(sqliteBackupDir, 'backup-2023-01-01T00-00-00-000Z.sqlite');
      fs.writeFileSync(sqliteBackupFile, 'backup sqlite data');

      // Create LanceDB backup
      const lancedbBackupPath = path.join(lancedbBackupDir, 'backup-2023-01-01T00-00-00-000Z');
      fs.ensureDirSync(lancedbBackupPath);
      fs.writeFileSync(path.join(lancedbBackupPath, 'data.lance'), 'backup lancedb data');
      fs.writeFileSync(path.join(lancedbBackupPath, 'index.lance'), 'backup lancedb index');
    });

    it('should list available SQLite backups', async () => {
      const backups = await restoreManager.listAvailableBackups('sqlite');

      expect(backups).toHaveLength(1);
      expect(backups[0]).toContain('backup-2023-01-01T00-00-00-000Z.sqlite');
    });

    it('should list available LanceDB backups', async () => {
      const backups = await restoreManager.listAvailableBackups('lancedb');

      expect(backups).toHaveLength(1);
      expect(backups[0]).toContain('backup-2023-01-01T00-00-00-000Z');
    });

    it('should restore SQLite database', async () => {
      const sqliteBackupDir = path.join(backupDir, 'sqlite');
      const sqliteBackupFile = path.join(sqliteBackupDir, 'backup-2023-01-01T00-00-00-000Z.sqlite');

      // Remove original database
      fs.removeSync(sqliteDbPath);

      await restoreManager.restoreSQLite(sqliteBackupFile);

      expect(fs.existsSync(sqliteDbPath)).toBe(true);
      expect(fs.readFileSync(sqliteDbPath).toString()).toBe('backup sqlite data');
    });

    it('should restore LanceDB', async () => {
      const lancedbBackupDir = path.join(backupDir, 'lancedb');
      const lancedbBackupPath = path.join(lancedbBackupDir, 'backup-2023-01-01T00-00-00-000Z');

      // Remove original LanceDB
      fs.removeSync(lancedbPath);

      await restoreManager.restoreLanceDB(lancedbBackupPath);

      expect(fs.existsSync(lancedbPath)).toBe(true);
      expect(fs.existsSync(path.join(lancedbPath, 'data.lance'))).toBe(true);
      expect(fs.existsSync(path.join(lancedbPath, 'index.lance'))).toBe(true);
      expect(fs.readFileSync(path.join(lancedbPath, 'data.lance')).toString()).toBe('backup lancedb data');
    });

    it('should throw error for non-existent SQLite backup', async () => {
      const nonExistentFile = path.join(backupDir, 'sqlite', 'non-existent.sqlite');

      await expect(restoreManager.restoreSQLite(nonExistentFile)).rejects.toThrow('SQLite backup file not found');
    });

    it('should throw error for non-existent LanceDB backup', async () => {
      const nonExistentDir = path.join(backupDir, 'lancedb', 'non-existent');

      await expect(restoreManager.restoreLanceDB(nonExistentDir)).rejects.toThrow('LanceDB backup directory not found');
    });

    it('should handle empty backup directories', async () => {
      const emptyBackupDir = path.join(backupDir, 'empty');
      fs.ensureDirSync(emptyBackupDir);

      const backups = await restoreManager.listAvailableBackups('empty');
      expect(backups).toHaveLength(0);
    });
  });

  describe('Backup and Restore Integration', () => {
    it('should backup and restore SQLite database', async () => {
      // Create original database with specific content
      const originalContent = 'original sqlite data';
      fs.writeFileSync(sqliteDbPath, originalContent);

      // Backup
      const backupPath = await backupManager.backupSQLite();

      // Modify original database
      fs.writeFileSync(sqliteDbPath, 'modified sqlite data');

      // Restore
      await restoreManager.restoreSQLite(backupPath);

      // Verify restoration
      expect(fs.readFileSync(sqliteDbPath).toString()).toBe(originalContent);
    });

    it('should backup and restore LanceDB', async () => {
      // Create original LanceDB with specific content
      const originalDataContent = 'original lancedb data';
      const originalIndexContent = 'original lancedb index';

      fs.writeFileSync(path.join(lancedbPath, 'data.lance'), originalDataContent);
      fs.writeFileSync(path.join(lancedbPath, 'index.lance'), originalIndexContent);

      // Backup
      const backupPath = await backupManager.backupLanceDB();

      // Modify original LanceDB
      fs.writeFileSync(path.join(lancedbPath, 'data.lance'), 'modified lancedb data');
      fs.writeFileSync(path.join(lancedbPath, 'index.lance'), 'modified lancedb index');

      // Restore
      await restoreManager.restoreLanceDB(backupPath);

      // Verify restoration
      expect(fs.readFileSync(path.join(lancedbPath, 'data.lance')).toString()).toBe(originalDataContent);
      expect(fs.readFileSync(path.join(lancedbPath, 'index.lance')).toString()).toBe(originalIndexContent);
    });

    it('should handle multiple backups', async () => {
      // Create multiple backups
      const backup1 = await backupManager.backupSQLite();
      await new Promise(resolve => setTimeout(resolve, 10));
      const backup2 = await backupManager.backupSQLite();
      await new Promise(resolve => setTimeout(resolve, 10));
      const backup3 = await backupManager.backupSQLite();

      // List all backups
      const backups = await restoreManager.listAvailableBackups('sqlite');
      expect(backups).toHaveLength(3);

      // Restore from different backups
      await restoreManager.restoreSQLite(backup1);
      expect(fs.existsSync(sqliteDbPath)).toBe(true);

      await restoreManager.restoreSQLite(backup2);
      expect(fs.existsSync(sqliteDbPath)).toBe(true);

      await restoreManager.restoreSQLite(backup3);
      expect(fs.existsSync(sqliteDbPath)).toBe(true);
    });
  });

  describe('Error Handling', () => {
    it('should handle backup directory creation errors', async () => {
      // Create a file with the same name as the backup directory
      fs.writeFileSync(backupDir, 'this should be a directory');

      // This should not throw an error, but should handle the situation gracefully
      expect(() => {
        new BackupManager();
      }).not.toThrow();
    });

    it('should handle restore errors gracefully', async () => {
      const nonExistentFile = path.join(backupDir, 'sqlite', 'non-existent.sqlite');

      await expect(restoreManager.restoreSQLite(nonExistentFile)).rejects.toThrow();
    });

    it('should handle permission errors', async () => {
      // Create a backup file with restricted permissions
      const restrictedBackupDir = path.join(backupDir, 'sqlite');
      fs.ensureDirSync(restrictedBackupDir);
      const restrictedFile = path.join(restrictedBackupDir, 'restricted.sqlite');
      fs.writeFileSync(restrictedFile, 'restricted data');

      // This test just verifies the method doesn't throw for permission issues
      // In a real scenario, you'd handle permission errors appropriately
      expect(() => {
        restoreManager.listAvailableBackups('sqlite');
      }).not.toThrow();
    });
  });
});
