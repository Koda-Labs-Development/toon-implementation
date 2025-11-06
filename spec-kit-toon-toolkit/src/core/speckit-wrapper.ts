import * as fs from 'fs-extra';
import * as path from 'path';
import { glob } from 'fast-glob';
import { ToonConverter } from './toon-converter';
import {
  SpecKitArtifact,
  ToonArtifact,
  ConversionResult,
  Task,
  DataModel,
  APIContract,
  UserStory,
} from './types';

/**
 * Spec-Kit Post-Processing Wrapper
 * Converts Spec-Kit generated markdown to TOON format
 */
export class SpecKitWrapper {
  private specsDir: string;
  private outputDir: string;

  constructor(specsDir: string, outputDir?: string) {
    this.specsDir = specsDir;
    this.outputDir = outputDir || specsDir;
  }

  /**
   * Process all Spec-Kit artifacts in a directory
   */
  async processDirectory(): Promise<ConversionResult> {
    const artifacts: ToonArtifact[] = [];
    const errors: string[] = [];
    let totalTokensSaved = 0;

    try {
      // Find all markdown files
      const markdownFiles = await glob('**/*.md', {
        cwd: this.specsDir,
        absolute: true,
      });

      for (const filePath of markdownFiles) {
        try {
          const result = await this.processFile(filePath);
          if (result) {
            artifacts.push(result);
            totalTokensSaved += result.stats.tokensSaved;
          }
        } catch (error) {
          errors.push(
            `Failed to process ${filePath}: ${error instanceof Error ? error.message : 'Unknown error'}`
          );
        }
      }

      return {
        success: errors.length === 0,
        artifacts,
        errors,
        totalTokensSaved,
      };
    } catch (error) {
      return {
        success: false,
        artifacts: [],
        errors: [
          `Directory processing failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        ],
        totalTokensSaved: 0,
      };
    }
  }

  /**
   * Process a single Spec-Kit markdown file
   */
  async processFile(filePath: string): Promise<ToonArtifact | null> {
    const content = await fs.readFile(filePath, 'utf-8');
    const fileName = path.basename(filePath, '.md');

    // Determine artifact type and parse accordingly
    let data: unknown = null;

    if (fileName === 'tasks' || filePath.includes('tasks.md')) {
      data = this.parseTasksMarkdown(content);
    } else if (fileName === 'data-model' || filePath.includes('data-model.md')) {
      data = this.parseDataModelMarkdown(content);
    } else if (fileName.includes('contract') || fileName.includes('api')) {
      data = this.parseAPIContractsMarkdown(content);
    } else if (fileName === 'spec' || filePath.includes('spec.md')) {
      data = this.parseSpecMarkdown(content);
    } else {
      // Generic conversion
      return null;
    }

    if (!data) {
      return null;
    }

    // Convert to TOON
    const toonContent = ToonConverter.toToon(data, { delimiter: '\t' });
    const stats = ToonConverter.calculateSavings(data);

    // Write TOON file
    const toonPath = filePath.replace('.md', '.toon');
    await fs.writeFile(toonPath, toonContent, 'utf-8');

    return {
      originalPath: filePath,
      toonPath,
      content: toonContent,
      stats: {
        tokensSaved: stats.jsonTokens - stats.toonTokens,
        savingsPercent: stats.savingsPercent,
      },
    };
  }

  /**
   * Parse tasks.md into structured data
   */
  private parseTasksMarkdown(content: string): { tasks: Task[] } | null {
    const tasks: Task[] = [];
    const taskPattern = /^-\s+\[\s?\]\s+(\w+)\s+(.+?)$/gm;
    let match;

    while ((match = taskPattern.exec(content)) !== null) {
      const [, id, desc] = match;

      // Extract additional info from following lines
      const task: Task = {
        id,
        phase: this.extractPhase(content, match.index),
        description: desc.trim(),
        priority: this.extractPriority(content, match.index),
        parallelizable: desc.includes('[P]'),
        dependencies: this.extractDependencies(content, match.index),
        estimatedHours: this.extractEstimatedHours(content, match.index),
        userStory: this.extractUserStory(content, match.index),
        filePath: this.extractFilePath(content, match.index),
        status: 'pending',
      };

      tasks.push(task);
    }

    return tasks.length > 0 ? { tasks } : null;
  }

  /**
   * Parse data-model.md into structured data
   */
  private parseDataModelMarkdown(content: string): { entities: DataModel[] } | null {
    const entities: DataModel[] = [];
    const entityPattern = /###\s+(\w+)\s*\n([\s\S]*?)(?=###|$)/g;
    let match;

    while ((match = entityPattern.exec(content)) !== null) {
      const [, entityName, fieldsContent] = match;
      const fields = this.parseEntityFields(fieldsContent);

      if (fields.length > 0) {
        entities.push({
          entityName,
          fields,
        });
      }
    }

    return entities.length > 0 ? { entities } : null;
  }

  /**
   * Parse API contracts from markdown
   */
  private parseAPIContractsMarkdown(
    content: string
  ): { endpoints: APIContract[] } | null {
    const endpoints: APIContract[] = [];

    // Simplified parsing - can be enhanced
    const endpointPattern = /^(GET|POST|PUT|DELETE|PATCH)\s+(.+?)$/gm;
    let match;

    while ((match = endpointPattern.exec(content)) !== null) {
      const [, method, path] = match;

      endpoints.push({
        method: method as APIContract['method'],
        path: path.trim(),
        summary: this.extractSummary(content, match.index),
        parameters: [],
        response: {
          statusCode: 200,
          schema: 'unknown',
        },
      });
    }

    return endpoints.length > 0 ? { endpoints } : null;
  }

  /**
   * Parse spec.md into structured data
   */
  private parseSpecMarkdown(content: string): { userStories: UserStory[] } | null {
    const userStories: UserStory[] = [];
    const storyPattern = /###\s+User Story \d+:\s+(.+?)\s+\(Priority:\s+(\w+)\)/g;
    let match;

    while ((match = storyPattern.exec(content)) !== null) {
      const [fullMatch, title, priority] = match;

      // Extract story details
      const storyIndex = match.index + fullMatch.length;
      const storyContent = content.substring(
        storyIndex,
        content.indexOf('###', storyIndex)
      );

      const roleMatch = /\*\*As a\*\*\s+(.+?)$/m.exec(storyContent);
      const wantMatch = /\*\*I want to\*\*\s+(.+?)$/m.exec(storyContent);
      const soThatMatch = /\*\*So that\*\*\s+(.+?)$/m.exec(storyContent);

      userStories.push({
        id: `US${userStories.length + 1}`,
        title: title.trim(),
        priority: priority as 'P1' | 'P2' | 'P3',
        role: roleMatch ? roleMatch[1].trim() : '',
        want: wantMatch ? wantMatch[1].trim() : '',
        soThat: soThatMatch ? soThatMatch[1].trim() : '',
        acceptanceCriteria: this.extractAcceptanceCriteria(storyContent),
        successMetrics: this.extractSuccessMetrics(storyContent),
      });
    }

    return userStories.length > 0 ? { userStories } : null;
  }

  // Helper extraction methods
  private extractPhase(content: string, index: number): string {
    const beforeContent = content.substring(Math.max(0, index - 200), index);
    const phaseMatch = /###?\s+Phase \d+:\s+(.+?)$/m.exec(beforeContent);
    return phaseMatch ? phaseMatch[1].trim() : 'Unknown';
  }

  private extractPriority(content: string, index: number): 'P1' | 'P2' | 'P3' {
    const afterContent = content.substring(index, index + 200);
    const priorityMatch = /Priority:\s+(P[123])/i.exec(afterContent);
    return priorityMatch ? (priorityMatch[1] as 'P1' | 'P2' | 'P3') : 'P2';
  }

  private extractDependencies(content: string, index: number): string[] {
    const afterContent = content.substring(index, index + 200);
    const depsMatch = /Dependencies:\s+(.+?)$/m.exec(afterContent);
    if (!depsMatch) return [];

    const depsStr = depsMatch[1].trim();
    if (depsStr.toLowerCase() === 'none' || depsStr === '-') return [];

    return depsStr.split(/[,|]/).map((d) => d.trim());
  }

  private extractEstimatedHours(content: string, index: number): number {
    const afterContent = content.substring(index, index + 200);
    const hoursMatch = /Estimated:\s+(\d+)h?/i.exec(afterContent);
    return hoursMatch ? parseInt(hoursMatch[1], 10) : 0;
  }

  private extractUserStory(content: string, index: number): string | null {
    const afterContent = content.substring(index, index + 200);
    const storyMatch = /User Story:\s+(US\d+)/i.exec(afterContent);
    return storyMatch ? storyMatch[1] : null;
  }

  private extractFilePath(content: string, index: number): string {
    const afterContent = content.substring(index, index + 200);
    const fileMatch = /File:\s+(.+?)$/m.exec(afterContent);
    return fileMatch ? fileMatch[1].trim() : '';
  }

  private extractSummary(content: string, index: number): string {
    const afterContent = content.substring(index, index + 300);
    const summaryMatch = /summary:\s+"(.+?)"/i.exec(afterContent);
    return summaryMatch ? summaryMatch[1] : '';
  }

  private parseEntityFields(fieldsContent: string): DataModel['fields'] {
    const fields: DataModel['fields'] = [];
    const fieldPattern = /^-\s+\*\*(.+?)\*\*:\s+(.+?)$/gm;
    let match;

    while ((match = fieldPattern.exec(fieldsContent)) !== null) {
      const [, name, typeAndConstraints] = match;

      // Parse type and constraints
      const parts = typeAndConstraints.split(/\s+/);
      const type = parts[0];
      const constraints = parts.slice(1);

      // Check for foreign key
      const fkMatch = /FOREIGN KEY.*?→\s+(\S+)/i.exec(typeAndConstraints);

      fields.push({
        name: name.trim(),
        type,
        constraints,
        foreignKey: fkMatch ? fkMatch[1] : undefined,
      });
    }

    return fields;
  }

  private extractAcceptanceCriteria(content: string): string[] {
    const criteria: string[] = [];
    const criteriaSection = /\*\*Acceptance Criteria\*\*:?\s*\n([\s\S]*?)(?=\n\*\*|$)/i.exec(
      content
    );

    if (criteriaSection) {
      const listItems = criteriaSection[1].match(/^-\s+(.+?)$/gm);
      if (listItems) {
        criteria.push(...listItems.map((item) => item.replace(/^-\s+/, '').trim()));
      }
    }

    return criteria;
  }

  private extractSuccessMetrics(content: string): string[] {
    const metrics: string[] = [];
    const metricsSection = /\*\*Success Metrics\*\*:?\s*\n([\s\S]*?)(?=\n\*\*|$)/i.exec(
      content
    );

    if (metricsSection) {
      const listItems = metricsSection[1].match(/^-\s+(.+?)$/gm);
      if (listItems) {
        metrics.push(...listItems.map((item) => item.replace(/^-\s+/, '').trim()));
      }
    }

    return metrics;
  }
}

/**
 * Quick utility to convert a single Spec-Kit file to TOON
 */
export async function convertSpecKitFile(
  filePath: string,
  outputPath?: string
): Promise<boolean> {
  try {
    const wrapper = new SpecKitWrapper(path.dirname(filePath));
    const result = await wrapper.processFile(filePath);

    if (result && outputPath) {
      await fs.writeFile(outputPath, result.content, 'utf-8');
    }

    return result !== null;
  } catch {
    return false;
  }
}

/**
 * Batch convert all Spec-Kit files in a directory
 */
export async function convertSpecKitDirectory(
  specsDir: string
): Promise<ConversionResult> {
  const wrapper = new SpecKitWrapper(specsDir);
  return await wrapper.processDirectory();
}
