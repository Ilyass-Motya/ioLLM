import { LanceDBConnection } from './lancedb';
import { SQLiteConnection } from './sqlite';

export interface QueryPlan {
  query: string;
  estimatedCost: number;
  indexes: string[];
  recommendations: string[];
}

export interface OptimizationResult {
  originalQuery: string;
  optimizedQuery: string;
  improvements: string[];
  estimatedSpeedup: number;
}

export class DatabaseQueryOptimizer {
  private sqliteConnection: SQLiteConnection;
  private lancedbConnection: LanceDBConnection;

  constructor(sqliteConnection: SQLiteConnection, lancedbConnection: LanceDBConnection) {
    this.sqliteConnection = sqliteConnection;
    this.lancedbConnection = lancedbConnection;
  }

  async analyzeSQLiteQuery(query: string): Promise<QueryPlan> {
    const db = this.sqliteConnection.getDatabase();
    if (!db) {
      throw new Error('SQLite database not connected');
    }

    try {
      // Get query plan
      const plan = db.prepare(`EXPLAIN QUERY PLAN ${query}`).all();

      // Analyze the plan
      const indexes: string[] = [];
      const recommendations: string[] = [];
      let estimatedCost = 0;

      for (const step of plan) {
        const detail = step.detail || '';

        // Extract index usage
        if (detail.includes('USING INDEX')) {
          const indexMatch = detail.match(/USING INDEX (\w+)/);
          if (indexMatch) {
            indexes.push(indexMatch[1]);
          }
        }

        // Check for table scans
        if (detail.includes('SCAN TABLE')) {
          const tableMatch = detail.match(/SCAN TABLE (\w+)/);
          if (tableMatch) {
            recommendations.push(`Consider adding index for table ${tableMatch[1]}`);
            estimatedCost += 1000; // High cost for table scans
          }
        }

        // Check for sorts
        if (detail.includes('USE TEMP B-TREE FOR ORDER BY')) {
          recommendations.push('Consider adding index for ORDER BY clause');
          estimatedCost += 500;
        }

        // Check for joins
        if (detail.includes('JOIN')) {
          estimatedCost += 100;
        }
      }

      return {
        query,
        estimatedCost,
        indexes,
        recommendations,
      };
    } catch (error) {
      throw new Error(`Failed to analyze query: ${error}`);
    }
  }

  async optimizeSQLiteQuery(query: string): Promise<OptimizationResult> {
    const plan = await this.analyzeSQLiteQuery(query);
    const improvements: string[] = [];
    let optimizedQuery = query;
    let estimatedSpeedup = 1;

    // Add LIMIT if missing and query could benefit
    if (!query.toUpperCase().includes('LIMIT') && !query.toUpperCase().includes('COUNT')) {
      optimizedQuery += ' LIMIT 1000';
      improvements.push('Added LIMIT clause to prevent large result sets');
      estimatedSpeedup *= 2;
    }

    // Suggest indexes based on WHERE clauses
    const whereMatch = query.match(/WHERE\s+(.+?)(?:\s+ORDER\s+BY|\s+GROUP\s+BY|\s+LIMIT|$)/i);
    if (whereMatch) {
      const whereClause = whereMatch[1];
      const columnMatches = whereClause.match(/(\w+)\s*[=<>!]/g);
      if (columnMatches) {
        for (const match of columnMatches) {
          const column = match.split(/\s*[=<>!]/)[0];
          improvements.push(`Consider adding index on column: ${column}`);
        }
      }
    }

    // Suggest covering indexes
    const selectMatch = query.match(/SELECT\s+(.+?)\s+FROM/i);
    if (selectMatch) {
      const selectClause = selectMatch[1];
      if (selectClause !== '*') {
        improvements.push('Consider using covering index for selected columns');
        estimatedSpeedup *= 1.5;
      }
    }

    return {
      originalQuery: query,
      optimizedQuery,
      improvements,
      estimatedSpeedup,
    };
  }

  async createRecommendedIndexes(): Promise<string[]> {
    const createdIndexes: string[] = [];
    const db = this.sqliteConnection.getDatabase();
    if (!db) {
      throw new Error('SQLite database not connected');
    }

    // Common indexes for ioLLM tables
    const recommendedIndexes = [
      {
        name: 'idx_messages_conversation_created',
        query: 'CREATE INDEX IF NOT EXISTS idx_messages_conversation_created ON messages(conversation_id, created_at)',
        description: 'Optimize message queries by conversation and time'
      },
      {
        name: 'idx_conversations_workspace_updated',
        query: 'CREATE INDEX IF NOT EXISTS idx_conversations_workspace_updated ON conversations(workspace_id, updated_at)',
        description: 'Optimize conversation queries by workspace and time'
      },
      {
        name: 'idx_personas_workspace_name',
        query: 'CREATE INDEX IF NOT EXISTS idx_personas_workspace_name ON personas(workspace_id, name)',
        description: 'Optimize persona queries by workspace and name'
      },
      {
        name: 'idx_documents_stack_status',
        query: 'CREATE INDEX IF NOT EXISTS idx_documents_stack_status ON documents(stack_id, status)',
        description: 'Optimize document queries by stack and status'
      },
      {
        name: 'idx_api_keys_provider',
        query: 'CREATE INDEX IF NOT EXISTS idx_api_keys_provider ON api_keys(provider)',
        description: 'Optimize API key queries by provider'
      }
    ];

    for (const index of recommendedIndexes) {
      try {
        db.exec(index.query);
        createdIndexes.push(index.name);
        console.log(`✅ Created index: ${index.name} - ${index.description}`);
      } catch (error) {
        console.warn(`Failed to create index ${index.name}:`, error);
      }
    }

    return createdIndexes;
  }

  async optimizeLanceDBQueries(): Promise<void> {
    try {
      const tableNames = await this.lancedbConnection.listTables();

      for (const tableName of tableNames) {
        if (tableName === 'embeddings') {
          const table = await this.lancedbConnection.getTable(tableName);

          // Create IVF_PQ index for vector search performance
          try {
            await table.createIndex('embedding', {
              type: 'IVF_PQ',
              num_partitions: 256,
              num_sub_vectors: 64,
            });
            console.log('✅ Created IVF_PQ index for embeddings table');
          } catch (error) {
            console.warn('Failed to create IVF_PQ index:', error);
          }
        }
      }
    } catch (error) {
      console.warn('LanceDB optimization failed:', error);
    }
  }

  async getDatabaseStats(): Promise<{
    sqlite: {
      pageCount: number;
      pageSize: number;
      cacheSize: number;
      databaseSize: number;
    };
    lancedb: {
      tableCount: number;
      totalRows: number;
    };
  }> {
    const db = this.sqliteConnection.getDatabase();
    if (!db) {
      throw new Error('SQLite database not connected');
    }

    const sqliteStats = {
      pageCount: db.pragma('page_count', { simple: true }) as number,
      pageSize: db.pragma('page_size', { simple: true }) as number,
      cacheSize: db.pragma('cache_size', { simple: true }) as number,
      databaseSize: 0,
    };
    sqliteStats.databaseSize = sqliteStats.pageCount * sqliteStats.pageSize;

    const lancedbTableNames = await this.lancedbConnection.listTables();
    let totalRows = 0;

    for (const tableName of lancedbTableNames) {
      try {
        const table = await this.lancedbConnection.getTable(tableName);
        const count = await table.countRows();
        totalRows += count;
      } catch (error) {
        console.warn(`Failed to get row count for table ${tableName}:`, error);
      }
    }

    return {
      sqlite: sqliteStats,
      lancedb: {
        tableCount: lancedbTableNames.length,
        totalRows,
      },
    };
  }

  async runMaintenance(): Promise<void> {
    const db = this.sqliteConnection.getDatabase();
    if (!db) {
      throw new Error('SQLite database not connected');
    }

    // Run VACUUM to reclaim space
    db.exec('VACUUM');
    console.log('✅ Database vacuum completed');

    // Update statistics
    db.exec('ANALYZE');
    console.log('✅ Database analysis completed');

    // Optimize query planner
    db.pragma('optimize');
    console.log('✅ Query planner optimization completed');
  }
}
