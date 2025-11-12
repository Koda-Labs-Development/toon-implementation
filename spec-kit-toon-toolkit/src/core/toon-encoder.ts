/**
 * TOON Format Encoder/Decoder
 * Implements the core TOON (Token-Oriented Object Notation) format
 *
 * Format: Tab-separated tabular data with schema declarations
 * Example:
 *   arrayName[count]{field1,field2,field3}:
 *     value1,value2,value3
 *     value1,value2,value3
 */

export interface ToonEncodeOptions {
  delimiter?: ',' | '\t' | '|';
  indent?: number;
  lengthMarker?: string;
}

export interface ToonDecodeOptions {
  strict?: boolean;
}

type ToonValue = string | number | boolean | null | ToonValue[] | { [key: string]: ToonValue };

/**
 * Encode JavaScript object to TOON format
 */
export function encode(data: unknown, options: ToonEncodeOptions = {}): string {
  const delimiter = options.delimiter || '\t';
  const indent = options.indent || 2;

  return encodeToon(data, delimiter, indent, 0);
}

/**
 * Decode TOON format string to JavaScript object
 */
export function decode<T = unknown>(toonData: string, options: ToonDecodeOptions = {}): T {
  const strict = options.strict !== false;
  return decodeToon(toonData, strict) as T;
}

/**
 * Internal encoder function
 */
function encodeToon(data: unknown, delimiter: string, indentSize: number, level: number): string {
  const indent = ' '.repeat(level * indentSize);
  const nextIndent = ' '.repeat((level + 1) * indentSize);

  if (data === null) return 'null';
  if (data === undefined) return 'null';
  if (typeof data === 'boolean') return data.toString();
  if (typeof data === 'number') return data.toString();
  if (typeof data === 'string') return escapeString(data, delimiter);

  if (Array.isArray(data)) {
    if (data.length === 0) return '[]';

    // Check if array contains objects with consistent schema
    if (data.every(item => typeof item === 'object' && item !== null && !Array.isArray(item))) {
      return encodeArrayOfObjects(data as Record<string, unknown>[], delimiter, indentSize, level);
    }

    // Simple array format (not optimized)
    return `[${data.map(item => encodeToon(item, delimiter, indentSize, level)).join(delimiter)}]`;
  }

  if (typeof data === 'object') {
    const obj = data as Record<string, unknown>;
    const entries = Object.entries(obj);

    if (entries.length === 0) return '{}';

    const lines: string[] = [];
    for (const [key, value] of entries) {
      if (Array.isArray(value) && value.length > 0 &&
          value.every(item => typeof item === 'object' && item !== null && !Array.isArray(item))) {
        // Array of objects - use TOON table format
        const arrayStr = encodeArrayOfObjects(value as Record<string, unknown>[], delimiter, indentSize, level + 1);
        lines.push(`${nextIndent}${key}${arrayStr}`);
      } else {
        // Regular value
        const valueStr = encodeToon(value, delimiter, indentSize, level + 1);
        lines.push(`${nextIndent}${key}: ${valueStr}`);
      }
    }

    return entries.length === 1 ? `\n${lines[0]}` : `\n${lines.join('\n')}`;
  }

  return String(data);
}

/**
 * Encode array of objects as TOON table
 */
function encodeArrayOfObjects(
  data: Record<string, unknown>[],
  delimiter: string,
  indentSize: number,
  level: number
): string {
  if (data.length === 0) return '[]';

  const indent = ' '.repeat(level * indentSize);
  const rowIndent = ' '.repeat((level + 1) * indentSize);

  // Extract schema from first object
  const fields = Object.keys(data[0]);
  const count = data.length;

  // Build header: [count]{field1,field2,field3}:
  const header = `[${count}]{${fields.join(delimiter)}}:`;

  // Build rows
  const rows = data.map(item => {
    const values = fields.map(field => {
      const value = item[field];
      return formatValue(value, delimiter);
    });
    return `${rowIndent}${values.join(delimiter)}`;
  });

  return `${header}\n${rows.join('\n')}`;
}

/**
 * Format a value for TOON table cell
 */
function formatValue(value: unknown, delimiter: string): string {
  if (value === null || value === undefined) return 'null';
  if (typeof value === 'boolean') return value.toString();
  if (typeof value === 'number') return value.toString();

  if (Array.isArray(value)) {
    // Nested array - use pipe delimiter
    return `"${value.map(v => formatValue(v, '|')).join('|')}"`;
  }

  if (typeof value === 'object') {
    // Nested object - serialize as JSON (not optimal but handles edge cases)
    return JSON.stringify(value);
  }

  if (typeof value === 'string') {
    // Check if string needs quoting
    if (value.includes(delimiter) || value.includes('\n') || value.includes('"') ||
        value.includes('|') || value.includes(',') || value.includes('\t')) {
      return `"${value.replace(/"/g, '""')}"`;
    }
    return value;
  }

  return String(value);
}

/**
 * Escape string value
 */
function escapeString(str: string, delimiter: string): string {
  if (str.includes(delimiter) || str.includes('\n') || str.includes('"')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Internal decoder function
 */
function decodeToon(toonData: string, strict: boolean): unknown {
  const lines = toonData.trim().split('\n');

  if (lines.length === 0) return null;

  // Check if it's a simple value
  if (lines.length === 1 && !lines[0].includes(':') && !lines[0].includes('[')) {
    return parseValue(lines[0].trim());
  }

  return parseObject(lines, 0, strict).value;
}

/**
 * Parse object from lines
 */
function parseObject(lines: string[], startIdx: number, strict: boolean): { value: Record<string, unknown>; endIdx: number } {
  const result: Record<string, unknown> = {};
  let i = startIdx;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Check for array table format: name[count]{fields}:
    const arrayMatch = trimmed.match(/^(\w+)\[(\d+)\]\{([^}]+)\}:$/);
    if (arrayMatch) {
      const [, name, count, fieldsStr] = arrayMatch;
      const fields = fieldsStr.split(/[\t,|]/).map(f => f.trim());
      const arrayResult = parseArray(lines, i + 1, parseInt(count), fields);
      result[name] = arrayResult.value;
      i = arrayResult.endIdx;
      continue;
    }

    // Check for key-value pair
    const kvMatch = trimmed.match(/^(\w+):\s*(.*)$/);
    if (kvMatch) {
      const [, key, value] = kvMatch;
      result[key] = parseValue(value);
      i++;
      continue;
    }

    // Skip unrecognized lines
    i++;
  }

  return { value: result, endIdx: i };
}

/**
 * Parse array table from lines
 */
function parseArray(
  lines: string[],
  startIdx: number,
  count: number,
  fields: string[]
): { value: Record<string, unknown>[]; endIdx: number } {
  const result: Record<string, unknown>[] = [];
  let i = startIdx;

  for (let row = 0; row < count && i < lines.length; row++) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Parse row values
    const values = parseRow(trimmed);

    // Create object from fields and values
    const obj: Record<string, unknown> = {};
    for (let j = 0; j < fields.length && j < values.length; j++) {
      obj[fields[j]] = parseValue(values[j]);
    }

    result.push(obj);
    i++;
  }

  return { value: result, endIdx: i };
}

/**
 * Parse row into values (handles quoted strings)
 */
function parseRow(row: string): string[] {
  const values: string[] = [];
  let current = '';
  let inQuotes = false;
  let i = 0;

  while (i < row.length) {
    const char = row[i];

    if (char === '"') {
      if (inQuotes && row[i + 1] === '"') {
        // Escaped quote
        current += '"';
        i += 2;
        continue;
      }
      inQuotes = !inQuotes;
      i++;
      continue;
    }

    if (!inQuotes && (char === '\t' || char === ',' || char === '|')) {
      values.push(current.trim());
      current = '';
      i++;
      continue;
    }

    current += char;
    i++;
  }

  if (current) {
    values.push(current.trim());
  }

  return values;
}

/**
 * Parse a single value
 */
function parseValue(value: string): unknown {
  const trimmed = value.trim();

  if (trimmed === 'null' || trimmed === '') return null;
  if (trimmed === 'true') return true;
  if (trimmed === 'false') return false;

  // Try to parse as number
  if (/^-?\d+(\.\d+)?$/.test(trimmed)) {
    const num = Number(trimmed);
    if (!isNaN(num)) return num;
  }

  // Remove quotes if present
  if (trimmed.startsWith('"') && trimmed.endsWith('"')) {
    const unquoted = trimmed.slice(1, -1).replace(/""/g, '"');

    // Check if it's a pipe-delimited array
    if (unquoted.includes('|')) {
      return unquoted.split('|').map(v => parseValue(v.trim()));
    }

    return unquoted;
  }

  // Try to parse as JSON (for nested objects)
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    try {
      return JSON.parse(trimmed);
    } catch {
      // Not JSON, return as string
    }
  }

  return trimmed;
}
