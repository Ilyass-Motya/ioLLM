import { DocumentEmbedding, LanceDBConnection } from './connection';

export interface SearchResult {
  id: string;
  chunk_id: string;
  document_id: string;
  stack_id: string;
  text: string;
  metadata: any;
  distance: number;
}

export class LanceDBQueries {
  constructor(private connection: LanceDBConnection) { }

  async createEmbeddingsTable(): Promise<void> {
    const tableName = 'embeddings';
    const exists = await this.connection.tableExists(tableName);

    if (!exists) {
      // Create table with schema for document embeddings
      const schema = [
        { name: 'id', type: 'string' },
        { name: 'chunk_id', type: 'string' },
        { name: 'document_id', type: 'string' },
        { name: 'stack_id', type: 'string' },
        { name: 'text', type: 'string' },
        { name: 'embedding', type: 'float32' }, // Will be vector of 1536 dimensions
        { name: 'metadata', type: 'string' }, // JSON string
        { name: 'created_at', type: 'int64' },
      ];

      await this.connection.createTable(tableName, schema);
    }
  }

  async insertEmbedding(embedding: DocumentEmbedding): Promise<void> {
    const table = await this.connection.getTable('embeddings');

    const data = {
      id: embedding.id,
      chunk_id: embedding.chunk_id,
      document_id: embedding.document_id,
      stack_id: embedding.stack_id,
      text: embedding.text,
      embedding: embedding.embedding,
      metadata: JSON.stringify(embedding.metadata),
      created_at: embedding.created_at,
    };

    await table.add([data]);
  }

  async insertEmbeddings(embeddings: DocumentEmbedding[]): Promise<void> {
    const table = await this.connection.getTable('embeddings');

    const data = embeddings.map(embedding => ({
      id: embedding.id,
      chunk_id: embedding.chunk_id,
      document_id: embedding.document_id,
      stack_id: embedding.stack_id,
      text: embedding.text,
      embedding: embedding.embedding,
      metadata: JSON.stringify(embedding.metadata),
      created_at: embedding.created_at,
    }));

    await table.add(data);
  }

  async searchSimilar(
    queryEmbedding: number[],
    stackId: string,
    topK: number = 5,
    threshold: number = 0.7
  ): Promise<SearchResult[]> {
    const table = await this.connection.getTable('embeddings');

    const results = await table
      .search(queryEmbedding)
      .where(`stack_id = '${stackId}'`)
      .limit(topK)
      .toArray();

    return results
      .filter(result => result.distance <= (1 - threshold)) // Convert similarity to distance
      .map(result => ({
        id: result.id,
        chunk_id: result.chunk_id,
        document_id: result.document_id,
        stack_id: result.stack_id,
        text: result.text,
        metadata: JSON.parse(result.metadata),
        distance: result.distance,
      }));
  }

  async searchSimilarAcrossStacks(
    queryEmbedding: number[],
    stackIds: string[],
    topK: number = 5,
    threshold: number = 0.7
  ): Promise<SearchResult[]> {
    const table = await this.connection.getTable('embeddings');

    const stackFilter = stackIds.map(id => `stack_id = '${id}'`).join(' OR ');

    const results = await table
      .search(queryEmbedding)
      .where(stackFilter)
      .limit(topK)
      .toArray();

    return results
      .filter(result => result.distance <= (1 - threshold))
      .map(result => ({
        id: result.id,
        chunk_id: result.chunk_id,
        document_id: result.document_id,
        stack_id: result.stack_id,
        text: result.text,
        metadata: JSON.parse(result.metadata),
        distance: result.distance,
      }));
  }

  async getEmbeddingsByDocument(documentId: string): Promise<DocumentEmbedding[]> {
    const table = await this.connection.getTable('embeddings');

    const results = await table
      .where(`document_id = '${documentId}'`)
      .toArray();

    return results.map(result => ({
      id: result.id,
      chunk_id: result.chunk_id,
      document_id: result.document_id,
      stack_id: result.stack_id,
      text: result.text,
      embedding: result.embedding,
      metadata: JSON.parse(result.metadata),
      created_at: result.created_at,
    }));
  }

  async getEmbeddingsByStack(stackId: string): Promise<DocumentEmbedding[]> {
    const table = await this.connection.getTable('embeddings');

    const results = await table
      .where(`stack_id = '${stackId}'`)
      .toArray();

    return results.map(result => ({
      id: result.id,
      chunk_id: result.chunk_id,
      document_id: result.document_id,
      stack_id: result.stack_id,
      text: result.text,
      embedding: result.embedding,
      metadata: JSON.parse(result.metadata),
      created_at: result.created_at,
    }));
  }

  async deleteEmbeddingsByDocument(documentId: string): Promise<void> {
    const table = await this.connection.getTable('embeddings');
    await table.delete(`document_id = '${documentId}'`);
  }

  async deleteEmbeddingsByStack(stackId: string): Promise<void> {
    const table = await this.connection.getTable('embeddings');
    await table.delete(`stack_id = '${stackId}'`);
  }

  async getEmbeddingCount(stackId?: string): Promise<number> {
    const table = await this.connection.getTable('embeddings');

    let query = table;
    if (stackId) {
      query = query.where(`stack_id = '${stackId}'`);
    }

    const results = await query.toArray();
    return results.length;
  }

  async createIndex(indexName: string, column: string, indexType: string = 'IVF_PQ'): Promise<void> {
    const table = await this.connection.getTable('embeddings');

    const indexConfig = {
      type: indexType,
      num_partitions: 256,
      num_sub_vectors: 64,
    };

    await table.createIndex(column, indexConfig);
  }

  async listIndexes(): Promise<string[]> {
    const table = await this.connection.getTable('embeddings');
    return await table.listIndices();
  }

  async dropIndex(indexName: string): Promise<void> {
    const table = await this.connection.getTable('embeddings');
    await table.dropIndex(indexName);
  }
}
