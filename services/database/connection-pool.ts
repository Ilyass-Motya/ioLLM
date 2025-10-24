import { LanceDBConnection } from './lancedb';
import { SQLiteConnection } from './sqlite';

export interface PoolConfig {
  maxConnections: number;
  minConnections: number;
  acquireTimeoutMs: number;
  releaseTimeoutMs: number;
  idleTimeoutMs: number;
}

export interface PoolStats {
  totalConnections: number;
  activeConnections: number;
  idleConnections: number;
  waitingRequests: number;
  totalRequests: number;
  averageWaitTime: number;
}

export class ConnectionPool<T> {
  private connections: T[] = [];
  private activeConnections: Set<T> = new Set();
  private waitingQueue: Array<{
    resolve: (connection: T) => void;
    reject: (error: Error) => void;
    timestamp: number;
  }> = [];

  private config: PoolConfig;
  private stats = {
    totalRequests: 0,
    totalWaitTime: 0,
  };

  constructor(
    private createConnection: () => Promise<T>,
    private destroyConnection: (connection: T) => Promise<void>,
    config: Partial<PoolConfig> = {}
  ) {
    this.config = {
      maxConnections: config.maxConnections || 10,
      minConnections: config.minConnections || 2,
      acquireTimeoutMs: config.acquireTimeoutMs || 30000,
      releaseTimeoutMs: config.releaseTimeoutMs || 5000,
      idleTimeoutMs: config.idleTimeoutMs || 300000, // 5 minutes
    };
  }

  async initialize(): Promise<void> {
    // Create minimum connections
    for (let i = 0; i < this.config.minConnections; i++) {
      const connection = await this.createConnection();
      this.connections.push(connection);
    }
  }

  async acquire(): Promise<T> {
    this.stats.totalRequests++;
    const startTime = Date.now();

    // Check if we have an idle connection
    if (this.connections.length > 0) {
      const connection = this.connections.pop()!;
      this.activeConnections.add(connection);
      this.stats.totalWaitTime += Date.now() - startTime;
      return connection;
    }

    // Check if we can create a new connection
    if (this.activeConnections.size < this.config.maxConnections) {
      try {
        const connection = await this.createConnection();
        this.activeConnections.add(connection);
        this.stats.totalWaitTime += Date.now() - startTime;
        return connection;
      } catch (error) {
        throw new Error(`Failed to create new connection: ${error}`);
      }
    }

    // Wait for a connection to become available
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        const index = this.waitingQueue.findIndex(item => item.resolve === resolve);
        if (index !== -1) {
          this.waitingQueue.splice(index, 1);
        }
        reject(new Error('Connection acquisition timeout'));
      }, this.config.acquireTimeoutMs);

      this.waitingQueue.push({
        resolve: (connection: T) => {
          clearTimeout(timeout);
          resolve(connection);
        },
        reject: (error: Error) => {
          clearTimeout(timeout);
          reject(error);
        },
        timestamp: Date.now(),
      });
    });
  }

  async release(connection: T): Promise<void> {
    if (!this.activeConnections.has(connection)) {
      throw new Error('Connection not found in active connections');
    }

    this.activeConnections.delete(connection);

    // Check if there are waiting requests
    if (this.waitingQueue.length > 0) {
      const { resolve } = this.waitingQueue.shift()!;
      this.activeConnections.add(connection);
      resolve(connection);
      return;
    }

    // Return connection to pool if under max connections
    if (this.connections.length < this.config.maxConnections - this.activeConnections.size) {
      this.connections.push(connection);
    } else {
      // Destroy excess connection
      await this.destroyConnection(connection);
    }
  }

  async destroy(connection: T): Promise<void> {
    this.activeConnections.delete(connection);
    const index = this.connections.indexOf(connection);
    if (index !== -1) {
      this.connections.splice(index, 1);
    }
    await this.destroyConnection(connection);
  }

  async close(): Promise<void> {
    // Close all idle connections
    const closePromises = this.connections.map(connection =>
      this.destroyConnection(connection)
    );
    await Promise.all(closePromises);
    this.connections = [];

    // Reject all waiting requests
    this.waitingQueue.forEach(({ reject }) => {
      reject(new Error('Connection pool closed'));
    });
    this.waitingQueue = [];
  }

  getStats(): PoolStats {
    const totalConnections = this.connections.length + this.activeConnections.size;
    const activeConnections = this.activeConnections.size;
    const idleConnections = this.connections.length;
    const waitingRequests = this.waitingQueue.length;
    const totalRequests = this.stats.totalRequests;
    const averageWaitTime = totalRequests > 0 ? this.stats.totalWaitTime / totalRequests : 0;

    return {
      totalConnections,
      activeConnections,
      idleConnections,
      waitingRequests,
      totalRequests,
      averageWaitTime,
    };
  }

  async healthCheck(): Promise<boolean> {
    try {
      // Try to acquire and release a connection
      const connection = await this.acquire();
      await this.release(connection);
      return true;
    } catch (error) {
      return false;
    }
  }
}

export class DatabaseConnectionPool {
  private sqlitePool: ConnectionPool<SQLiteConnection>;
  private lancedbPool: ConnectionPool<LanceDBConnection>;

  constructor(
    private createSQLiteConnection: () => Promise<SQLiteConnection>,
    private createLanceDBConnection: () => Promise<LanceDBConnection>,
    private destroySQLiteConnection: (conn: SQLiteConnection) => Promise<void>,
    private destroyLanceDBConnection: (conn: LanceDBConnection) => Promise<void>,
    config: Partial<PoolConfig> = {}
  ) {
    this.sqlitePool = new ConnectionPool(
      this.createSQLiteConnection,
      this.destroySQLiteConnection,
      config
    );

    this.lancedbPool = new ConnectionPool(
      this.createLanceDBConnection,
      this.destroyLanceDBConnection,
      config
    );
  }

  async initialize(): Promise<void> {
    await Promise.all([
      this.sqlitePool.initialize(),
      this.lancedbPool.initialize(),
    ]);
  }

  async getSQLiteConnection(): Promise<SQLiteConnection> {
    return await this.sqlitePool.acquire();
  }

  async releaseSQLiteConnection(connection: SQLiteConnection): Promise<void> {
    await this.sqlitePool.release(connection);
  }

  async getLanceDBConnection(): Promise<LanceDBConnection> {
    return await this.lancedbPool.acquire();
  }

  async releaseLanceDBConnection(connection: LanceDBConnection): Promise<void> {
    await this.lancedbPool.release(connection);
  }

  async close(): Promise<void> {
    await Promise.all([
      this.sqlitePool.close(),
      this.lancedbPool.close(),
    ]);
  }

  getStats(): {
    sqlite: PoolStats;
    lancedb: PoolStats;
  } {
    return {
      sqlite: this.sqlitePool.getStats(),
      lancedb: this.lancedbPool.getStats(),
    };
  }

  async healthCheck(): Promise<{
    sqlite: boolean;
    lancedb: boolean;
  }> {
    return {
      sqlite: await this.sqlitePool.healthCheck(),
      lancedb: await this.lancedbPool.healthCheck(),
    };
  }
}
