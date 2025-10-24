import { SQLiteConnection } from '../sqlite/connection';
import { MigrationRunner } from './runner';

export interface RollbackOptions {
  targetVersion?: string;
  steps?: number;
  dryRun?: boolean;
  force?: boolean;
}

export interface RollbackResult {
  success: boolean;
  rolledBackVersions: string[];
  errors: string[];
  duration: number;
}

export class MigrationRollback {
  private connection: SQLiteConnection;
  private runner: MigrationRunner;

  constructor(connection: SQLiteConnection, runner: MigrationRunner) {
    this.connection = connection;
    this.runner = runner;
  }

  async rollback(options: RollbackOptions = {}): Promise<RollbackResult> {
    const startTime = Date.now();
    const rolledBackVersions: string[] = [];
    const errors: string[] = [];

    try {
      if (options.dryRun) {
        return await this.dryRunRollback(options);
      }

      const executedMigrations = await this.runner.getExecutedMigrations();

      if (executedMigrations.length === 0) {
        return {
          success: true,
          rolledBackVersions: [],
          errors: [],
          duration: Date.now() - startTime,
        };
      }

      let migrationsToRollback: string[] = [];

      if (options.targetVersion) {
        // Rollback to specific version
        const targetIndex = executedMigrations.indexOf(options.targetVersion);
        if (targetIndex === -1) {
          throw new Error(`Target version ${options.targetVersion} not found`);
        }

        migrationsToRollback = executedMigrations.slice(targetIndex + 1);
      } else if (options.steps) {
        // Rollback specific number of steps
        migrationsToRollback = executedMigrations.slice(-options.steps);
      } else {
        // Rollback last migration
        migrationsToRollback = [executedMigrations[executedMigrations.length - 1]];
      }

      // Validate rollback safety
      if (!options.force) {
        await this.validateRollbackSafety(migrationsToRollback);
      }

      // Execute rollbacks in reverse order
      for (const version of migrationsToRollback.reverse()) {
        try {
          const result = await this.runner.rollback(version);

          if (result.length > 0 && result[0].success) {
            rolledBackVersions.push(version);
          } else {
            errors.push(`Failed to rollback version ${version}: ${result[0]?.error || 'Unknown error'}`);
          }
        } catch (error) {
          const errorMessage = `Failed to rollback version ${version}: ${error instanceof Error ? error.message : String(error)}`;
          errors.push(errorMessage);

          if (!options.force) {
            throw new Error(errorMessage);
          }
        }
      }

      return {
        success: errors.length === 0,
        rolledBackVersions,
        errors,
        duration: Date.now() - startTime,
      };
    } catch (error) {
      return {
        success: false,
        rolledBackVersions,
        errors: [...errors, error instanceof Error ? error.message : String(error)],
        duration: Date.now() - startTime,
      };
    }
  }

  private async dryRunRollback(options: RollbackOptions): Promise<RollbackResult> {
    const executedMigrations = await this.runner.getExecutedMigrations();
    let migrationsToRollback: string[] = [];

    if (options.targetVersion) {
      const targetIndex = executedMigrations.indexOf(options.targetVersion);
      if (targetIndex === -1) {
        throw new Error(`Target version ${options.targetVersion} not found`);
      }
      migrationsToRollback = executedMigrations.slice(targetIndex + 1);
    } else if (options.steps) {
      migrationsToRollback = executedMigrations.slice(-options.steps);
    } else {
      migrationsToRollback = [executedMigrations[executedMigrations.length - 1]];
    }

    return {
      success: true,
      rolledBackVersions: migrationsToRollback,
      errors: [],
      duration: 0,
    };
  }

  private async validateRollbackSafety(versions: string[]): Promise<void> {
    // Check if any of the migrations to rollback have dependencies
    for (const version of versions) {
      const migration = await this.getMigrationInfo(version);
      if (migration && migration.hasDependencies) {
        throw new Error(
          `Cannot rollback version ${version}: it has dependencies that would be affected`
        );
      }
    }

    // Check for data loss warnings
    const dataLossMigrations = await this.getDataLossMigrations(versions);
    if (dataLossMigrations.length > 0) {
      throw new Error(
        `Rollback would cause data loss for versions: ${dataLossMigrations.join(', ')}. Use --force to override.`
      );
    }
  }

  private async getMigrationInfo(version: string): Promise<{ hasDependencies: boolean } | null> {
    // This would check if the migration has dependencies
    // For now, return a simple check
    return {
      hasDependencies: false,
    };
  }

  private async getDataLossMigrations(versions: string[]): Promise<string[]> {
    // This would check which migrations would cause data loss
    // For now, return empty array
    return [];
  }

  async getRollbackPlan(options: RollbackOptions = {}): Promise<{
    versions: string[];
    warnings: string[];
    estimatedDuration: number;
  }> {
    const executedMigrations = await this.runner.getExecutedMigrations();
    let versions: string[] = [];
    const warnings: string[] = [];

    if (options.targetVersion) {
      const targetIndex = executedMigrations.indexOf(options.targetVersion);
      if (targetIndex === -1) {
        throw new Error(`Target version ${options.targetVersion} not found`);
      }
      versions = executedMigrations.slice(targetIndex + 1);
    } else if (options.steps) {
      versions = executedMigrations.slice(-options.steps);
    } else {
      versions = [executedMigrations[executedMigrations.length - 1]];
    }

    // Check for potential issues
    const dataLossMigrations = await this.getDataLossMigrations(versions);
    if (dataLossMigrations.length > 0) {
      warnings.push(`Data loss will occur for versions: ${dataLossMigrations.join(', ')}`);
    }

    return {
      versions,
      warnings,
      estimatedDuration: versions.length * 1000, // Estimate 1 second per migration
    };
  }

  async createRollbackPoint(name: string): Promise<string> {
    const currentVersion = await this.runner.getCurrentVersion();
    const rollbackId = `rollback_${Date.now()}_${name}`;

    await this.connection.execute(
      'INSERT INTO rollback_points (id, name, version, created_at) VALUES (?, ?, ?, ?)',
      [rollbackId, name, currentVersion, Date.now()]
    );

    return rollbackId;
  }

  async listRollbackPoints(): Promise<{ id: string; name: string; version: string; createdAt: number }[]> {
    const result = await this.connection.query(
      'SELECT id, name, version, created_at FROM rollback_points ORDER BY created_at DESC'
    );

    return result.map(row => ({
      id: row.id,
      name: row.name,
      version: row.version,
      createdAt: row.created_at,
    }));
  }

  async rollbackToPoint(rollbackId: string): Promise<RollbackResult> {
    const result = await this.connection.query(
      'SELECT version FROM rollback_points WHERE id = ?',
      [rollbackId]
    );

    if (result.length === 0) {
      throw new Error(`Rollback point ${rollbackId} not found`);
    }

    const targetVersion = result[0].version;
    return await this.rollback({ targetVersion });
  }
}
