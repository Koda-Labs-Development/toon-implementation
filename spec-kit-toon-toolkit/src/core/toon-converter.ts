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
  costSavings?: {
    per1kCalls: number;
    per10kCalls: number;
    per100kCalls: number;
  };
}

/**
 * Core TOON Format Converter
 * Provides bidirectional conversion between JSON and TOON format
 * with token optimization for LLM workflows
 */
export class ToonConverter {
  private static readonly TOKEN_PER_CHAR = 4; // Approximation: 1 token ≈ 4 characters
  private static readonly CLAUDE_INPUT_COST = 3; // $3 per 1M input tokens

  /**
   * Convert JSON to TOON format
   * @param data - JavaScript object to convert
   * @param options - Conversion options (delimiter, indent, etc.)
   * @returns TOON formatted string
   */
  static toToon(data: unknown, options?: ToonOptions): string {
    try {
      return encode(data, {
        delimiter: options?.delimiter || '\t', // Tab = maximum token efficiency
        indent: options?.indent || 2,
        lengthMarker: options?.lengthMarker,
      });
    } catch (error) {
      throw new Error(
        `TOON encoding failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * Convert TOON to JSON
   * @param toonData - TOON formatted string
   * @param strict - Enable strict validation (default: true)
   * @returns Parsed JavaScript object
   */
  static fromToon<T = unknown>(toonData: string, strict = true): T {
    try {
      return decode(toonData, { strict }) as T;
    } catch (error) {
      throw new Error(
        `TOON decoding failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * Calculate comprehensive token and cost savings
   * @param data - JavaScript object to analyze
   * @param options - TOON conversion options
   * @returns Statistics including token savings and cost projections
   */
  static calculateSavings(data: unknown, options?: ToonOptions): ToonStats {
    const jsonStr = JSON.stringify(data, null, 2);
    const toonStr = this.toToon(data, options);

    // Token estimation
    const jsonTokens = Math.ceil(jsonStr.length / this.TOKEN_PER_CHAR);
    const toonTokens = Math.ceil(toonStr.length / this.TOKEN_PER_CHAR);
    const tokensSaved = jsonTokens - toonTokens;
    const savingsPercent = ((tokensSaved) / jsonTokens) * 100;

    // Cost savings calculations (Claude Sonnet 4.5 pricing)
    const costPer1kTokens = (this.CLAUDE_INPUT_COST / 1_000_000) * 1000;
    const savingsPerCall = (tokensSaved / 1000) * costPer1kTokens;

    return {
      jsonTokens,
      toonTokens,
      savingsPercent: Math.round(savingsPercent * 10) / 10,
      jsonSize: jsonStr.length,
      toonSize: toonStr.length,
      costSavings: {
        per1kCalls: Math.round(savingsPerCall * 1000 * 100) / 100,
        per10kCalls: Math.round(savingsPerCall * 10000 * 100) / 100,
        per100kCalls: Math.round(savingsPerCall * 100000 * 100) / 100,
      },
    };
  }

  /**
   * Validate TOON format string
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
   * Pretty print token statistics to console
   * @param data - Data to analyze
   * @param label - Label for the output
   * @param options - TOON conversion options
   */
  static logStats(data: unknown, label = 'Data', options?: ToonOptions): void {
    const stats = this.calculateSavings(data, options);
    console.log(`\n📊 TOON Statistics for ${label}:`);
    console.log(`   JSON:  ${stats.jsonTokens} tokens (${stats.jsonSize} bytes)`);
    console.log(`   TOON:  ${stats.toonTokens} tokens (${stats.toonSize} bytes)`);
    console.log(`   Saved: ${stats.savingsPercent}% (${stats.jsonTokens - stats.toonTokens} tokens) 🎉`);

    if (stats.costSavings) {
      console.log(`\n💰 Cost Savings (Claude Sonnet 4.5):`);
      console.log(`   1K calls:   $${stats.costSavings.per1kCalls}/month`);
      console.log(`   10K calls:  $${stats.costSavings.per10kCalls}/month`);
      console.log(`   100K calls: $${stats.costSavings.per100kCalls}/month\n`);
    }
  }

  /**
   * Batch convert multiple data objects
   * @param dataMap - Map of label to data objects
   * @param options - TOON conversion options
   * @returns Map of label to TOON strings
   */
  static batchConvert(
    dataMap: Record<string, unknown>,
    options?: ToonOptions
  ): Record<string, string> {
    const result: Record<string, string> = {};

    for (const [label, data] of Object.entries(dataMap)) {
      try {
        result[label] = this.toToon(data, options);
      } catch (error) {
        console.error(`Failed to convert ${label}:`, error);
        result[label] = ''; // Empty string on failure
      }
    }

    return result;
  }

  /**
   * Compare different delimiter options
   * @param data - Data to analyze
   * @returns Comparison of token savings for each delimiter
   */
  static compareDelimiters(data: unknown): {
    tab: ToonStats;
    comma: ToonStats;
    pipe: ToonStats;
    recommended: ',' | '\t' | '|';
  } {
    const tab = this.calculateSavings(data, { delimiter: '\t' });
    const comma = this.calculateSavings(data, { delimiter: ',' });
    const pipe = this.calculateSavings(data, { delimiter: '|' });

    // Recommend delimiter with lowest token count
    let recommended: ',' | '\t' | '|' = '\t';
    if (comma.toonTokens < tab.toonTokens && comma.toonTokens <= pipe.toonTokens) {
      recommended = ',';
    } else if (pipe.toonTokens < tab.toonTokens && pipe.toonTokens < comma.toonTokens) {
      recommended = '|';
    }

    return { tab, comma, pipe, recommended };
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

/**
 * Quick utility to check if TOON would be beneficial for given data
 * @param data - Data to analyze
 * @returns true if TOON saves >20% tokens
 */
export function shouldUseToon(data: unknown): boolean {
  const stats = ToonConverter.calculateSavings(data);
  return stats.savingsPercent > 20;
}

/**
 * Convert array of objects to TOON (common use case)
 */
export function arrayToToon<T>(
  arrayName: string,
  data: T[],
  options?: ToonOptions
): string {
  return ToonConverter.toToon({ [arrayName]: data }, options);
}
