export interface SharedDocument {
  id: string;
  stackId: string;
  filename: string;
  fileType?: string;
  fileSize?: number;
  filePath?: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  chunkCount: number;
  metadata: DocumentFileMetadata;
  createdAt: number;
  updatedAt: number;
}

export interface DocumentFileMetadata {
  title?: string;
  author?: string;
  pages?: number;
  language?: string;
  tags?: string[];
  description?: string;
  source?: string;
  version?: string;
  checksum?: string;
}

export interface CreateSharedDocumentData {
  id: string;
  stackId: string;
  filename: string;
  fileType?: string;
  fileSize?: number;
  filePath?: string;
  metadata?: Partial<DocumentFileMetadata>;
}

export interface UpdateSharedDocumentData {
  filename?: string;
  fileType?: string;
  fileSize?: number;
  filePath?: string;
  status?: 'pending' | 'processing' | 'completed' | 'failed';
  chunkCount?: number;
  metadata?: Partial<DocumentFileMetadata>;
}

export class SharedDocumentModel {
  constructor(
    public id: string,
    public stackId: string,
    public filename: string,
    public fileType?: string,
    public fileSize?: number,
    public filePath?: string,
    public status: 'pending' | 'processing' | 'completed' | 'failed' = 'pending',
    public chunkCount: number = 0,
    public metadata: DocumentFileMetadata = {},
    public createdAt: number = Date.now(),
    public updatedAt: number = Date.now()
  ) { }

  static fromDatabaseRow(row: any): SharedDocumentModel {
    return new SharedDocumentModel(
      row.id,
      row.stack_id,
      row.filename,
      row.file_type,
      row.file_size,
      row.file_path,
      row.status,
      row.chunk_count,
      typeof row.metadata === 'string' ? JSON.parse(row.metadata) : row.metadata,
      row.created_at,
      row.updated_at
    );
  }

  toDatabaseRow(): any {
    return {
      id: this.id,
      stack_id: this.stackId,
      filename: this.filename,
      file_type: this.fileType,
      file_size: this.fileSize,
      file_path: this.filePath,
      status: this.status,
      chunk_count: this.chunkCount,
      metadata: JSON.stringify(this.metadata),
      created_at: this.createdAt,
      updated_at: this.updatedAt,
    };
  }

  update(data: UpdateSharedDocumentData): void {
    if (data.filename !== undefined) this.filename = data.filename;
    if (data.fileType !== undefined) this.fileType = data.fileType;
    if (data.fileSize !== undefined) this.fileSize = data.fileSize;
    if (data.filePath !== undefined) this.filePath = data.filePath;
    if (data.status !== undefined) this.status = data.status;
    if (data.chunkCount !== undefined) this.chunkCount = data.chunkCount;
    if (data.metadata !== undefined) {
      this.metadata = { ...this.metadata, ...data.metadata };
    }
    this.updatedAt = Date.now();
  }

  markAsProcessing(): void {
    this.status = 'processing';
    this.updatedAt = Date.now();
  }

  markAsCompleted(chunkCount: number): void {
    this.status = 'completed';
    this.chunkCount = chunkCount;
    this.updatedAt = Date.now();
  }

  markAsFailed(): void {
    this.status = 'failed';
    this.updatedAt = Date.now();
  }

  isCompleted(): boolean {
    return this.status === 'completed';
  }

  isProcessing(): boolean {
    return this.status === 'processing';
  }

  isFailed(): boolean {
    return this.status === 'failed';
  }

  isPending(): boolean {
    return this.status === 'pending';
  }

  getFileExtension(): string {
    const parts = this.filename.split('.');
    return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : '';
  }

  getFileSizeFormatted(): string {
    if (!this.fileSize) return 'Unknown';

    const units = ['B', 'KB', 'MB', 'GB', 'TB'];
    let size = this.fileSize;
    let unitIndex = 0;

    while (size >= 1024 && unitIndex < units.length - 1) {
      size /= 1024;
      unitIndex++;
    }

    return `${size.toFixed(1)} ${units[unitIndex]}`;
  }

  addTag(tag: string): void {
    if (!this.metadata.tags) {
      this.metadata.tags = [];
    }
    if (!this.metadata.tags.includes(tag)) {
      this.metadata.tags.push(tag);
    }
    this.updatedAt = Date.now();
  }

  removeTag(tag: string): void {
    if (this.metadata.tags) {
      this.metadata.tags = this.metadata.tags.filter(t => t !== tag);
      this.updatedAt = Date.now();
    }
  }

  hasTag(tag: string): boolean {
    return this.metadata.tags?.includes(tag) || false;
  }

  toJSON(): SharedDocument {
    return {
      id: this.id,
      stackId: this.stackId,
      filename: this.filename,
      fileType: this.fileType,
      fileSize: this.fileSize,
      filePath: this.filePath,
      status: this.status,
      chunkCount: this.chunkCount,
      metadata: this.metadata,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}
