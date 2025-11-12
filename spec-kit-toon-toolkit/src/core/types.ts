/**
 * Core type definitions for Spec-Kit + TOON integration
 */

export interface ProjectConfig {
  type: 'nextjs' | 'django' | 'payload' | 'generic';
  name: string;
  version: string;
  specKitEnabled: boolean;
  toonOptions: {
    delimiter: ',' | '\t' | '|';
    autoConvert: boolean;
    preserveMarkdown: boolean;
  };
  paths: {
    specs: string;
    output: string;
    templates: string;
  };
}

export interface SpecKitArtifact {
  type: 'spec' | 'plan' | 'tasks' | 'data-model' | 'contracts' | 'research';
  path: string;
  content: string;
  metadata: {
    createdAt: Date;
    feature: string;
    version: string;
  };
}

export interface ToonArtifact {
  originalPath: string;
  toonPath: string;
  content: string;
  stats: {
    tokensSaved: number;
    savingsPercent: number;
  };
}

export interface ConversionResult {
  success: boolean;
  artifacts: ToonArtifact[];
  errors: string[];
  totalTokensSaved: number;
}

export interface Task {
  id: string;
  phase: string;
  description: string;
  priority: 'P1' | 'P2' | 'P3';
  parallelizable: boolean;
  dependencies: string[];
  estimatedHours: number;
  userStory: string | null;
  filePath: string;
  status: 'pending' | 'in_progress' | 'completed' | 'blocked';
}

export interface DataModel {
  entityName: string;
  fields: Array<{
    name: string;
    type: string;
    constraints: string[];
    foreignKey?: string;
  }>;
  indexes?: string[];
  relationships?: Array<{
    type: 'one-to-one' | 'one-to-many' | 'many-to-many';
    target: string;
    foreignKey: string;
  }>;
}

export interface APIContract {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  path: string;
  summary: string;
  parameters: Array<{
    name: string;
    in: 'query' | 'path' | 'body' | 'header';
    type: string;
    required: boolean;
  }>;
  response: {
    statusCode: number;
    schema: string;
  };
}

export interface UserStory {
  id: string;
  title: string;
  priority: 'P1' | 'P2' | 'P3';
  role: string;
  want: string;
  soThat: string;
  acceptanceCriteria: string[];
  successMetrics: string[];
}

export interface FeatureSpec {
  name: string;
  description: string;
  userStories: UserStory[];
  dataModels: DataModel[];
  apiContracts: APIContract[];
  dependencies: string[];
}

export interface ImplementationPlan {
  feature: string;
  phases: Array<{
    name: string;
    tasks: Task[];
    estimatedDuration: string;
  }>;
  techStack: string[];
  architecture: string;
  riskAssessment: Array<{
    risk: string;
    severity: 'low' | 'medium' | 'high';
    mitigation: string;
  }>;
}

export interface PromptTemplate {
  name: string;
  description: string;
  template: string;
  variables: string[];
  useToon: boolean;
}

export interface CLIOptions {
  verbose?: boolean;
  dryRun?: boolean;
  force?: boolean;
  output?: string;
  config?: string;
  stats?: boolean;
  compare?: boolean;
  input?: string;
}
