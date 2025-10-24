import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { LanceDBConnection } from '../../../services/database/lancedb';
import { LanceDBQueries } from '../../../services/database/lancedb/queries';
import { DocumentEmbeddingModel } from '../../../services/database/models/document-embedding';

describe('LanceDB Database', () => {
  let connection: LanceDBConnection;
  let queries: LanceDBQueries;

  beforeEach(async () => {
    connection = new LanceDBConnection({
      databasePath: './test-lancedb', // Use test directory
    });
    await connection.connect();
    queries = new LanceDBQueries(connection);

    // Create embeddings table for tests
    await queries.createEmbeddingsTable();
  });

  afterEach(async () => {
    await connection.disconnect();
  });

  describe('Connection', () => {
    it('should connect to LanceDB', async () => {
      expect(connection.isConnected()).toBe(true);
    });

    it('should list tables', async () => {
      const tables = await connection.listTables();
      expect(tables).toContain('embeddings');
    });

    it('should check if table exists', async () => {
      const exists = await connection.tableExists('embeddings');
      expect(exists).toBe(true);
    });
  });

  describe('Embedding Operations', () => {
    it('should insert single embedding', async () => {
      const embedding = new DocumentEmbeddingModel(
        'embedding-1',
        'chunk-1',
        'document-1',
        'stack-1',
        'This is a test document chunk.',
        [0.1, 0.2, 0.3, 0.4, 0.5], // 5-dimensional embedding for test
        {
          filename: 'test.pdf',
          page: 1,
          section: 'introduction',
        }
      );

      await queries.insertEmbedding(embedding.toJSON());

      const embeddings = await queries.getEmbeddingsByDocument('document-1');
      expect(embeddings).toHaveLength(1);
      expect(embeddings[0].text).toBe('This is a test document chunk.');
    });

    it('should insert multiple embeddings', async () => {
      const embeddings = [
        new DocumentEmbeddingModel(
          'embedding-1',
          'chunk-1',
          'document-1',
          'stack-1',
          'First chunk',
          [0.1, 0.2, 0.3, 0.4, 0.5],
          { filename: 'test.pdf', page: 1 }
        ),
        new DocumentEmbeddingModel(
          'embedding-2',
          'chunk-2',
          'document-1',
          'stack-1',
          'Second chunk',
          [0.6, 0.7, 0.8, 0.9, 1.0],
          { filename: 'test.pdf', page: 2 }
        ),
      ];

      await queries.insertEmbeddings(embeddings.map(e => e.toJSON()));

      const retrieved = await queries.getEmbeddingsByDocument('document-1');
      expect(retrieved).toHaveLength(2);
    });

    it('should search similar embeddings', async () => {
      // Insert test embeddings
      const embeddings = [
        {
          id: 'embedding-1',
          chunk_id: 'chunk-1',
          document_id: 'document-1',
          stack_id: 'stack-1',
          text: 'Machine learning is a subset of artificial intelligence.',
          embedding: [0.1, 0.2, 0.3, 0.4, 0.5],
          metadata: { filename: 'ml.pdf', page: 1 },
          created_at: Date.now(),
        },
        {
          id: 'embedding-2',
          chunk_id: 'chunk-2',
          document_id: 'document-2',
          stack_id: 'stack-1',
          text: 'Deep learning uses neural networks with multiple layers.',
          embedding: [0.6, 0.7, 0.8, 0.9, 1.0],
          metadata: { filename: 'dl.pdf', page: 1 },
          created_at: Date.now(),
        },
      ];

      await queries.insertEmbeddings(embeddings);

      // Search for similar embeddings
      const queryEmbedding = [0.15, 0.25, 0.35, 0.45, 0.55]; // Similar to first embedding
      const results = await queries.searchSimilar(queryEmbedding, 'stack-1', 2, 0.5);

      expect(results).toHaveLength(1);
      expect(results[0].text).toBe('Machine learning is a subset of artificial intelligence.');
    });

    it('should search across multiple stacks', async () => {
      // Insert embeddings for different stacks
      const embeddings = [
        {
          id: 'embedding-1',
          chunk_id: 'chunk-1',
          document_id: 'document-1',
          stack_id: 'stack-1',
          text: 'Python is a programming language.',
          embedding: [0.1, 0.2, 0.3, 0.4, 0.5],
          metadata: { filename: 'python.pdf' },
          created_at: Date.now(),
        },
        {
          id: 'embedding-2',
          chunk_id: 'chunk-2',
          document_id: 'document-2',
          stack_id: 'stack-2',
          text: 'JavaScript is used for web development.',
          embedding: [0.6, 0.7, 0.8, 0.9, 1.0],
          metadata: { filename: 'js.pdf' },
          created_at: Date.now(),
        },
      ];

      await queries.insertEmbeddings(embeddings);

      const queryEmbedding = [0.15, 0.25, 0.35, 0.45, 0.55];
      const results = await queries.searchSimilarAcrossStacks(queryEmbedding, ['stack-1', 'stack-2'], 2, 0.5);

      expect(results).toHaveLength(1);
      expect(results[0].stack_id).toBe('stack-1');
    });

    it('should get embeddings by stack', async () => {
      const embeddings = [
        {
          id: 'embedding-1',
          chunk_id: 'chunk-1',
          document_id: 'document-1',
          stack_id: 'stack-1',
          text: 'First chunk in stack-1',
          embedding: [0.1, 0.2, 0.3, 0.4, 0.5],
          metadata: { filename: 'doc1.pdf' },
          created_at: Date.now(),
        },
        {
          id: 'embedding-2',
          chunk_id: 'chunk-2',
          document_id: 'document-2',
          stack_id: 'stack-1',
          text: 'Second chunk in stack-1',
          embedding: [0.6, 0.7, 0.8, 0.9, 1.0],
          metadata: { filename: 'doc2.pdf' },
          created_at: Date.now(),
        },
      ];

      await queries.insertEmbeddings(embeddings);

      const stackEmbeddings = await queries.getEmbeddingsByStack('stack-1');
      expect(stackEmbeddings).toHaveLength(2);
    });

    it('should delete embeddings by document', async () => {
      const embeddings = [
        {
          id: 'embedding-1',
          chunk_id: 'chunk-1',
          document_id: 'document-1',
          stack_id: 'stack-1',
          text: 'Chunk 1',
          embedding: [0.1, 0.2, 0.3, 0.4, 0.5],
          metadata: { filename: 'doc.pdf' },
          created_at: Date.now(),
        },
        {
          id: 'embedding-2',
          chunk_id: 'chunk-2',
          document_id: 'document-1',
          stack_id: 'stack-1',
          text: 'Chunk 2',
          embedding: [0.6, 0.7, 0.8, 0.9, 1.0],
          metadata: { filename: 'doc.pdf' },
          created_at: Date.now(),
        },
      ];

      await queries.insertEmbeddings(embeddings);
      await queries.deleteEmbeddingsByDocument('document-1');

      const remaining = await queries.getEmbeddingsByDocument('document-1');
      expect(remaining).toHaveLength(0);
    });

    it('should delete embeddings by stack', async () => {
      const embeddings = [
        {
          id: 'embedding-1',
          chunk_id: 'chunk-1',
          document_id: 'document-1',
          stack_id: 'stack-1',
          text: 'Chunk in stack-1',
          embedding: [0.1, 0.2, 0.3, 0.4, 0.5],
          metadata: { filename: 'doc.pdf' },
          created_at: Date.now(),
        },
      ];

      await queries.insertEmbeddings(embeddings);
      await queries.deleteEmbeddingsByStack('stack-1');

      const remaining = await queries.getEmbeddingsByStack('stack-1');
      expect(remaining).toHaveLength(0);
    });

    it('should get embedding count', async () => {
      const embeddings = [
        {
          id: 'embedding-1',
          chunk_id: 'chunk-1',
          document_id: 'document-1',
          stack_id: 'stack-1',
          text: 'Chunk 1',
          embedding: [0.1, 0.2, 0.3, 0.4, 0.5],
          metadata: { filename: 'doc.pdf' },
          created_at: Date.now(),
        },
        {
          id: 'embedding-2',
          chunk_id: 'chunk-2',
          document_id: 'document-2',
          stack_id: 'stack-1',
          text: 'Chunk 2',
          embedding: [0.6, 0.7, 0.8, 0.9, 1.0],
          metadata: { filename: 'doc.pdf' },
          created_at: Date.now(),
        },
      ];

      await queries.insertEmbeddings(embeddings);

      const totalCount = await queries.getEmbeddingCount();
      expect(totalCount).toBe(2);

      const stackCount = await queries.getEmbeddingCount('stack-1');
      expect(stackCount).toBe(2);
    });
  });

  describe('Index Operations', () => {
    it('should create index', async () => {
      await queries.createIndex('embedding_index', 'embedding', 'IVF_PQ');

      const indexes = await queries.listIndexes();
      expect(indexes).toContain('embedding_index');
    });

    it('should drop index', async () => {
      await queries.createIndex('test_index', 'embedding', 'IVF_PQ');
      await queries.dropIndex('test_index');

      const indexes = await queries.listIndexes();
      expect(indexes).not.toContain('test_index');
    });
  });
});

describe('DocumentEmbeddingModel', () => {
  it('should create embedding model', () => {
    const embedding = new DocumentEmbeddingModel(
      'embedding-1',
      'chunk-1',
      'document-1',
      'stack-1',
      'Test text content',
      [0.1, 0.2, 0.3, 0.4, 0.5],
      { filename: 'test.pdf', page: 1 }
    );

    expect(embedding.id).toBe('embedding-1');
    expect(embedding.text).toBe('Test text content');
    expect(embedding.getEmbeddingDimensions()).toBe(5);
  });

  it('should calculate text metrics', () => {
    const embedding = new DocumentEmbeddingModel(
      'embedding-1',
      'chunk-1',
      'document-1',
      'stack-1',
      'This is a test sentence with multiple words.',
      [0.1, 0.2, 0.3, 0.4, 0.5],
      { filename: 'test.pdf' }
    );

    expect(embedding.getTextLength()).toBe(50);
    expect(embedding.getWordCount()).toBe(9);
  });

  it('should manage tags', () => {
    const embedding = new DocumentEmbeddingModel(
      'embedding-1',
      'chunk-1',
      'document-1',
      'stack-1',
      'Test content',
      [0.1, 0.2, 0.3, 0.4, 0.5],
      { filename: 'test.pdf' }
    );

    embedding.addTag('important');
    embedding.addTag('technical');

    expect(embedding.hasTag('important')).toBe(true);
    expect(embedding.hasTag('technical')).toBe(true);
    expect(embedding.hasTag('irrelevant')).toBe(false);

    embedding.removeTag('technical');
    expect(embedding.hasTag('technical')).toBe(false);
  });

  it('should manage metadata', () => {
    const embedding = new DocumentEmbeddingModel(
      'embedding-1',
      'chunk-1',
      'document-1',
      'stack-1',
      'Test content',
      [0.1, 0.2, 0.3, 0.4, 0.5],
      { filename: 'test.pdf' }
    );

    embedding.setMetadata('language', 'en');
    expect(embedding.getMetadata('language')).toBe('en');

    expect(embedding.hasMetadata('language')).toBe(true);
    expect(embedding.hasMetadata('author')).toBe(false);
  });
});
