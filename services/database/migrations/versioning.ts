export interface MigrationVersion {
  version: string;
  name: string;
  description?: string;
  executedAt: number;
  checksum: string;
}

export interface VersionInfo {
  current: string;
  latest: string;
  isUpToDate: boolean;
  pendingCount: number;
}

export class MigrationVersioning {
  private connection: SQLiteConnection;

  constructor(connection: SQLiteConnection) {
    this.connection = connection;
  }

  async getCurrentVersion(): Promise<string | null> {
    const result = await this.connection.query(
      'SELECT version FROM migrations ORDER BY executed_at DESC LIMIT 1'
    );
    return result.length > 0 ? result[0].version : null;
  }

  async getLatestVersion(migrations: any[]): Promise<string> {
    if (migrations.length === 0) return '0.0.0';

    // Sort migrations by version and return the latest
    const sortedMigrations = migrations.sort((a, b) =>
      this.compareVersions(a.version, b.version)
    );

    return sortedMigrations[sortedMigrations.length - 1].version;
  }

  async getVersionInfo(migrations: any[]): Promise<VersionInfo> {
    const current = await this.getCurrentVersion();
    const latest = await this.getLatestVersion(migrations);
    const pendingCount = await this.getPendingCount(migrations);

    return {
      current: current || '0.0.0',
      latest,
      isUpToDate: current === latest,
      pendingCount,
    };
  }

  async getPendingCount(migrations: any[]): Promise<number> {
    const executedVersions = await this.getExecutedVersions();
    return migrations.filter(m => !executedVersions.includes(m.version)).length;
  }

  async getExecutedVersions(): Promise<string[]> {
    const result = await this.connection.query(
      'SELECT version FROM migrations ORDER BY executed_at ASC'
    );
    return result.map(row => row.version);
  }

  async getMigrationHistory(): Promise<MigrationVersion[]> {
    const result = await this.connection.query(
      'SELECT version, name, description, executed_at, checksum FROM migrations ORDER BY executed_at ASC'
    );

    return result.map(row => ({
      version: row.version,
      name: row.name,
      description: row.description,
      executedAt: row.executed_at,
      checksum: row.checksum,
    }));
  }

  async validateMigrationIntegrity(): Promise<{
    isValid: boolean;
    issues: string[];
  }> {
    const issues: string[] = [];
    const history = await this.getMigrationHistory();

    // Check for duplicate versions
    const versions = history.map(h => h.version);
    const duplicates = versions.filter((version, index) =>
      versions.indexOf(version) !== index
    );

    if (duplicates.length > 0) {
      issues.push(`Duplicate migration versions found: ${duplicates.join(', ')}`);
    }

    // Check for missing migrations (gaps in sequence)
    const sortedVersions = versions.sort((a, b) => this.compareVersions(a, b));
    for (let i = 1; i < sortedVersions.length; i++) {
      const prev = this.parseVersion(sortedVersions[i - 1]);
      const curr = this.parseVersion(sortedVersions[i]);

      if (this.compareVersions(curr, prev) <= 0) {
        issues.push(`Migration versions out of order: ${sortedVersions[i - 1]} -> ${sortedVersions[i]}`);
      }
    }

    return {
      isValid: issues.length === 0,
      issues,
    };
  }

  private compareVersions(versionA: string, versionB: string): number {
    const a = this.parseVersion(versionA);
    const b = this.parseVersion(versionB);

    for (let i = 0; i < Math.max(a.length, b.length); i++) {
      const aPart = a[i] || 0;
      const bPart = b[i] || 0;

      if (aPart < bPart) return -1;
      if (aPart > bPart) return 1;
    }

    return 0;
  }

  private parseVersion(version: string): number[] {
    return version.split('.').map(part => {
      const num = parseInt(part, 10);
      return isNaN(num) ? 0 : num;
    });
  }

  async createVersionTag(version: string, tag: string): Promise<void> {
    await this.connection.execute(
      'INSERT OR REPLACE INTO migration_tags (version, tag, created_at) VALUES (?, ?, ?)',
      [version, tag, Date.now()]
    );
  }

  async getVersionTags(): Promise<{ version: string; tag: string; createdAt: number }[]> {
    const result = await this.connection.query(
      'SELECT version, tag, created_at FROM migration_tags ORDER BY created_at DESC'
    );

    return result.map(row => ({
      version: row.version,
      tag: row.tag,
      createdAt: row.created_at,
    }));
  }

  async getVersionByTag(tag: string): Promise<string | null> {
    const result = await this.connection.query(
      'SELECT version FROM migration_tags WHERE tag = ?',
      [tag]
    );

    return result.length > 0 ? result[0].version : null;
  }
}
