import { MessageModel } from './message';

export interface Conversation {
  id: string;
  workspaceId: string;
  title?: string;
  personaId?: string;
  parentConversationId?: string;
  createdAt: number;
  updatedAt: number;
}

export interface CreateConversationData {
  id: string;
  workspaceId: string;
  title?: string;
  personaId?: string;
  parentConversationId?: string;
}

export interface UpdateConversationData {
  title?: string;
  personaId?: string;
}

export class ConversationModel {
  constructor(
    public id: string,
    public workspaceId: string,
    public title?: string,
    public personaId?: string,
    public parentConversationId?: string,
    public createdAt: number = Date.now(),
    public updatedAt: number = Date.now()
  ) { }

  static fromDatabaseRow(row: any): ConversationModel {
    return new ConversationModel(
      row.id,
      row.workspace_id,
      row.title,
      row.persona_id,
      row.parent_conversation_id,
      row.created_at,
      row.updated_at
    );
  }

  toDatabaseRow(): any {
    return {
      id: this.id,
      workspace_id: this.workspaceId,
      title: this.title,
      persona_id: this.personaId,
      parent_conversation_id: this.parentConversationId,
      created_at: this.createdAt,
      updated_at: this.updatedAt,
    };
  }

  update(data: UpdateConversationData): void {
    if (data.title !== undefined) this.title = data.title;
    if (data.personaId !== undefined) this.personaId = data.personaId;
    this.updatedAt = Date.now();
  }

  generateTitle(messages: MessageModel[]): string {
    if (messages.length === 0) return 'New Conversation';

    const firstUserMessage = messages.find(m => m.role === 'user');
    if (!firstUserMessage) return 'New Conversation';

    const content = firstUserMessage.content.trim();
    if (content.length <= 50) return content;

    return content.substring(0, 47) + '...';
  }

  getMessageCount(messages: MessageModel[]): number {
    return messages.length;
  }

  getLastMessage(messages: MessageModel[]): MessageModel | undefined {
    return messages[messages.length - 1];
  }

  getTotalTokens(messages: MessageModel[]): number {
    return messages.reduce((total, message) => total + message.getTotalTokens(), 0);
  }

  getTotalCost(messages: MessageModel[]): number {
    return messages.reduce((total, message) => total + (message.costUsd || 0), 0);
  }

  toJSON(): Conversation {
    return {
      id: this.id,
      workspaceId: this.workspaceId,
      title: this.title,
      personaId: this.personaId,
      parentConversationId: this.parentConversationId,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}
