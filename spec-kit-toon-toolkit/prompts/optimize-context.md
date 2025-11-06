# Optimize LLM Context with TOON

You are optimizing data for LLM context windows using TOON format.

## Original Data

```json
{ORIGINAL_DATA}
```

## Your Task

Convert the above data to TOON format and provide optimization recommendations.

## Steps

1. **Analyze Structure**: Identify arrays of objects with uniform schemas
2. **Assess Suitability**: Determine if TOON would provide significant savings
3. **Convert to TOON**: Generate TOON representation
4. **Calculate Savings**: Estimate token reduction
5. **Recommend Changes**: Suggest data structure improvements for better TOON efficiency

## Output Format

Return as JSON:

```json
{
  "analysis": {
    "uniformArrays": ["array1", "array2"],
    "nestedDepth": 2,
    "suitability": "high|medium|low",
    "reason": "explanation"
  },
  "toonData": "...TOON formatted data...",
  "savings": {
    "originalTokens": 1000,
    "toonTokens": 600,
    "savingsPercent": 40,
    "costSavings": {
      "per1kCalls": 1.2,
      "per10kCalls": 12.0,
      "per100kCalls": 120.0
    }
  },
  "recommendations": [
    "Flatten nested structures where possible",
    "Consolidate related fields",
    "Use consistent field names across arrays"
  ]
}
```

## TOON Guidelines

**When TOON is Most Effective:**
- Arrays of 10+ objects with uniform schema
- Tabular data (reports, analytics, metrics)
- Task lists, user stories, data models
- API contracts and specifications

**When to Avoid TOON:**
- Deeply nested objects (>3 levels)
- Non-uniform data structures
- Very small datasets (<5 items)
- Data with many null/optional fields
