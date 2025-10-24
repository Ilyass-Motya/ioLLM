export interface DocumentEmbedding {
  id: string;
  chunkId: string;
  documentId: string;
  stackId: string;
  text: string;
  embedding: number[];
  metadata: DocumentMetadata;
  createdAt: number;
}

export interface DocumentMetadata {
  filename: string;
  page?: number;
  section?: string;
  startChar?: number;
  endChar?: number;
  fileType?: string;
  fileSize?: number;
  language?: string;
  tags?: string[];
}

export interface CreateDocumentEmbeddingData {
  id: string;
  chunkId: string;
  documentId: string;
  stackId: string;
  text: string;
  embedding: number[];
  metadata: DocumentMetadata;
}

export class DocumentEmbeddingModel {
  constructor(
    public id: string,
    public chunkId: string,
    public documentId: string,
    public stackId: string,
    public text: string,
    public embedding: number[],
    public metadata: DocumentMetadata,
    public createdAt: number = Date.now()
  ) { }

  static fromDatabaseRow(row: any): DocumentEmbeddingModel {
    return new DocumentEmbeddingModel(
      row.id,
      row.chunk_id,
      row.document_id,
      row.stack_id,
      row.text,
      row.embedding,
      typeof row.metadata === 'string' ? JSON.parse(row.metadata) : row.metadata,
      row.created_at
    );
  }

  toDatabaseRow(): any {
    return {
      id: this.id,
      chunk_id: this.chunkId,
      document_id: this.documentId,
      stack_id: this.stackId,
      text: this.text,
      embedding: this.embedding,
      metadata: JSON.stringify(this.metadata),
      created_at: this.createdAt,
    };
  }

  getEmbeddingDimensions(): number {
    return this.embedding.length;
  }

  getTextLength(): number {
    return this.text.length;
  }

  getWordCount(): number {
    return this.text.split(/\s+/).filter(word => word.length > 0).length;
  }

  hasMetadata(key: keyof DocumentMetadata): boolean {
    return this.metadata[key] !== undefined;
  }

  getMetadata(key: keyof DocumentMetadata): any {
    return this.metadata[key];
  }

  setMetadata(key: keyof DocumentMetadata, value: any): void {
    this.metadata[key] = value;
  }

  addTag(tag: string): void {
    if (!this.metadata.tags) {
      this.metadata.tags = [];
    }
    if (!this.metadata.tags.includes(tag)) {
      this.metadata.tags.push(tag);
    }
  }

  removeTag(tag: string): void {
    if (this.metadata.tags) {
      this.metadata.tags = this.metadata.tags.filter(t => t !== tag);
    }
  }

  hasTag(tag: string): boolean {
    return this.metadata.tags?.includes(tag) || false;
  }

  toJSON(): DocumentEmbedding {
    return {
      id: this.id,
      chunkId: this.chunkId,
      documentId: this.documentId,
      stackId: this.stackId,
      text: this.text,
      embedding: this.embedding,
      metadata: this.metadata,
      createdAt: this.createdAt,
    };
  }
}
