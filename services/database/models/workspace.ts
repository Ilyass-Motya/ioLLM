export interface Workspace {
  id: string;
  userId: string;
  name: string;
  icon?: string;
  color?: string;
  settings: WorkspaceSettings;
  createdAt: number;
  updatedAt: number;
}

export interface WorkspaceSettings {
  defaultModel?: string;
  temperature?: number;
  maxTokens?: number;
  topP?: number;
  frequencyPenalty?: number;
  presencePenalty?: number;
  autoSave?: boolean;
  theme?: string;
  language?: string;
}

export interface CreateWorkspaceData {
  id: string;
  userId: string;
  name: string;
  icon?: string;
  color?: string;
  settings?: Partial<WorkspaceSettings>;
}

export interface UpdateWorkspaceData {
  name?: string;
  icon?: string;
  color?: string;
  settings?: Partial<WorkspaceSettings>;
}

export class WorkspaceModel {
  constructor(
    public id: string,
    public userId: string,
    public name: string,
    public icon?: string,
    public color?: string,
    public settings: WorkspaceSettings = {},
    public createdAt: number = Date.now(),
    public updatedAt: number = Date.now()
  ) { }

  static fromDatabaseRow(row: any): WorkspaceModel {
    return new WorkspaceModel(
      row.id,
      row.user_id,
      row.name,
      row.icon,
      row.color,
      typeof row.settings === 'string' ? JSON.parse(row.settings) : row.settings,
      row.created_at,
      row.updated_at
    );
  }

  toDatabaseRow(): any {
    return {
      id: this.id,
      user_id: this.userId,
      name: this.name,
      icon: this.icon,
      color: this.color,
      settings: JSON.stringify(this.settings),
      created_at: this.createdAt,
      updated_at: this.updatedAt,
    };
  }

  update(data: UpdateWorkspaceData): void {
    if (data.name !== undefined) this.name = data.name;
    if (data.icon !== undefined) this.icon = data.icon;
    if (data.color !== undefined) this.color = data.color;
    if (data.settings !== undefined) {
      this.settings = { ...this.settings, ...data.settings };
    }
    this.updatedAt = Date.now();
  }

  toJSON(): Workspace {
    return {
      id: this.id,
      userId: this.userId,
      name: this.name,
      icon: this.icon,
      color: this.color,
      settings: this.settings,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}
