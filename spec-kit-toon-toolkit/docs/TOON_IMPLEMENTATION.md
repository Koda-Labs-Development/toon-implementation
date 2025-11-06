# TOON Format - Quick Implementation Guide

This guide provides **copy-paste ready code** for implementing TOON format in your Next.js projects.

## 🚀 Quick Start (5 minutes)

### 1. Install Dependencies

```bash
npm install @toon-format/toon
# or
pnpm add @toon-format/toon
# or
yarn add @toon-format/toon
```

### 2. Create Utility Module

Create `src/lib/utils/toon-converter.ts`:

```typescript
import { encode, decode } from '@toon-format/toon';

export interface ToonOptions {
  delimiter?: ',' | '\t' | '|';
  indent?: number;
  lengthMarker?: string;
}

export interface ToonStats {
  jsonTokens: number;
  toonTokens: number;
  savingsPercent: number;
  jsonSize: number;
  toonSize: number;
}

/**
 * TOON Format Converter with token optimization
 * Provides 30-60% token reduction for uniform data structures
 */
export class ToonConverter {
  /**
   * Convert JSON to TOON format
   * @param data - JavaScript object to convert
   * @param options - Conversion options (delimiter, indent, etc.)
   * @returns TOON formatted string
   */
  static toToon(data: unknown, options?: ToonOptions): string {
    return encode(data, {
      delimiter: options?.delimiter || '\t', // Tab = maximum token efficiency
      indent: options?.indent || 2,
      lengthMarker: options?.lengthMarker
    });
  }

  /**
   * Convert TOON to JSON
   * @param toonData - TOON formatted string
   * @param strict - Enable strict validation (default: true)
   * @returns Parsed JavaScript object
   */
  static fromToon<T = unknown>(toonData: string, strict = true): T {
    return decode(toonData, { strict }) as T;
  }

  /**
   * Calculate token and size savings
   * @param data - JavaScript object to analyze
   * @returns Statistics including token savings
   */
  static calculateSavings(data: unknown): ToonStats {
    const jsonStr = JSON.stringify(data);
    const toonStr = this.toToon(data);
    
    // Token estimation (actual tokens vary by LLM tokenizer)
    // Average: 1 token ≈ 4 characters
    const jsonTokens = Math.ceil(jsonStr.length / 4);
    const toonTokens = Math.ceil(toonStr.length / 4);
    const savingsPercent = ((jsonTokens - toonTokens) / jsonTokens) * 100;

    return {
      jsonTokens,
      toonTokens,
      savingsPercent: Math.round(savingsPercent * 10) / 10,
      jsonSize: jsonStr.length,
      toonSize: toonStr.length
    };
  }

  /**
   * Validate TOON format
   * @param toonData - TOON formatted string
   * @returns true if valid, false otherwise
   */
  static isValid(toonData: string): boolean {
    try {
      this.fromToon(toonData);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Pretty print token statistics
   */
  static logStats(data: unknown, label = 'Data'): void {
    const stats = this.calculateSavings(data);
    console.log(`\n📊 TOON Statistics for ${label}:`);
    console.log(`   JSON:  ${stats.jsonTokens} tokens (${stats.jsonSize} bytes)`);
    console.log(`   TOON:  ${stats.toonTokens} tokens (${stats.toonSize} bytes)`);
    console.log(`   Saved: ${stats.savingsPercent}% 🎉\n`);
  }
}

/**
 * Type-safe TOON encoder with schema validation
 */
export function encodeToon<T extends Record<string, unknown>>(
  data: T,
  options?: ToonOptions
): string {
  return ToonConverter.toToon(data, options);
}

/**
 * Type-safe TOON decoder
 */
export function decodeToon<T = unknown>(
  toonData: string,
  strict = true
): T {
  return ToonConverter.fromToon<T>(toonData, strict);
}
```

---

## 📝 Example 1: Portfolio API with TOON Support

Create `src/app/api/portfolio-toon/route.ts`:

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { ToonConverter } from '@/lib/utils/toon-converter';

// Sample portfolio data
const portfolioProjects = [
  {
    id: 'kodalabs',
    title: 'KodaLabs Template',
    description: 'Institutional website for development agency',
    technologies: ['Next.js', 'React', 'TypeScript', 'Tailwind'],
    year: 2024,
    featured: true,
    metrics: {
      clients: 50,
      satisfaction: 100,
      responseTime: 1.2
    }
  },
  {
    id: 'joias-max',
    title: 'Joias Max',
    description: 'E-commerce jewelry store',
    technologies: ['React', 'Redux', 'Stripe', 'Node.js'],
    year: 2024,
    featured: true,
    metrics: {
      clients: 30,
      satisfaction: 98,
      responseTime: 0.9
    }
  },
  {
    id: 'food-ecommerce',
    title: 'Food E-commerce',
    description: 'Restaurant ordering platform',
    technologies: ['Next.js', 'Tailwind', 'PostgreSQL'],
    year: 2024,
    featured: false,
    metrics: {
      clients: 25,
      satisfaction: 95,
      responseTime: 1.5
    }
  }
];

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  
  // Query parameters
  const format = searchParams.get('format') || 'json'; // 'json' or 'toon'
  const includeStats = searchParams.get('stats') === 'true';
  const delimiter = (searchParams.get('delimiter') || '\t') as ',' | '\t' | '|';

  // Prepare response data
  const data = {
    projects: portfolioProjects,
    total: portfolioProjects.length,
    featured: portfolioProjects.filter(p => p.featured).length
  };

  // Return TOON format
  if (format === 'toon') {
    const toonData = ToonConverter.toToon(data, { delimiter });
    
    const response: Record<string, unknown> = {
      format: 'toon',
      delimiter,
      data: toonData
    };

    // Include token statistics in development
    if (includeStats || process.env.NODE_ENV === 'development') {
      response.stats = ToonConverter.calculateSavings(data);
    }

    return new NextResponse(JSON.stringify(response, null, 2), {
      headers: {
        'Content-Type': 'application/json',
        'X-Data-Format': 'toon',
        'X-Delimiter': delimiter
      }
    });
  }

  // Default JSON response
  return NextResponse.json(data);
}

/**
 * POST endpoint for TOON data submission
 */
export async function POST(request: NextRequest) {
  const body = await request.json();

  // Check if request contains TOON data
  if (body.format === 'toon' && body.data) {
    try {
      // Decode TOON to JSON
      const decodedData = ToonConverter.fromToon(body.data);
      
      // Process the decoded data
      console.log('Received TOON data:', decodedData);

      return NextResponse.json({
        success: true,
        message: 'TOON data processed successfully',
        receivedFormat: 'toon',
        processedData: decodedData
      });
    } catch (error) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid TOON format',
          details: error instanceof Error ? error.message : 'Unknown error'
        },
        { status: 400 }
      );
    }
  }

  // Standard JSON processing
  return NextResponse.json({
    success: true,
    message: 'JSON data processed successfully',
    receivedFormat: 'json',
    processedData: body
  });
}
```

**Testing the API:**

```bash
# Get JSON format (default)
curl http://localhost:3000/api/portfolio-toon

# Get TOON format with statistics
curl http://localhost:3000/api/portfolio-toon?format=toon&stats=true

# Get TOON with pipe delimiter
curl http://localhost:3000/api/portfolio-toon?format=toon&delimiter=|

# POST TOON data
curl -X POST http://localhost:3000/api/portfolio-toon \
  -H "Content-Type: application/json" \
  -d '{"format":"toon","data":"projects[2]{id,name}:\n  1,Test\n  2,Demo"}'
```

---

## 🤖 Example 2: LLM Integration with Claude

Create `src/lib/ai/portfolio-analyzer.ts`:

```typescript
import Anthropic from '@anthropic-ai/sdk';
import { ToonConverter } from '@/lib/utils/toon-converter';

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!
});

interface ProjectData {
  id: string;
  title: string;
  technologies: string[];
  year: number;
  complexity: 'low' | 'medium' | 'high';
}

interface AnalysisResult {
  recommendations: string[];
  techStackAnalysis: {
    mostUsed: string[];
    trending: string[];
    suggestions: string[];
  };
  projectIdeas: Array<{
    title: string;
    description: string;
    technologies: string[];
    estimatedComplexity: string;
  }>;
}

/**
 * Analyze portfolio using Claude with TOON format for token efficiency
 */
export async function analyzePortfolioWithClaude(
  projects: ProjectData[]
): Promise<AnalysisResult> {
  // Convert to TOON for maximum token efficiency (40% reduction)
  const toonData = ToonConverter.toToon(
    { projects },
    { delimiter: '\t' } // Tab delimiter = best compression
  );

  // Log token savings
  if (process.env.NODE_ENV === 'development') {
    ToonConverter.logStats({ projects }, 'Portfolio Projects');
  }

  // Construct prompt with TOON data
  const prompt = `You are a technical portfolio analyst. Analyze the provided project data.

Data is in TOON format (tab-separated values, 2-space indent).

\`\`\`toon
${toonData}
\`\`\`

Please analyze and provide:
1. Most commonly used technologies
2. Trending technology patterns
3. Recommendations for next projects
4. Three specific project ideas that complement the existing portfolio

Return your analysis as JSON with this structure:
{
  "recommendations": ["..."],
  "techStackAnalysis": {
    "mostUsed": ["..."],
    "trending": ["..."],
    "suggestions": ["..."]
  },
  "projectIdeas": [
    {
      "title": "...",
      "description": "...",
      "technologies": ["..."],
      "estimatedComplexity": "low|medium|high"
    }
  ]
}`;

  try {
    const response = await client.messages.create({
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 2000,
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ]
    });

    // Parse Claude's response
    const content = response.content[0];
    if (content.type !== 'text') {
      throw new Error('Unexpected response type');
    }

    // Extract JSON from response
    const jsonMatch = content.text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No JSON found in response');
    }

    const analysis: AnalysisResult = JSON.parse(jsonMatch[0]);

    // Log token usage
    console.log('📊 Claude API Usage:');
    console.log(`   Input tokens:  ${response.usage.input_tokens}`);
    console.log(`   Output tokens: ${response.usage.output_tokens}`);
    console.log(`   Total:         ${response.usage.input_tokens + response.usage.output_tokens}`);

    return analysis;
  } catch (error) {
    console.error('Error analyzing portfolio:', error);
    throw error;
  }
}

/**
 * Generate project suggestions based on tech stack
 */
export async function generateProjectSuggestions(
  techStack: string[]
): Promise<string[]> {
  const toonData = ToonConverter.toToon(
    { technologies: techStack.map((tech, i) => ({ id: i, name: tech })) },
    { delimiter: '\t' }
  );

  const prompt = `Given this technology stack in TOON format:

\`\`\`toon
${toonData}
\`\`\`

Suggest 5 innovative project ideas that leverage these technologies.
Return ONLY a JSON array of project titles.`;

  const response = await client.messages.create({
    model: 'claude-sonnet-4-5-20250929',
    max_tokens: 1000,
    messages: [{ role: 'user', content: prompt }]
  });

  const content = response.content[0];
  if (content.type !== 'text') return [];

  const jsonMatch = content.text.match(/\[[\s\S]*\]/);
  return jsonMatch ? JSON.parse(jsonMatch[0]) : [];
}
```

**Usage Example:**

```typescript
// In your Next.js API route or server component
import { analyzePortfolioWithClaude } from '@/lib/ai/portfolio-analyzer';

const projects = [
  {
    id: '1',
    title: 'E-commerce Platform',
    technologies: ['Next.js', 'React', 'TypeScript', 'Stripe'],
    year: 2024,
    complexity: 'high' as const
  },
  {
    id: '2',
    title: 'Blog CMS',
    technologies: ['Next.js', 'Tailwind', 'MDX'],
    year: 2024,
    complexity: 'medium' as const
  }
];

const analysis = await analyzePortfolioWithClaude(projects);
console.log('Analysis:', analysis);
```

---

## 📊 Example 3: Static Data Generation

Create `scripts/generate-toon-data.ts`:

```typescript
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { ToonConverter } from '../src/lib/utils/toon-converter';

interface Project {
  id: string;
  name: string;
  description: string;
  technologies: string[];
  year: number;
  githubUrl?: string;
  liveUrl?: string;
  featured: boolean;
}

interface Skill {
  name: string;
  category: 'frontend' | 'backend' | 'devops' | 'database' | 'tools';
  proficiency: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  yearsOfExperience: number;
}

interface Certification {
  id: string;
  title: string;
  institution: string;
  year: number;
  credentialUrl?: string;
}

// Sample data (replace with your actual data source)
const projects: Project[] = [
  {
    id: 'kodalabs',
    name: 'KodaLabs Template',
    description: 'Institutional website for development agency',
    technologies: ['Next.js', 'React', 'TypeScript', 'Tailwind'],
    year: 2024,
    githubUrl: 'https://github.com/...',
    liveUrl: 'https://kodalabs.com',
    featured: true
  },
  // ... more projects
];

const skills: Skill[] = [
  {
    name: 'React',
    category: 'frontend',
    proficiency: 'expert',
    yearsOfExperience: 5
  },
  {
    name: 'Next.js',
    category: 'frontend',
    proficiency: 'advanced',
    yearsOfExperience: 3
  },
  {
    name: 'Django',
    category: 'backend',
    proficiency: 'expert',
    yearsOfExperience: 5
  },
  // ... more skills
];

const certifications: Certification[] = [
  {
    id: '1',
    title: 'Full Stack Developer',
    institution: 'EBAC',
    year: 2024,
    credentialUrl: 'https://...'
  },
  // ... more certifications
];

/**
 * Generate TOON files for static data
 */
async function generateToonData() {
  const outputDir = join(process.cwd(), 'public', 'data');

  // Ensure output directory exists
  await mkdir(outputDir, { recursive: true });

  // Generate TOON files with different delimiters
  const datasets = [
    { name: 'projects', data: { projects }, delimiter: '\t' as const },
    { name: 'skills', data: { skills }, delimiter: '\t' as const },
    { name: 'certifications', data: { certifications }, delimiter: ',' as const }
  ];

  console.log('🚀 Generating TOON data files...\n');

  for (const { name, data, delimiter } of datasets) {
    // Generate TOON format
    const toonData = ToonConverter.toToon(data, { delimiter });
    const toonPath = join(outputDir, `${name}.toon`);
    await writeFile(toonPath, toonData, 'utf-8');

    // Generate JSON for backwards compatibility
    const jsonData = JSON.stringify(data, null, 2);
    const jsonPath = join(outputDir, `${name}.json`);
    await writeFile(jsonPath, jsonData, 'utf-8');

    // Calculate and display savings
    const stats = ToonConverter.calculateSavings(data);
    console.log(`✅ Generated ${name}.toon`);
    console.log(`   JSON: ${stats.jsonTokens} tokens (${stats.jsonSize} bytes)`);
    console.log(`   TOON: ${stats.toonTokens} tokens (${stats.toonSize} bytes)`);
    console.log(`   Saved: ${stats.savingsPercent}% (${stats.jsonTokens - stats.toonTokens} tokens)\n`);
  }

  // Generate combined TOON file
  const combinedData = {
    projects,
    skills,
    certifications,
    metadata: {
      generatedAt: new Date().toISOString(),
      totalProjects: projects.length,
      totalSkills: skills.length,
      totalCertifications: certifications.length
    }
  };

  const combinedToon = ToonConverter.toToon(combinedData, { delimiter: '\t' });
  await writeFile(
    join(outputDir, 'portfolio-combined.toon'),
    combinedToon,
    'utf-8'
  );

  const combinedStats = ToonConverter.calculateSavings(combinedData);
  console.log(`✅ Generated portfolio-combined.toon`);
  console.log(`   Total savings: ${combinedStats.savingsPercent}% 🎉\n`);

  console.log('✨ TOON data generation complete!');
}

// Run the script
generateToonData().catch(console.error);
```

**Add to package.json:**

```json
{
  "scripts": {
    "generate:toon": "tsx scripts/generate-toon-data.ts",
    "prebuild": "npm run generate:toon"
  }
}
```

**Run the script:**

```bash
npm run generate:toon
```

---

## 🧪 Example 4: Testing

Create `src/lib/utils/__tests__/toon-converter.test.ts`:

```typescript
import { describe, it, expect } from '@jest/globals';
import { ToonConverter } from '../toon-converter';

describe('ToonConverter', () => {
  describe('toToon', () => {
    it('should convert simple object to TOON', () => {
      const data = {
        users: [
          { id: 1, name: 'Alice', role: 'admin' },
          { id: 2, name: 'Bob', role: 'user' }
        ]
      };

      const toon = ToonConverter.toToon(data);

      expect(toon).toContain('users[2]{id');
      expect(toon).toContain('Alice');
      expect(toon).toContain('admin');
    });

    it('should use specified delimiter', () => {
      const data = { items: [{ id: 1, name: 'Test' }] };

      const toonTab = ToonConverter.toToon(data, { delimiter: '\t' });
      const toonPipe = ToonConverter.toToon(data, { delimiter: '|' });

      expect(toonTab).toContain('\t');
      expect(toonPipe).toContain('|');
    });

    it('should handle nested structures', () => {
      const data = {
        projects: [
          {
            id: 1,
            name: 'Project A',
            metrics: {
              clients: 50,
              satisfaction: 100
            }
          }
        ]
      };

      const toon = ToonConverter.toToon(data);
      expect(toon).toBeTruthy();
      expect(toon.length).toBeGreaterThan(0);
    });
  });

  describe('fromToon', () => {
    it('should decode TOON to JSON', () => {
      const toonData = `users[2]{id,name,role}:
  1,Alice,admin
  2,Bob,user`;

      const result = ToonConverter.fromToon<{ users: Array<{ id: number; name: string; role: string }> }>(toonData);

      expect(result.users).toHaveLength(2);
      expect(result.users[0]).toEqual({ id: 1, name: 'Alice', role: 'admin' });
      expect(result.users[1]).toEqual({ id: 2, name: 'Bob', role: 'user' });
    });

    it('should handle invalid TOON format', () => {
      const invalidToon = 'invalid toon format';

      expect(() => {
        ToonConverter.fromToon(invalidToon);
      }).toThrow();
    });
  });

  describe('calculateSavings', () => {
    it('should calculate token savings accurately', () => {
      const data = {
        items: Array(10).fill(null).map((_, i) => ({
          id: i,
          name: `Item ${i}`,
          value: i * 10
        }))
      };

      const stats = ToonConverter.calculateSavings(data);

      expect(stats.jsonTokens).toBeGreaterThan(0);
      expect(stats.toonTokens).toBeGreaterThan(0);
      expect(stats.jsonTokens).toBeGreaterThan(stats.toonTokens);
      expect(stats.savingsPercent).toBeGreaterThan(0);
    });

    it('should show minimal savings for simple objects', () => {
      const data = { key: 'value' };
      const stats = ToonConverter.calculateSavings(data);

      expect(stats.savingsPercent).toBeLessThan(20);
    });

    it('should show significant savings for uniform arrays', () => {
      const data = {
        products: Array(20).fill(null).map((_, i) => ({
          id: i,
          name: `Product ${i}`,
          price: 99.99,
          inStock: true
        }))
      };

      const stats = ToonConverter.calculateSavings(data);
      expect(stats.savingsPercent).toBeGreaterThan(30);
    });
  });

  describe('bidirectional conversion', () => {
    it('should preserve data through encode/decode cycle', () => {
      const original = {
        projects: [
          { id: 1, name: 'Project A', year: 2024 },
          { id: 2, name: 'Project B', year: 2024 }
        ]
      };

      const toon = ToonConverter.toToon(original);
      const restored = ToonConverter.fromToon(toon);

      expect(restored).toEqual(original);
    });

    it('should handle special characters', () => {
      const original = {
        items: [
          { id: 1, text: 'Hello, world!' },
          { id: 2, text: 'Price: $99.99' }
        ]
      };

      const toon = ToonConverter.toToon(original);
      const restored = ToonConverter.fromToon(toon);

      expect(restored).toEqual(original);
    });
  });

  describe('isValid', () => {
    it('should validate correct TOON format', () => {
      const validToon = `items[1]{id,name}:
  1,Test`;

      expect(ToonConverter.isValid(validToon)).toBe(true);
    });

    it('should reject invalid TOON format', () => {
      const invalidToon = 'not toon format';

      expect(ToonConverter.isValid(invalidToon)).toBe(false);
    });
  });
});
```

**Run tests:**

```bash
npm test -- toon-converter.test.ts
```

---

## 🎨 Example 5: React Component Integration

Create `src/components/data-viewer.tsx`:

```typescript
'use client';

import { useState } from 'react';
import { ToonConverter } from '@/lib/utils/toon-converter';

interface DataViewerProps {
  data: unknown;
  title?: string;
}

export function DataViewer({ data, title = 'Data' }: DataViewerProps) {
  const [format, setFormat] = useState<'json' | 'toon'>('json');
  const [delimiter, setDelimiter] = useState<',' | '\t' | '|'>('\t');

  const stats = ToonConverter.calculateSavings(data);

  const jsonData = JSON.stringify(data, null, 2);
  const toonData = ToonConverter.toToon(data, { delimiter });

  return (
    <div className="space-y-4 p-4 border rounded-lg">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">{title}</h3>
        
        {/* Format Toggle */}
        <div className="flex gap-2">
          <button
            onClick={() => setFormat('json')}
            className={`px-3 py-1 rounded ${
              format === 'json'
                ? 'bg-blue-500 text-white'
                : 'bg-gray-200'
            }`}
          >
            JSON
          </button>
          <button
            onClick={() => setFormat('toon')}
            className={`px-3 py-1 rounded ${
              format === 'toon'
                ? 'bg-blue-500 text-white'
                : 'bg-gray-200'
            }`}
          >
            TOON
          </button>
        </div>
      </div>

      {/* Delimiter Options (TOON only) */}
      {format === 'toon' && (
        <div className="flex gap-2 items-center text-sm">
          <span className="text-gray-600">Delimiter:</span>
          {[',' as const, '\t' as const, '|' as const].map((delim) => (
            <button
              key={delim}
              onClick={() => setDelimiter(delim)}
              className={`px-2 py-1 rounded text-xs ${
                delimiter === delim
                  ? 'bg-green-500 text-white'
                  : 'bg-gray-100'
              }`}
            >
              {delim === '\t' ? 'TAB' : delim === ',' ? 'COMMA' : 'PIPE'}
            </button>
          ))}
        </div>
      )}

      {/* Token Statistics */}
      <div className="bg-gray-50 p-3 rounded text-sm space-y-1">
        <div className="flex justify-between">
          <span>JSON Tokens:</span>
          <span className="font-mono">{stats.jsonTokens}</span>
        </div>
        <div className="flex justify-between">
          <span>TOON Tokens:</span>
          <span className="font-mono">{stats.toonTokens}</span>
        </div>
        <div className="flex justify-between font-semibold text-green-600">
          <span>Savings:</span>
          <span>{stats.savingsPercent}%</span>
        </div>
      </div>

      {/* Data Display */}
      <pre className="bg-gray-900 text-gray-100 p-4 rounded overflow-x-auto text-sm">
        <code>{format === 'json' ? jsonData : toonData}</code>
      </pre>

      {/* Copy Button */}
      <button
        onClick={() => {
          const textToCopy = format === 'json' ? jsonData : toonData;
          navigator.clipboard.writeText(textToCopy);
        }}
        className="w-full py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
      >
        📋 Copy {format.toUpperCase()}
      </button>
    </div>
  );
}
```

**Usage in your page:**

```typescript
import { DataViewer } from '@/components/data-viewer';

export default function DemoPage() {
  const sampleData = {
    projects: [
      { id: 1, name: 'Project A', tech: ['React', 'Node'] },
      { id: 2, name: 'Project B', tech: ['Vue', 'Python'] },
      { id: 3, name: 'Project C', tech: ['Next.js', 'Django'] }
    ]
  };

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-3xl font-bold mb-8">TOON Format Demo</h1>
      <DataViewer data={sampleData} title="Portfolio Projects" />
    </div>
  );
}
```

---

## 🔧 CLI Usage Examples

### Convert Files

```bash
# Install CLI globally
npm install -g @toon-format/cli

# Convert single file
npx @toon-format/cli data.json -o data.toon

# With statistics
npx @toon-format/cli data.json --stats -o data.toon

# Tab delimiter (maximum efficiency)
npx @toon-format/cli data.json --delimiter "\t" -o data.toon

# Pipe from stdin
cat data.json | npx @toon-format/cli > data.toon
echo '{"name":"Alice"}' | npx @toon-format/cli
```

### Batch Conversion Script

```bash
#!/bin/bash
# convert-all-toon.sh

for file in src/data/*.json; do
  output="${file%.json}.toon"
  echo "Converting $file → $output"
  npx @toon-format/cli "$file" --delimiter "\t" --stats -o "$output"
done
```

---

## 📚 TypeScript Types

Create `src/types/toon.ts`:

```typescript
/**
 * TOON format response type
 */
export interface ToonResponse<T = unknown> {
  format: 'toon';
  delimiter: ',' | '\t' | '|';
  data: string;
  stats?: {
    jsonTokens: number;
    toonTokens: number;
    savingsPercent: number;
  };
  metadata?: {
    generatedAt: string;
    version: string;
  };
}

/**
 * TOON conversion options
 */
export interface ToonConversionOptions {
  delimiter?: ',' | '\t' | '|';
  indent?: number;
  lengthMarker?: string;
  includeStats?: boolean;
  strict?: boolean;
}

/**
 * Token statistics
 */
export interface TokenStats {
  jsonTokens: number;
  toonTokens: number;
  savingsPercent: number;
  jsonSize: number;
  toonSize: number;
}

/**
 * TOON-enabled API request
 */
export interface ToonRequest<T = unknown> {
  format?: 'json' | 'toon';
  data: T | string;
  options?: ToonConversionOptions;
}
```

---

## ✅ Next Steps

1. **Install the package**: `npm install @toon-format/toon`
2. **Copy** the `ToonConverter` utility class
3. **Create** your first TOON-enabled API endpoint
4. **Test** with different data structures
5. **Measure** token savings
6. **Integrate** with your LLM workflows

## 📖 Additional Resources

- **TOON GitHub**: https://github.com/toon-format/toon
- **NPM Package**: https://www.npmjs.com/package/@toon-format/toon
- **Full Documentation**: See `TOON_FORMAT_EVALUATION.md`

---

**Ready to save 30-60% on tokens?** Start with the portfolio API example above! 🚀
