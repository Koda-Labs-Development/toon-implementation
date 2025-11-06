import * as fs from 'fs-extra';
import * as path from 'path';
import { DataModel } from '../../core/types';

export interface PayloadField {
  name: string;
  type: string;
  required?: boolean;
  unique?: boolean;
  relationTo?: string;
  hasMany?: boolean;
}

/**
 * Payload CMS Collection Generator
 * Generates Payload collections from Spec-Kit data models
 */
export class PayloadCollectionGenerator {
  private outputDir: string;

  constructor(outputDir: string) {
    this.outputDir = outputDir;
  }

  /**
   * Generate collections from entity specifications
   */
  async generateFromSpec(entities: DataModel[]): Promise<void> {
    for (const entity of entities) {
      await this.generateCollection(entity);
    }
  }

  /**
   * Generate a single Payload collection
   */
  async generateCollection(entity: DataModel): Promise<void> {
    const collectionName = this.toKebabCase(entity.entityName);
    const code = this.generateCollectionCode(entity);

    const filePath = path.join(this.outputDir, `${collectionName}.ts`);
    await fs.ensureDir(path.dirname(filePath));
    await fs.writeFile(filePath, code, 'utf-8');

    console.log(`✅ Generated Payload collection: ${filePath}`);
  }

  /**
   * Generate Payload collection configuration code
   */
  private generateCollectionCode(entity: DataModel): string {
    const collectionName = this.toCamelCase(entity.entityName);

    let code = `import { CollectionConfig } from 'payload/types';\n\n`;

    code += `const ${collectionName}: CollectionConfig = {\n`;
    code += `  slug: '${this.toKebabCase(entity.entityName)}',\n`;
    code += `  admin: {\n`;
    code += `    useAsTitle: 'id',\n`;
    code += `  },\n`;
    code += `  access: {\n`;
    code += `    read: () => true,\n`;
    code += `    create: () => true,\n`;
    code += `    update: () => true,\n`;
    code += `    delete: () => true,\n`;
    code += `  },\n`;
    code += `  fields: [\n`;

    // Generate fields
    for (const field of entity.fields) {
      code += this.generateFieldCode(field);
    }

    code += `  ],\n`;

    // Add endpoints for TOON support
    code += `  endpoints: [\n`;
    code += `    {\n`;
    code += `      path: '/toon',\n`;
    code += `      method: 'get',\n`;
    code += `      handler: async (req, res) => {\n`;
    code += `        const { payload } = req;\n`;
    code += `        const { ToonConverter } = await import('@/lib/utils/toon-converter');\n\n`;
    code += `        // Fetch all documents\n`;
    code += `        const result = await payload.find({\n`;
    code += `          collection: '${this.toKebabCase(entity.entityName)}',\n`;
    code += `          limit: req.query.limit || 100,\n`;
    code += `        });\n\n`;
    code += `        // Convert to TOON\n`;
    code += `        const toonData = ToonConverter.toToon(\n`;
    code += `          { data: result.docs },\n`;
    code += `          { delimiter: '\\t' }\n`;
    code += `        );\n\n`;
    code += `        const stats = ToonConverter.calculateSavings(result.docs);\n\n`;
    code += `        res.status(200).json({\n`;
    code += `          format: 'toon',\n`;
    code += `          data: toonData,\n`;
    code += `          stats,\n`;
    code += `        });\n`;
    code += `      },\n`;
    code += `    },\n`;
    code += `  ],\n`;

    code += `};\n\n`;
    code += `export default ${collectionName};\n`;

    return code;
  }

  /**
   * Generate field configuration code
   */
  private generateFieldCode(field: DataModel['fields'][0]): string {
    const payloadType = this.mapToPayloadType(field.type);
    const required = field.constraints.includes('NOT NULL');
    const unique = field.constraints.includes('UNIQUE');

    let code = `    {\n`;
    code += `      name: '${field.name}',\n`;
    code += `      type: '${payloadType}',\n`;

    if (required) {
      code += `      required: true,\n`;
    }

    if (unique) {
      code += `      unique: true,\n`;
    }

    // Handle relationships
    if (field.foreignKey) {
      const targetModel = field.foreignKey.split('.')[0];
      code += `      relationTo: '${this.toKebabCase(targetModel)}',\n`;
    }

    // Handle default values
    const defaultConstraint = field.constraints.find((c) =>
      c.includes('DEFAULT')
    );
    if (defaultConstraint) {
      const defaultValue = defaultConstraint.replace('DEFAULT', '').trim();
      if (defaultValue !== 'CURRENT_TIMESTAMP') {
        code += `      defaultValue: ${defaultValue},\n`;
      }
    }

    code += `    },\n`;

    return code;
  }

  /**
   * Map SQL/generic types to Payload field types
   */
  private mapToPayloadType(type: string): string {
    const typeMap: Record<string, string> = {
      INTEGER: 'number',
      TEXT: 'textarea',
      VARCHAR: 'text',
      BOOLEAN: 'checkbox',
      DATE: 'date',
      DATETIME: 'date',
      JSON: 'json',
      UUID: 'text',
    };

    return typeMap[type.toUpperCase()] || 'text';
  }

  /**
   * Convert string to kebab-case
   */
  private toKebabCase(str: string): string {
    return str
      .replace(/([a-z])([A-Z])/g, '$1-$2')
      .replace(/[\s_]+/g, '-')
      .toLowerCase();
  }

  /**
   * Convert string to camelCase
   */
  private toCamelCase(str: string): string {
    return str
      .replace(/[-_\s](.)/g, (_, c) => c.toUpperCase())
      .replace(/^(.)/, (c) => c.toUpperCase());
  }
}

/**
 * Quick utility to generate a single Payload collection
 */
export async function generatePayloadCollection(
  entity: DataModel,
  outputDir: string
): Promise<void> {
  const generator = new PayloadCollectionGenerator(outputDir);
  await generator.generateCollection(entity);
}
