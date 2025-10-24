import { Database } from 'better-sqlite3';
import fs from 'fs-extra';
import path from 'path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { v1_0_0 } from '../../../services/database/migrations/history/v1.0.0';
import { MigrationRollback } from '../../../services/database/migrations/rollback';
import { MigrationRunner } from '../../../services/database/migrations/runner';
import { getLatestMigrationVersion, setLatestMigrationVersion } from '../../../services/database/migrations/versioning';
import { SQLiteConnection } from '../../../services/database/sqlite/connection';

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

describe('Migration System', () => {
  let connection: SQLiteConnection;
  let runner: MigrationRunner;
  let rollback: MigrationRollback;
  let dbFilePath: string;

  beforeEach(() => {
    connection = new SQLiteConnection();
    runner = new MigrationRunner(connection);
    rollback = new MigrationRollback(connection);
    dbFilePath = path.join(mockApp.getPath('userData'), 'iollm.sqlite');
    fs.ensureDirSync(mockApp.getPath('userData'));
    if (fs.existsSync(dbFilePath)) {
      fs.removeSync(dbFilePath);
    }
  });

  afterEach(() => {
    if (connection) {
      connection.close();
    }
    if (fs.existsSync(mockApp.getPath('userData'))) {
      fs.removeSync(mockApp.getPath('userData'));
    }
  });

  describe('MigrationRunner', () => {
    it('should run initial migration', async () => {
      await connection.connect();
      await runner.runMigrations();

      const db = connection.getDB();

      // Check if tables were created
      const tables = db.prepare(`
        SELECT name FROM sqlite_master
        WHERE type='table' AND name NOT LIKE 'sqlite_%'
        ORDER BY name
      `).all() as { name: string }[];

      const tableNames = tables.map(t => t.name);
      expect(tableNames).toContain('users');
      expect(tableNames).toContain('workspaces');
      expect(tableNames).toContain('conversations');
      expect(tableNames).toContain('messages');
      expect(tableNames).toContain('personas');
      expect(tableNames).toContain('knowledge_stacks');
      expect(tableNames).toContain('documents');
      expect(tableNames).toContain('document_chunks');
      expect(tableNames).toContain('mcp_servers');
      expect(tableNames).toContain('plugins');
      expect(tableNames).toContain('settings');
      expect(tableNames).toContain('api_keys');
      expect(tableNames).toContain('schema_versions');
    });

    it('should track migration version', async () => {
      await connection.connect();
      await runner.runMigrations();

      const db = connection.getDB();
      const version = getLatestMigrationVersion(db);
      expect(version).toBe('1.0.0');
    });

    it('should not run migrations twice', async () => {
      await connection.connect();

      // Run migrations first time
      await runner.runMigrations();
      const version1 = getLatestMigrationVersion(connection.getDB());

      // Run migrations second time
      await runner.runMigrations();
      const version2 = getLatestMigrationVersion(connection.getDB());

      expect(version1).toBe(version2);
      expect(version1).toBe('1.0.0');
    });

    it('should handle migration errors gracefully', async () => {
      // Create a mock migration that will fail
      const failingMigration = {
        version: '1.0.1',
        name: 'Failing Migration',
        up: (db: Database) => {
          // This will fail due to invalid SQL
          db.exec('INVALID SQL SYNTAX');
        },
        down: (db: Database) => {
          // Rollback logic
        },
      };

      // Mock the migrations object to include our failing migration
      const originalMigrations = require('../../../services/database/migrations/history');
      const mockMigrations = {
        ...originalMigrations,
        '1.0.1': failingMigration,
      };

      // Replace the migrations import
      jest.doMock('../../../services/database/migrations/history', () => mockMigrations);

      await connection.connect();

      // This should throw an error
      await expect(runner.runMigrations()).rejects.toThrow();
    });
  });

  describe('MigrationRollback', () => {
    beforeEach(async () => {
      await connection.connect();
      await runner.runMigrations();
    });

    it('should rollback to previous version', async () => {
      const db = connection.getDB();

      // Verify we're at version 1.0.0
      expect(getLatestMigrationVersion(db)).toBe('1.0.0');

      // Rollback to 0.0.0
      await rollback.rollback('0.0.0');

      // Check if tables were dropped
      const tables = db.prepare(`
        SELECT name FROM sqlite_master
        WHERE type='table' AND name NOT LIKE 'sqlite_%'
        ORDER BY name
      `).all() as { name: string }[];

      const tableNames = tables.map(t => t.name);
      expect(tableNames).not.toContain('users');
      expect(tableNames).not.toContain('workspaces');
      expect(tableNames).not.toContain('conversations');
      expect(tableNames).not.toContain('messages');
      expect(tableNames).not.toContain('personas');
      expect(tableNames).not.toContain('knowledge_stacks');
      expect(tableNames).not.toContain('documents');
      expect(tableNames).not.toContain('document_chunks');
      expect(tableNames).not.toContain('mcp_servers');
      expect(tableNames).not.toContain('plugins');
      expect(tableNames).not.toContain('settings');
      expect(tableNames).not.toContain('api_keys');

      // schema_versions table should still exist
      expect(tableNames).toContain('schema_versions');
    });

    it('should not rollback if target version is not older', async () => {
      const db = connection.getDB();
      const initialVersion = getLatestMigrationVersion(db);

      // Try to rollback to same version
      await rollback.rollback('1.0.0');

      const finalVersion = getLatestMigrationVersion(db);
      expect(finalVersion).toBe(initialVersion);
    });

    it('should handle rollback errors gracefully', async () => {
      // Create a mock migration with failing rollback
      const failingRollbackMigration = {
        version: '1.0.1',
        name: 'Failing Rollback Migration',
        up: (db: Database) => {
          db.exec('CREATE TABLE test_table (id INTEGER)');
        },
        down: (db: Database) => {
          // This will fail
          db.exec('INVALID SQL SYNTAX');
        },
      };

      // Mock the migrations object
      const originalMigrations = require('../../../services/database/migrations/history');
      const mockMigrations = {
        ...originalMigrations,
        '1.0.1': failingRollbackMigration,
      };

      jest.doMock('../../../services/database/migrations/history', () => mockMigrations);

      // This should throw an error
      await expect(rollback.rollback('0.0.0')).rejects.toThrow();
    });
  });

  describe('Versioning', () => {
    beforeEach(async () => {
      await connection.connect();
    });

    it('should initialize schema version table', async () => {
      const db = connection.getDB();

      // Check if schema_versions table exists
      const tables = db.prepare(`
        SELECT name FROM sqlite_master
        WHERE type='table' AND name='schema_versions'
      `).all();

      expect(tables).toHaveLength(1);
    });

    it('should get latest migration version', async () => {
      const db = connection.getDB();

      // Initially should be 0.0.0
      expect(getLatestMigrationVersion(db)).toBe('0.0.0');

      // Set a version
      setLatestMigrationVersion(db, '1.0.0');
      expect(getLatestMigrationVersion(db)).toBe('1.0.0');
    });

    it('should set migration version', async () => {
      const db = connection.getDB();

      setLatestMigrationVersion(db, '2.0.0');
      expect(getLatestMigrationVersion(db)).toBe('2.0.0');
    });
  });

  describe('Migration History', () => {
    it('should have correct migration structure', () => {
      expect(v1_0_0.version).toBe('1.0.0');
      expect(v1_0_0.name).toBe('Initial Schema Creation');
      expect(typeof v1_0_0.up).toBe('function');
      expect(typeof v1_0_0.down).toBe('function');
    });

    it('should create tables in up migration', async () => {
      await connection.connect();
      const db = connection.getDB();

      v1_0_0.up(db);

      const tables = db.prepare(`
        SELECT name FROM sqlite_master
        WHERE type='table' AND name NOT LIKE 'sqlite_%'
        ORDER BY name
      `).all() as { name: string }[];

      const tableNames = tables.map(t => t.name);
      expect(tableNames).toContain('users');
      expect(tableNames).toContain('workspaces');
      expect(tableNames).toContain('conversations');
      expect(tableNames).toContain('messages');
      expect(tableNames).toContain('personas');
      expect(tableNames).toContain('knowledge_stacks');
      expect(tableNames).toContain('documents');
      expect(tableNames).toContain('document_chunks');
      expect(tableNames).toContain('mcp_servers');
      expect(tableNames).toContain('plugins');
      expect(tableNames).toContain('settings');
      expect(tableNames).toContain('api_keys');
    });

    it('should drop tables in down migration', async () => {
      await connection.connect();
      const db = connection.getDB();

      // First create tables
      v1_0_0.up(db);

      // Then drop them
      v1_0_0.down(db);

      const tables = db.prepare(`
        SELECT name FROM sqlite_master
        WHERE type='table' AND name NOT LIKE 'sqlite_%'
        ORDER BY name
      `).all() as { name: string }[];

      const tableNames = tables.map(t => t.name);
      expect(tableNames).not.toContain('users');
      expect(tableNames).not.toContain('workspaces');
      expect(tableNames).not.toContain('conversations');
      expect(tableNames).not.toContain('messages');
      expect(tableNames).not.toContain('personas');
      expect(tableNames).not.toContain('knowledge_stacks');
      expect(tableNames).not.toContain('documents');
      expect(tableNames).not.toContain('document_chunks');
      expect(tableNames).not.toContain('mcp_servers');
      expect(tableNames).not.toContain('plugins');
      expect(tableNames).not.toContain('settings');
      expect(tableNames).not.toContain('api_keys');
    });
  });
});
