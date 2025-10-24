export interface Persona {
  id: string;
  workspaceId: string;
  name: string;
  avatar?: string;
  systemPrompt: string;
  model?: string;
  settings: PersonaSettings;
  knowledgeStackIds: string[];
  mcpToolkitIds: string[];
  isBuiltin: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface PersonaSettings {
  temperature?: number;
  topP?: number;
  maxTokens?: number;
  frequencyPenalty?: number;
  presencePenalty?: number;
  stopSequences?: string[];
  responseFormat?: 'text' | 'json' | 'markdown';
}

export interface CreatePersonaData {
  id: string;
  workspaceId: string;
  name: string;
  avatar?: string;
  systemPrompt: string;
  model?: string;
  settings?: Partial<PersonaSettings>;
  knowledgeStackIds?: string[];
  mcpToolkitIds?: string[];
  isBuiltin?: boolean;
}

export interface UpdatePersonaData {
  name?: string;
  avatar?: string;
  systemPrompt?: string;
  model?: string;
  settings?: Partial<PersonaSettings>;
  knowledgeStackIds?: string[];
  mcpToolkitIds?: string[];
}

export class PersonaModel {
  constructor(
    public id: string,
    public workspaceId: string,
    public name: string,
    public systemPrompt: string,
    public avatar?: string,
    public model?: string,
    public settings: PersonaSettings = {},
    public knowledgeStackIds: string[] = [],
    public mcpToolkitIds: string[] = [],
    public isBuiltin: boolean = false,
    public createdAt: number = Date.now(),
    public updatedAt: number = Date.now()
  ) { }

  static fromDatabaseRow(row: any): PersonaModel {
    return new PersonaModel(
      row.id,
      row.workspace_id,
      row.name,
      row.system_prompt,
      row.avatar,
      row.model,
      typeof row.settings === 'string' ? JSON.parse(row.settings) : row.settings,
      typeof row.knowledge_stack_ids === 'string' ? JSON.parse(row.knowledge_stack_ids) : row.knowledge_stack_ids,
      typeof row.mcp_toolkit_ids === 'string' ? JSON.parse(row.mcp_toolkit_ids) : row.mcp_toolkit_ids,
      Boolean(row.is_builtin),
      row.created_at,
      row.updated_at
    );
  }

  toDatabaseRow(): any {
    return {
      id: this.id,
      workspace_id: this.workspaceId,
      name: this.name,
      avatar: this.avatar,
      system_prompt: this.systemPrompt,
      model: this.model,
      settings: JSON.stringify(this.settings),
      knowledge_stack_ids: JSON.stringify(this.knowledgeStackIds),
      mcp_toolkit_ids: JSON.stringify(this.mcpToolkitIds),
      is_builtin: this.isBuiltin ? 1 : 0,
      created_at: this.createdAt,
      updated_at: this.updatedAt,
    };
  }

  update(data: UpdatePersonaData): void {
    if (data.name !== undefined) this.name = data.name;
    if (data.avatar !== undefined) this.avatar = data.avatar;
    if (data.systemPrompt !== undefined) this.systemPrompt = data.systemPrompt;
    if (data.model !== undefined) this.model = data.model;
    if (data.settings !== undefined) {
      this.settings = { ...this.settings, ...data.settings };
    }
    if (data.knowledgeStackIds !== undefined) {
      this.knowledgeStackIds = data.knowledgeStackIds;
    }
    if (data.mcpToolkitIds !== undefined) {
      this.mcpToolkitIds = data.mcpToolkitIds;
    }
    this.updatedAt = Date.now();
  }

  toJSON(): Persona {
    return {
      id: this.id,
      workspaceId: this.workspaceId,
      name: this.name,
      avatar: this.avatar,
      systemPrompt: this.systemPrompt,
      model: this.model,
      settings: this.settings,
      knowledgeStackIds: this.knowledgeStackIds,
      mcpToolkitIds: this.mcpToolkitIds,
      isBuiltin: this.isBuiltin,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}
