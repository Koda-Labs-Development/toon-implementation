#!/usr/bin/env node

import { program } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import prompts from 'prompts';
import * as fs from 'fs-extra';
import * as path from 'path';
import { ToonConverter } from '../core/toon-converter';
import { SpecKitWrapper, convertSpecKitDirectory } from '../core/speckit-wrapper';
import { NextJSAPIGenerator } from '../adapters/nextjs/api-generator';
import { PayloadCollectionGenerator } from '../adapters/payload/collection-generator';
import { ProjectConfig, CLIOptions } from '../core/types';

const VERSION = '1.0.0';

/**
 * Main CLI entry point
 */
program
  .name('speckit-toon')
  .description('Spec-Kit + TOON toolkit for token-optimized AI-driven development')
  .version(VERSION);

/**
 * Init command - Initialize project with Spec-Kit + TOON
 */
program
  .command('init')
  .description('Initialize Spec-Kit + TOON in your project')
  .option('-t, --type <type>', 'Project type (nextjs|django|payload|generic)')
  .option('-y, --yes', 'Skip prompts and use defaults')
  .action(async (options) => {
    console.log(chalk.cyan.bold('\n🚀 Spec-Kit + TOON Toolkit Setup\n'));

    let projectType = options.type;
    let projectName = path.basename(process.cwd());

    if (!options.yes) {
      const response = await prompts([
        {
          type: 'select',
          name: 'type',
          message: 'Select your project type:',
          choices: [
            { title: 'Next.js (App Router)', value: 'nextjs' },
            { title: 'Django', value: 'django' },
            { title: 'Payload CMS', value: 'payload' },
            { title: 'Generic', value: 'generic' },
          ],
          initial: 0,
        },
        {
          type: 'text',
          name: 'name',
          message: 'Project name:',
          initial: projectName,
        },
        {
          type: 'confirm',
          name: 'specKit',
          message: 'Enable Spec-Kit integration?',
          initial: true,
        },
        {
          type: 'select',
          name: 'delimiter',
          message: 'TOON delimiter:',
          choices: [
            { title: 'Tab (recommended)', value: '\t' },
            { title: 'Comma', value: ',' },
            { title: 'Pipe', value: '|' },
          ],
          initial: 0,
        },
      ]);

      projectType = response.type;
      projectName = response.name;
    }

    const spinner = ora('Setting up project...').start();

    try {
      // Create config directory
      const configDir = path.join(process.cwd(), '.speckit-toon');
      await fs.ensureDir(configDir);

      // Create project config
      const config: ProjectConfig = {
        type: projectType || 'generic',
        name: projectName,
        version: VERSION,
        specKitEnabled: true,
        toonOptions: {
          delimiter: '\t',
          autoConvert: true,
          preserveMarkdown: true,
        },
        paths: {
          specs: 'specs',
          output: 'dist',
          templates: path.join(configDir, 'templates'),
        },
      };

      await fs.writeJSON(path.join(configDir, 'config.json'), config, {
        spaces: 2,
      });

      // Copy utilities
      await copyUtilities(projectType, configDir);

      // Create directory structure
      await fs.ensureDir(config.paths.specs);
      await fs.ensureDir(path.join(configDir, 'prompts'));

      spinner.succeed('Project initialized successfully!');

      console.log(chalk.green('\n✅ Setup complete!\n'));
      console.log(chalk.dim('Next steps:'));
      console.log(chalk.dim('  1. Review configuration in .speckit-toon/config.json'));
      console.log(chalk.dim('  2. Run "speckit-toon convert" to convert existing specs'));
      console.log(chalk.dim('  3. Use "speckit-toon generate" to create code from specs\n'));
    } catch (error) {
      spinner.fail('Setup failed');
      console.error(chalk.red(error instanceof Error ? error.message : 'Unknown error'));
      process.exit(1);
    }
  });

/**
 * Convert command - Convert Spec-Kit markdown to TOON
 */
program
  .command('convert')
  .description('Convert Spec-Kit markdown files to TOON format')
  .argument('[path]', 'Path to specs directory or file', 'specs')
  .option('-o, --output <dir>', 'Output directory')
  .option('-s, --stats', 'Show token savings statistics')
  .action(async (specsPath: string, options: CLIOptions) => {
    const spinner = ora('Converting to TOON format...').start();

    try {
      const result = await convertSpecKitDirectory(specsPath);

      spinner.succeed(`Converted ${result.artifacts.length} files`);

      if (options.stats) {
        console.log(chalk.cyan('\n📊 Conversion Statistics:\n'));
        console.log(`Total files: ${result.artifacts.length}`);
        console.log(`Total tokens saved: ${chalk.green(result.totalTokensSaved)}`);
        console.log(`Average savings: ${chalk.green(
          Math.round(
            result.artifacts.reduce((sum, a) => sum + a.stats.savingsPercent, 0) /
              result.artifacts.length
          )
        )}%\n`);

        // Show individual file stats
        result.artifacts.forEach((artifact) => {
          console.log(
            `${chalk.dim(path.basename(artifact.originalPath))}: ` +
              `${chalk.green(artifact.stats.savingsPercent + '%')} ` +
              `(${artifact.stats.tokensSaved} tokens)`
          );
        });
      }

      if (result.errors.length > 0) {
        console.log(chalk.yellow('\n⚠️  Errors:\n'));
        result.errors.forEach((error) => console.log(chalk.yellow(`  - ${error}`)));
      }
    } catch (error) {
      spinner.fail('Conversion failed');
      console.error(chalk.red(error instanceof Error ? error.message : 'Unknown error'));
      process.exit(1);
    }
  });

/**
 * Generate command - Generate code from specs
 */
program
  .command('generate')
  .description('Generate code from Spec-Kit specifications')
  .argument('[type]', 'What to generate (api|models|collections)', 'api')
  .option('-i, --input <path>', 'Input spec file or directory')
  .option('-o, --output <dir>', 'Output directory')
  .action(async (type: string, options: CLIOptions) => {
    const spinner = ora(`Generating ${type}...`).start();

    try {
      const config = await loadConfig();

      switch (type) {
        case 'api':
          await generateAPI(config, options);
          break;
        case 'models':
          await generateModels(config, options);
          break;
        case 'collections':
          await generateCollections(config, options);
          break;
        default:
          throw new Error(`Unknown generation type: ${type}`);
      }

      spinner.succeed(`${type} generated successfully`);
    } catch (error) {
      spinner.fail(`${type} generation failed`);
      console.error(chalk.red(error instanceof Error ? error.message : 'Unknown error'));
      process.exit(1);
    }
  });

/**
 * Analyze command - Analyze data for TOON suitability
 */
program
  .command('analyze')
  .description('Analyze data for TOON token savings')
  .argument('<file>', 'JSON file to analyze')
  .option('-c, --compare', 'Compare different delimiters')
  .action(async (file: string, options: CLIOptions) => {
    try {
      const data = await fs.readJSON(file);

      console.log(chalk.cyan.bold('\n📊 TOON Analysis\n'));

      if (options.compare) {
        const comparison = ToonConverter.compareDelimiters(data);

        console.log(chalk.bold('Tab delimiter:'));
        displayStats(comparison.tab);

        console.log(chalk.bold('\nComma delimiter:'));
        displayStats(comparison.comma);

        console.log(chalk.bold('\nPipe delimiter:'));
        displayStats(comparison.pipe);

        console.log(
          chalk.green.bold(`\n✅ Recommended: ${comparison.recommended === '\t' ? 'TAB' : comparison.recommended}\n`)
        );
      } else {
        const stats = ToonConverter.calculateSavings(data);
        displayStats(stats);
      }
    } catch (error) {
      console.error(chalk.red(error instanceof Error ? error.message : 'Unknown error'));
      process.exit(1);
    }
  });

/**
 * Stats command - Show toolkit statistics
 */
program
  .command('stats')
  .description('Show project statistics')
  .action(async () => {
    try {
      const config = await loadConfig();

      console.log(chalk.cyan.bold('\n📊 Project Statistics\n'));
      console.log(`Project: ${chalk.bold(config.name)}`);
      console.log(`Type: ${chalk.bold(config.type)}`);
      console.log(`Spec-Kit: ${chalk.bold(config.specKitEnabled ? 'Enabled' : 'Disabled')}`);
      console.log(`\nPaths:`);
      console.log(`  Specs: ${chalk.dim(config.paths.specs)}`);
      console.log(`  Output: ${chalk.dim(config.paths.output)}`);
      console.log(`  Templates: ${chalk.dim(config.paths.templates)}\n`);

      // Count TOON files
      const toonFiles = await countToonFiles(config.paths.specs);
      console.log(`TOON files: ${chalk.green(toonFiles)}\n`);
    } catch (error) {
      console.error(chalk.red('No .speckit-toon configuration found. Run "speckit-toon init" first.'));
      process.exit(1);
    }
  });

// Parse arguments
program.parse();

/**
 * Helper functions
 */

async function loadConfig(): Promise<ProjectConfig> {
  const configPath = path.join(process.cwd(), '.speckit-toon', 'config.json');

  if (!(await fs.pathExists(configPath))) {
    throw new Error('No .speckit-toon configuration found. Run "speckit-toon init" first.');
  }

  return await fs.readJSON(configPath);
}

async function copyUtilities(projectType: string, targetDir: string): Promise<void> {
  // Copy TOON converter utility based on project type
  const utilsDir = path.join(targetDir, 'utils');
  await fs.ensureDir(utilsDir);

  if (projectType === 'nextjs' || projectType === 'payload') {
    // Copy TypeScript version (simplified, actual implementation would copy from source)
    const toonUtilContent = `// TOON Converter utility
// Install: npm install @toon-format/toon
export { ToonConverter, encodeToon, decodeToon } from '@kodalabs/spec-kit-toon';
`;
    await fs.writeFile(path.join(utilsDir, 'toon-converter.ts'), toonUtilContent);
  } else if (projectType === 'django') {
    // Copy Python version
    const toonUtilContent = `# TOON Converter utility
# Install: pip install toon-format
from spec_kit_toon.core.toon_converter import ToonConverter, should_use_toon
`;
    await fs.writeFile(path.join(utilsDir, 'toon_converter.py'), toonUtilContent);
  }
}

async function generateAPI(config: ProjectConfig, options: CLIOptions): Promise<void> {
  if (config.type !== 'nextjs') {
    throw new Error('API generation is only supported for Next.js projects');
  }

  // TODO: Implement API generation
  console.log(chalk.yellow('API generation coming soon...'));
}

async function generateModels(config: ProjectConfig, options: CLIOptions): Promise<void> {
  if (config.type !== 'django') {
    throw new Error('Model generation is only supported for Django projects');
  }

  // TODO: Implement model generation
  console.log(chalk.yellow('Model generation coming soon...'));
}

async function generateCollections(config: ProjectConfig, options: CLIOptions): Promise<void> {
  if (config.type !== 'payload') {
    throw new Error('Collection generation is only supported for Payload CMS projects');
  }

  // TODO: Implement collection generation
  console.log(chalk.yellow('Collection generation coming soon...'));
}

function displayStats(stats: any): void {
  console.log(`  JSON tokens: ${chalk.dim(stats.jsonTokens)}`);
  console.log(`  TOON tokens: ${chalk.dim(stats.toonTokens)}`);
  console.log(`  Savings: ${chalk.green.bold(stats.savingsPercent + '%')} (${stats.jsonTokens - stats.toonTokens} tokens)`);

  if (stats.costSavings) {
    console.log(`\n  Cost savings (Claude Sonnet 4.5):`);
    console.log(`    1K calls:   ${chalk.green('$' + stats.costSavings.per1kCalls)}`);
    console.log(`    10K calls:  ${chalk.green('$' + stats.costSavings.per10kCalls)}`);
    console.log(`    100K calls: ${chalk.green('$' + stats.costSavings.per100kCalls)}`);
  }
}

async function countToonFiles(specsDir: string): Promise<number> {
  const glob = await import('fast-glob');
  const files = await glob.glob('**/*.toon', { cwd: specsDir });
  return files.length;
}
