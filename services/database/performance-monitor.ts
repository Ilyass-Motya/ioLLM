import { LanceDBConnection } from './lancedb';
import { SQLiteConnection } from './sqlite';

export interface QueryMetrics {
  query: string;
  duration: number;
  timestamp: number;
  success: boolean;
  error?: string;
}

export interface PerformanceStats {
  totalQueries: number;
  averageDuration: number;
  slowestQuery: QueryMetrics | null;
  errorRate: number;
  queriesPerSecond: number;
}

export class DatabasePerformanceMonitor {
  private sqliteConnection: SQLiteConnection;
  private lancedbConnection: LanceDBConnection;
  private metrics: QueryMetrics[] = [];
  private maxMetrics = 1000; // Keep last 1000 queries

  constructor(sqliteConnection: SQLiteConnection, lancedbConnection: LanceDBConnection) {
    this.sqliteConnection = sqliteConnection;
    this.lancedbConnection = lancedbConnection;
  }

  async executeWithMetrics<T>(
    query: string,
    executor: () => Promise<T>,
    type: 'sqlite' | 'lancedb' = 'sqlite'
  ): Promise<T> {
    const startTime = Date.now();
    let success = true;
    let error: string | undefined;

    try {
      const result = await executor();
      return result;
    } catch (err) {
      success = false;
      error = err instanceof Error ? err.message : String(err);
      throw err;
    } finally {
      const duration = Date.now() - startTime;
      this.recordMetric({
        query,
        duration,
        timestamp: startTime,
        success,
        error,
      });
    }
  }

  private recordMetric(metric: QueryMetrics): void {
    this.metrics.push(metric);

    // Keep only the last maxMetrics entries
    if (this.metrics.length > this.maxMetrics) {
      this.metrics = this.metrics.slice(-this.maxMetrics);
    }
  }

  getStats(timeWindowMs: number = 60000): PerformanceStats {
    const now = Date.now();
    const recentMetrics = this.metrics.filter(
      metric => now - metric.timestamp <= timeWindowMs
    );

    if (recentMetrics.length === 0) {
      return {
        totalQueries: 0,
        averageDuration: 0,
        slowestQuery: null,
        errorRate: 0,
        queriesPerSecond: 0,
      };
    }

    const totalQueries = recentMetrics.length;
    const totalDuration = recentMetrics.reduce((sum, metric) => sum + metric.duration, 0);
    const averageDuration = totalDuration / totalQueries;

    const slowestQuery = recentMetrics.reduce((slowest, current) =>
      current.duration > slowest.duration ? current : slowest
    );

    const errorCount = recentMetrics.filter(metric => !metric.success).length;
    const errorRate = errorCount / totalQueries;

    const timeWindowSeconds = timeWindowMs / 1000;
    const queriesPerSecond = totalQueries / timeWindowSeconds;

    return {
      totalQueries,
      averageDuration,
      slowestQuery,
      errorRate,
      queriesPerSecond,
    };
  }

  getSlowQueries(thresholdMs: number = 1000): QueryMetrics[] {
    return this.metrics
      .filter(metric => metric.duration >= thresholdMs)
      .sort((a, b) => b.duration - a.duration);
  }

  getErrorQueries(): QueryMetrics[] {
    return this.metrics
      .filter(metric => !metric.success)
      .sort((a, b) => b.timestamp - a.timestamp);
  }

  getRecentMetrics(count: number = 100): QueryMetrics[] {
    return this.metrics
      .slice(-count)
      .sort((a, b) => b.timestamp - a.timestamp);
  }

  clearMetrics(): void {
    this.metrics = [];
  }

  async getSQLiteStats(): Promise<{
    pageCount: number;
    pageSize: number;
    cacheSize: number;
    memoryUsed: number;
    databaseSize: number;
  }> {
    const db = this.sqliteConnection.getDatabase();
    if (!db) {
      throw new Error('SQLite database not connected');
    }

    const pageCount = db.pragma('page_count', { simple: true }) as number;
    const pageSize = db.pragma('page_size', { simple: true }) as number;
    const cacheSize = db.pragma('cache_size', { simple: true }) as number;
    const memoryUsed = db.pragma('memory_used', { simple: true }) as number;

    return {
      pageCount,
      pageSize,
      cacheSize,
      memoryUsed,
      databaseSize: pageCount * pageSize,
    };
  }

  async getLanceDBStats(): Promise<{
    tableCount: number;
    tableNames: string[];
    totalRows: number;
  }> {
    const tableNames = await this.lancedbConnection.listTables();
    let totalRows = 0;

    for (const tableName of tableNames) {
      try {
        const table = await this.lancedbConnection.getTable(tableName);
        const count = await table.countRows();
        totalRows += count;
      } catch (error) {
        console.warn(`Failed to get row count for table ${tableName}:`, error);
      }
    }

    return {
      tableCount: tableNames.length,
      tableNames,
      totalRows,
    };
  }

  async optimizeSQLite(): Promise<void> {
    const db = this.sqliteConnection.getDatabase();
    if (!db) {
      throw new Error('SQLite database not connected');
    }

    // Analyze tables for better query planning
    db.pragma('analysis_limit = 1000');
    db.pragma('optimize');

    // Set cache size to 2MB
    db.pragma('cache_size = 2000');

    // Enable WAL mode for better concurrency
    db.pragma('journal_mode = WAL');

    // Set busy timeout
    db.pragma('busy_timeout = 5000');

    console.log('✅ SQLite optimization completed');
  }

  async optimizeLanceDB(): Promise<void> {
    try {
      // Create indexes for better search performance
      const tableNames = await this.lancedbConnection.listTables();

      for (const tableName of tableNames) {
        if (tableName === 'embeddings') {
          const table = await this.lancedbConnection.getTable(tableName);

          // Create IVF_PQ index for better vector search performance
          await table.createIndex('embedding', {
            type: 'IVF_PQ',
            num_partitions: 256,
            num_sub_vectors: 64,
          });
        }
      }

      console.log('✅ LanceDB optimization completed');
    } catch (error) {
      console.warn('LanceDB optimization failed:', error);
    }
  }

  async getRecommendations(): Promise<string[]> {
    const recommendations: string[] = [];
    const stats = this.getStats();

    // Check for slow queries
    if (stats.averageDuration > 1000) {
      recommendations.push('Consider optimizing slow queries (average > 1s)');
    }

    // Check for high error rate
    if (stats.errorRate > 0.1) {
      recommendations.push('High error rate detected (>10%), check query syntax and database health');
    }

    // Check for low throughput
    if (stats.queriesPerSecond < 1) {
      recommendations.push('Low query throughput detected, consider connection pooling');
    }

    // Check for slowest query
    if (stats.slowestQuery && stats.slowestQuery.duration > 5000) {
      recommendations.push(`Very slow query detected: ${stats.slowestQuery.query.substring(0, 100)}...`);
    }

    return recommendations;
  }
}
