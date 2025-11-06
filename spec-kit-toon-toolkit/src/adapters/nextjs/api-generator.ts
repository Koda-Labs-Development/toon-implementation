import * as fs from 'fs-extra';
import * as path from 'path';
import { Task, DataModel, APIContract, ImplementationPlan } from '../../core/types';

export interface NextJSAPIConfig {
  appRouter: boolean; // true for App Router, false for Pages Router
  typescript: boolean;
  withToon: boolean;
  authEnabled: boolean;
}

/**
 * Next.js API Route Generator
 * Generates API routes from Spec-Kit specifications
 */
export class NextJSAPIGenerator {
  private config: NextJSAPIConfig;
  private outputDir: string;

  constructor(outputDir: string, config?: Partial<NextJSAPIConfig>) {
    this.outputDir = outputDir;
    this.config = {
      appRouter: true,
      typescript: true,
      withToon: true,
      authEnabled: false,
      ...config,
    };
  }

  /**
   * Generate API routes from contracts
   */
  async generateFromContracts(contracts: APIContract[]): Promise<void> {
    for (const contract of contracts) {
      await this.generateRoute(contract);
    }
  }

  /**
   * Generate a single API route
   */
  async generateRoute(contract: APIContract): Promise<void> {
    const fileName = this.getRouteFileName(contract);
    const filePath = path.join(this.outputDir, fileName);

    // Generate route code
    const code = this.config.appRouter
      ? this.generateAppRouterCode(contract)
      : this.generatePagesRouterCode(contract);

    // Ensure directory exists
    await fs.ensureDir(path.dirname(filePath));
    await fs.writeFile(filePath, code, 'utf-8');
  }

  /**
   * Generate App Router (Next.js 13+) route handler
   */
  private generateAppRouterCode(contract: APIContract): string {
    const ext = this.config.typescript ? 'ts' : 'js';
    const hasBody = ['POST', 'PUT', 'PATCH'].includes(contract.method);

    let imports = `import { NextRequest, NextResponse } from 'next/server';\n`;

    if (this.config.withToon) {
      imports += `import { ToonConverter } from '@/lib/utils/toon-converter';\n`;
    }

    if (this.config.authEnabled) {
      imports += `import { auth } from '@/lib/auth';\n`;
    }

    imports += `\n`;

    // Generate function
    const functionName = contract.method.toLowerCase();
    const params = this.generateParams(contract);
    const paramsStr = params.length > 0 ? `, { params }` : '';

    let code = imports;

    // Add type definitions if TypeScript
    if (this.config.typescript) {
      code += this.generateTypeDefinitions(contract);
    }

    code += `/**\n`;
    code += ` * ${contract.summary || `${contract.method} ${contract.path}`}\n`;
    code += ` */\n`;
    code += `export async function ${functionName.toUpperCase()}(\n`;
    code += `  request: NextRequest${paramsStr}\n`;
    code += `) {\n`;

    // Add auth check if enabled
    if (this.config.authEnabled) {
      code += `  // Authentication check\n`;
      code += `  const session = await auth();\n`;
      code += `  if (!session) {\n`;
      code += `    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });\n`;
      code += `  }\n\n`;
    }

    // Extract query parameters
    const queryParams = contract.parameters.filter((p) => p.in === 'query');
    if (queryParams.length > 0) {
      code += `  // Extract query parameters\n`;
      code += `  const searchParams = request.nextUrl.searchParams;\n`;
      for (const param of queryParams) {
        code += `  const ${param.name} = searchParams.get('${param.name}');\n`;
      }
      code += `\n`;
    }

    // Extract path parameters
    const pathParams = contract.parameters.filter((p) => p.in === 'path');
    if (pathParams.length > 0 && params.length > 0) {
      code += `  // Extract path parameters\n`;
      for (const param of pathParams) {
        code += `  const ${param.name} = params.${param.name};\n`;
      }
      code += `\n`;
    }

    // Parse request body if needed
    if (hasBody) {
      code += `  // Parse request body\n`;
      code += `  const body = await request.json();\n\n`;

      // TOON support
      if (this.config.withToon) {
        code += `  // Check if request contains TOON data\n`;
        code += `  if (body.format === 'toon' && body.data) {\n`;
        code += `    try {\n`;
        code += `      const decodedData = ToonConverter.fromToon(body.data);\n`;
        code += `      // Process the decoded data\n`;
        code += `      // TODO: Implement your logic here\n`;
        code += `    } catch (error) {\n`;
        code += `      return NextResponse.json(\n`;
        code += `        { error: 'Invalid TOON format' },\n`;
        code += `        { status: 400 }\n`;
        code += `      );\n`;
        code += `    }\n`;
        code += `  }\n\n`;
      }
    }

    // TODO: Implementation placeholder
    code += `  // TODO: Implement your logic here\n`;
    code += `  // Example: Fetch data from database, process, etc.\n\n`;

    // Generate response
    code += `  // Generate response\n`;
    code += `  const responseData = {\n`;
    code += `    message: 'Success',\n`;
    code += `    // TODO: Add your response data\n`;
    code += `  };\n\n`;

    // TOON response support
    if (this.config.withToon) {
      code += `  // Support TOON format response\n`;
      code += `  const format = searchParams?.get('format');\n`;
      code += `  if (format === 'toon') {\n`;
      code += `    const toonData = ToonConverter.toToon(responseData, { delimiter: '\\t' });\n`;
      code += `    const stats = ToonConverter.calculateSavings(responseData);\n\n`;
      code += `    return NextResponse.json({\n`;
      code += `      format: 'toon',\n`;
      code += `      data: toonData,\n`;
      code += `      stats: process.env.NODE_ENV === 'development' ? stats : undefined,\n`;
      code += `    });\n`;
      code += `  }\n\n`;
    }

    code += `  return NextResponse.json(responseData);\n`;
    code += `}\n`;

    return code;
  }

  /**
   * Generate Pages Router (Next.js <13) API route
   */
  private generatePagesRouterCode(contract: APIContract): string {
    const hasBody = ['POST', 'PUT', 'PATCH'].includes(contract.method);

    let imports = `import type { NextApiRequest, NextApiResponse } from 'next';\n`;

    if (this.config.withToon) {
      imports += `import { ToonConverter } from '@/lib/utils/toon-converter';\n`;
    }

    imports += `\n`;

    let code = imports;

    // Add type definitions if TypeScript
    if (this.config.typescript) {
      code += `type ResponseData = {\n`;
      code += `  message?: string;\n`;
      code += `  error?: string;\n`;
      code += `  data?: any;\n`;
      code += `};\n\n`;
    }

    code += `/**\n`;
    code += ` * ${contract.summary || `${contract.method} ${contract.path}`}\n`;
    code += ` */\n`;
    code += `export default async function handler(\n`;
    code += `  req: NextApiRequest,\n`;
    code += `  res: NextApiResponse<ResponseData>\n`;
    code += `) {\n`;

    // Method check
    code += `  // Method check\n`;
    code += `  if (req.method !== '${contract.method}') {\n`;
    code += `    return res.status(405).json({ error: 'Method not allowed' });\n`;
    code += `  }\n\n`;

    // Auth check
    if (this.config.authEnabled) {
      code += `  // TODO: Add authentication check\n\n`;
    }

    // Extract parameters
    code += `  // Extract parameters\n`;
    code += `  const { query, body } = req;\n\n`;

    // TOON support
    if (this.config.withToon && hasBody) {
      code += `  // Check if request contains TOON data\n`;
      code += `  if (body.format === 'toon' && body.data) {\n`;
      code += `    try {\n`;
      code += `      const decodedData = ToonConverter.fromToon(body.data);\n`;
      code += `      // Process the decoded data\n`;
      code += `      // TODO: Implement your logic here\n`;
      code += `    } catch (error) {\n`;
      code += `      return res.status(400).json({ error: 'Invalid TOON format' });\n`;
      code += `    }\n`;
      code += `  }\n\n`;
    }

    // TODO: Implementation
    code += `  // TODO: Implement your logic here\n`;
    code += `  const responseData = {\n`;
    code += `    message: 'Success',\n`;
    code += `    // TODO: Add your response data\n`;
    code += `  };\n\n`;

    // TOON response
    if (this.config.withToon) {
      code += `  // Support TOON format response\n`;
      code += `  if (query.format === 'toon') {\n`;
      code += `    const toonData = ToonConverter.toToon(responseData, { delimiter: '\\t' });\n`;
      code += `    return res.status(200).json({ format: 'toon', data: toonData });\n`;
      code += `  }\n\n`;
    }

    code += `  return res.status(200).json(responseData);\n`;
    code += `}\n`;

    return code;
  }

  /**
   * Generate TypeScript type definitions
   */
  private generateTypeDefinitions(contract: APIContract): string {
    let code = `// Type definitions\n`;

    // Request body type
    const hasBody = ['POST', 'PUT', 'PATCH'].includes(contract.method);
    if (hasBody) {
      code += `interface RequestBody {\n`;
      code += `  // TODO: Define request body type\n`;
      code += `  [key: string]: any;\n`;
      code += `}\n\n`;
    }

    // Response type
    code += `interface ResponseData {\n`;
    code += `  message?: string;\n`;
    code += `  error?: string;\n`;
    code += `  data?: any;\n`;

    if (this.config.withToon) {
      code += `  format?: 'json' | 'toon';\n`;
      code += `  stats?: {\n`;
      code += `    tokensSaved: number;\n`;
      code += `    savingsPercent: number;\n`;
      code += `  };\n`;
    }

    code += `}\n\n`;

    return code;
  }

  /**
   * Get route file name from contract
   */
  private getRouteFileName(contract: APIContract): string {
    const ext = this.config.typescript ? 'ts' : 'js';

    if (this.config.appRouter) {
      // App Router: app/api/...path.../route.ts
      const pathParts = contract.path
        .split('/')
        .filter((p) => p)
        .map((p) => (p.startsWith(':') ? `[${p.substring(1)}]` : p));

      return path.join('app', 'api', ...pathParts, `route.${ext}`);
    } else {
      // Pages Router: pages/api/...path....[param].ts
      const pathParts = contract.path
        .split('/')
        .filter((p) => p)
        .map((p) => (p.startsWith(':') ? `[${p.substring(1)}]` : p));

      const fileName = pathParts.pop() || 'index';
      return path.join('pages', 'api', ...pathParts, `${fileName}.${ext}`);
    }
  }

  /**
   * Extract path parameters from contract
   */
  private generateParams(contract: APIContract): string[] {
    const pathParams = contract.parameters.filter((p) => p.in === 'path');
    return pathParams.map((p) => p.name);
  }
}

/**
 * Quick utility to generate a single API route
 */
export async function generateNextJSRoute(
  contract: APIContract,
  outputDir: string,
  config?: Partial<NextJSAPIConfig>
): Promise<void> {
  const generator = new NextJSAPIGenerator(outputDir, config);
  await generator.generateRoute(contract);
}
