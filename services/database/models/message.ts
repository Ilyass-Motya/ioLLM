export interface Message {
  id: string;
  conversationId: string;
  role: 'user' | 'assistant' | 'system' | 'tool';
  content: string;
  model?: string;
  tokensInput?: number;
  tokensOutput?: number;
  costUsd?: number;
  metadata: MessageMetadata;
  createdAt: number;
}

export interface MessageMetadata {
  citations?: Citation[];
  toolCalls?: ToolCall[];
  attachments?: Attachment[];
  parentMessageId?: string;
  editedAt?: number;
  editedBy?: string;
}

export interface Citation {
  chunkId: string;
  filename: string;
  page?: number;
  section?: string;
  text: string;
  confidence: number;
}

export interface ToolCall {
  id: string;
  type: string;
  function: {
    name: string;
    arguments: string;
  };
  result?: any;
  error?: string;
}

export interface Attachment {
  id: string;
  type: 'file' | 'image' | 'audio' | 'video';
  filename: string;
  url?: string;
  size?: number;
  mimeType?: string;
}

export interface CreateMessageData {
  id: string;
  conversationId: string;
  role: 'user' | 'assistant' | 'system' | 'tool';
  content: string;
  model?: string;
  tokensInput?: number;
  tokensOutput?: number;
  costUsd?: number;
  metadata?: Partial<MessageMetadata>;
}

export class MessageModel {
  constructor(
    public id: string,
    public conversationId: string,
    public role: 'user' | 'assistant' | 'system' | 'tool',
    public content: string,
    public model?: string,
    public tokensInput?: number,
    public tokensOutput?: number,
    public costUsd?: number,
    public metadata: MessageMetadata = {},
    public createdAt: number = Date.now()
  ) { }

  static fromDatabaseRow(row: any): MessageModel {
    return new MessageModel(
      row.id,
      row.conversation_id,
      row.role,
      row.content,
      row.model,
      row.tokens_input,
      row.tokens_output,
      row.cost_usd,
      typeof row.metadata === 'string' ? JSON.parse(row.metadata) : row.metadata,
      row.created_at
    );
  }

  toDatabaseRow(): any {
    return {
      id: this.id,
      conversation_id: this.conversationId,
      role: this.role,
      content: this.content,
      model: this.model,
      tokens_input: this.tokensInput,
      tokens_output: this.tokensOutput,
      cost_usd: this.costUsd,
      metadata: JSON.stringify(this.metadata),
      created_at: this.createdAt,
    };
  }

  addCitation(citation: Citation): void {
    if (!this.metadata.citations) {
      this.metadata.citations = [];
    }
    this.metadata.citations.push(citation);
  }

  addToolCall(toolCall: ToolCall): void {
    if (!this.metadata.toolCalls) {
      this.metadata.toolCalls = [];
    }
    this.metadata.toolCalls.push(toolCall);
  }

  addAttachment(attachment: Attachment): void {
    if (!this.metadata.attachments) {
      this.metadata.attachments = [];
    }
    this.metadata.attachments.push(attachment);
  }

  markAsEdited(editedBy?: string): void {
    this.metadata.editedAt = Date.now();
    if (editedBy) {
      this.metadata.editedBy = editedBy;
    }
  }

  getTotalTokens(): number {
    return (this.tokensInput || 0) + (this.tokensOutput || 0);
  }

  getCostPerToken(): number {
    const totalTokens = this.getTotalTokens();
    if (totalTokens === 0 || !this.costUsd) return 0;
    return this.costUsd / totalTokens;
  }

  toJSON(): Message {
    return {
      id: this.id,
      conversationId: this.conversationId,
      role: this.role,
      content: this.content,
      model: this.model,
      tokensInput: this.tokensInput,
      tokensOutput: this.tokensOutput,
      costUsd: this.costUsd,
      metadata: this.metadata,
      createdAt: this.createdAt,
    };
  }
}
