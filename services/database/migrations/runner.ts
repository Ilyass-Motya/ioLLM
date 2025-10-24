import { readdir, readFile } from 'fs/promises';
import { join } from 'path';
import { SQLiteConnection } from '../sqlite/connection';

export interface Migration {
  version: string;
  name: string;
  up: string;
  down: string;
  description?: string;
}

export interface MigrationResult {
  version: string;
  success: boolean;
  error?: string;
  duration: number;
}

export class MigrationRunner {
  private connection: SQLiteConnection;
  private migrationsPath: string;

  constructor(connection: SQLiteConnection, migrationsPath: string) {
    this.connection = connection;
    this.migrationsPath = migrationsPath;
  }

  async initialize(): Promise<void> {
    // Create migrations table if it doesn't exist
    await this.connection.execute(`
      CREATE TABLE IF NOT EXISTS migrations (
        version TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT,
        executed_at INTEGER NOT NULL,
        checksum TEXT
      )
    `);
  }

  async getMigrations(): Promise<Migration[]> {
    try {
      const files = await readdir(this.migrationsPath);
      const migrationFiles = files
        .filter(file => file.endsWith('.ts') && file.startsWith('v'))
        .sort();

      const migrations: Migration[] = [];

      for (const file of migrationFiles) {
        const filePath = join(this.migrationsPath, file);
        const content = await readFile(filePath, 'utf-8');

        // Extract migration metadata from file content
        const versionMatch = content.match(/export const version = ['"`]([^'"`]+)['"`]/);
        const nameMatch = content.match(/export const name = ['"`]([^'"`]+)['"`]/);
        const descriptionMatch = content.match(/export const description = ['"`]([^'"`]+)['"`]/);
        const upMatch = content.match(/export const up = ['"`]([^'"`]+)['"`]/);
        const downMatch = content.match(/export const down = ['"`]([^'"`]+)['"`]/);

        if (versionMatch && nameMatch && upMatch && downMatch) {
          migrations.push({
            version: versionMatch[1],
            name: nameMatch[1],
            description: descriptionMatch?.[1],
            up: upMatch[1],
            down: downMatch[1],
          });
        }
      }

      return migrations;
    } catch (error) {
      throw new Error(`Failed to load migrations: ${error}`);
    }
  }

  async getExecutedMigrations(): Promise<string[]> {
    const result = await this.connection.query(
      'SELECT version FROM migrations ORDER BY executed_at ASC'
    );
    return result.map(row => row.version);
  }

  async getPendingMigrations(): Promise<Migration[]> {
    const allMigrations = await this.getMigrations();
    const executedVersions = await this.getExecutedMigrations();

    return allMigrations.filter(migration =>
      !executedVersions.includes(migration.version)
    );
  }

  async runMigrations(): Promise<MigrationResult[]> {
    await this.initialize();

    const pendingMigrations = await this.getPendingMigrations();
    const results: MigrationResult[] = [];

    for (const migration of pendingMigrations) {
      const startTime = Date.now();

      try {
        await this.connection.transaction(async (db) => {
          // Execute the migration
          const stmt = db.prepare(migration.up);
          stmt.run();

          // Record the migration
          const recordStmt = db.prepare(`
            INSERT INTO migrations (version, name, description, executed_at, checksum)
            VALUES (?, ?, ?, ?, ?)
          `);
          recordStmt.run(
            migration.version,
            migration.name,
            migration.description || null,
            Date.now(),
            this.calculateChecksum(migration.up)
          );
        });

        const duration = Date.now() - startTime;
        results.push({
          version: migration.version,
          success: true,
          duration,
        });

        console.log(`✅ Migration ${migration.version} (${migration.name}) completed in ${duration}ms`);
      } catch (error) {
        const duration = Date.now() - startTime;
        results.push({
          version: migration.version,
          success: false,
          error: error instanceof Error ? error.message : String(error),
          duration,
        });

        console.error(`❌ Migration ${migration.version} (${migration.name}) failed:`, error);
        throw error; // Stop on first failure
      }
    }

    return results;
  }

  async rollback(targetVersion?: string): Promise<MigrationResult[]> {
    await this.initialize();

    const executedMigrations = await this.getExecutedMigrations();
    const allMigrations = await this.getMigrations();
    const results: MigrationResult[] = [];

    // Determine which migrations to rollback
    let migrationsToRollback: Migration[] = [];

    if (targetVersion) {
      // Rollback to specific version
      const targetIndex = executedMigrations.indexOf(targetVersion);
      if (targetIndex === -1) {
        throw new Error(`Target version ${targetVersion} not found in executed migrations`);
      }

      const versionsToRollback = executedMigrations.slice(targetIndex + 1);
      migrationsToRollback = allMigrations
        .filter(m => versionsToRollback.includes(m.version))
        .reverse(); // Rollback in reverse order
    } else {
      // Rollback the last migration
      const lastVersion = executedMigrations[executedMigrations.length - 1];
      if (!lastVersion) {
        return results; // No migrations to rollback
      }

      const lastMigration = allMigrations.find(m => m.version === lastVersion);
      if (lastMigration) {
        migrationsToRollback = [lastMigration];
      }
    }

    for (const migration of migrationsToRollback) {
      const startTime = Date.now();

      try {
        await this.connection.transaction(async (db) => {
          // Execute the rollback
          const stmt = db.prepare(migration.down);
          stmt.run();

          // Remove the migration record
          const deleteStmt = db.prepare('DELETE FROM migrations WHERE version = ?');
          deleteStmt.run(migration.version);
        });

        const duration = Date.now() - startTime;
        results.push({
          version: migration.version,
          success: true,
          duration,
        });

        console.log(`✅ Rollback ${migration.version} (${migration.name}) completed in ${duration}ms`);
      } catch (error) {
        const duration = Date.now() - startTime;
        results.push({
          version: migration.version,
          success: false,
          error: error instanceof Error ? error.message : String(error),
          duration,
        });

        console.error(`❌ Rollback ${migration.version} (${migration.name}) failed:`, error);
        throw error; // Stop on first failure
      }
    }

    return results;
  }

  async getStatus(): Promise<{
    executed: string[];
    pending: string[];
    total: number;
  }> {
    const executed = await this.getExecutedMigrations();
    const pending = await this.getPendingMigrations();

    return {
      executed: executed,
      pending: pending.map(m => m.version),
      total: executed.length + pending.length,
    };
  }

  private calculateChecksum(sql: string): string {
    // Simple checksum for migration integrity
    let hash = 0;
    for (let i = 0; i < sql.length; i++) {
      const char = sql.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return hash.toString(16);
  }
}
