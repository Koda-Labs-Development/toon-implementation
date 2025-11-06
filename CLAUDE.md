# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository Purpose

This repository contains the **Spec-Kit + TOON Toolkit** - a comprehensive NPM package combining GitHub Spec-Kit integration with TOON (Token-Oriented Object Notation) format support for Next.js, Django, and Payload CMS projects.

**TOON** is a compact data format designed for LLM interactions that achieves 30-60% token reduction compared to JSON, providing direct cost savings on API calls and improved context efficiency.

The toolkit includes:
- Global CLI tool (`speckit-toon`)
- Framework adapters (Next.js, Django, Payload CMS)
- Core TOON conversion utilities
- Spec-Kit integration for specification-driven development
- AI prompt templates
- Complete documentation

## Documentation Structure & Reading Order

### Toolkit Documentation (`spec-kit-toon-toolkit/docs/`)

**Start Here:**
1. **spec-kit-toon-toolkit/README.md** - Main toolkit documentation
2. **spec-kit-toon-toolkit/docs/GETTING_STARTED.md** - Quick start guide with installation
3. **spec-kit-toon-toolkit/docs/DOCUMENTATION_INDEX.md** - Complete documentation index

**Understanding TOON:**
4. **spec-kit-toon-toolkit/docs/TOON_OVERVIEW.md** - 5-minute TOON introduction
5. **spec-kit-toon-toolkit/docs/TOON_FORMAT.md** - Complete format specification and benchmarks
6. **spec-kit-toon-toolkit/docs/TOON_IMPLEMENTATION.md** - Code examples and implementation patterns
7. **spec-kit-toon-toolkit/docs/TOON_USE_CASES.md** - When to use TOON (pros/cons)

**Spec-Kit Integration:**
8. **spec-kit-toon-toolkit/docs/SPECKIT_SETUP.md** - Setting up GitHub Spec-Kit
9. **spec-kit-toon-toolkit/docs/SPECKIT_TOON_INTEGRATION.md** - Combining Spec-Kit with TOON

### Project-Specific Documentation (Root Directory)

**Your Data & Analysis:**
- **TOON_ALL_PROJECTS_SUMMARY.md** - Cross-project evaluation and ROI analysis
- **TOON_REAL_DATA_EXAMPLES.md** - Before/after comparisons with your portfolio data

## Key Concepts

### TOON Format Basics
- **Format**: Tab-separated values with schema declaration
- **Token Savings**: 30-60% reduction for tabular/uniform data structures
- **Best Use Cases**: Arrays of objects with consistent schemas (portfolio projects, skills, certifications, metrics)
- **Package**: `@toon-format/toon` (npm package with encode/decode functions)

### When TOON Provides Value
✅ **High Impact** (40%+ token savings):
- Portfolio projects arrays
- Skills/certifications lists
- Analytics/metrics tables
- LLM prompt contexts with structured data
- API responses with uniform schemas

❌ **Low Impact** (avoid):
- Deeply nested objects (>3 levels)
- Non-uniform data structures
- Simple key-value pairs
- Real-time streaming data

### Target Projects Referenced
1. **my-portfolio** - Main portfolio site (Next.js/React/TypeScript)
2. **pj-ou-clt** - Tax calculator with tabular results
3. **kodalabs-landing** - Agency landing page with services/team data
4. **kodalabs-cms** - Content management system with blog metadata

## Working with This Repository

### Understanding Token Calculations
- Token estimation: 1 token ≈ 4 characters (approximation)
- All examples show estimated savings using this ratio
- Real savings depend on specific LLM tokenizer (GPT-4, Claude, etc.)

### Code Examples Are Production-Ready
The TypeScript code in TOON_IMPLEMENTATION_GUIDE.md is designed to be copied directly:
- Fully typed with TypeScript interfaces
- Includes error handling
- Has validation and statistics methods
- Works with Next.js App Router (route handlers)
- Compatible with Anthropic's Claude SDK

### Documentation Cross-References
When a user asks about:
- "How do I get started?" → **spec-kit-toon-toolkit/docs/GETTING_STARTED.md**
- "How do I implement TOON?" → **spec-kit-toon-toolkit/docs/TOON_IMPLEMENTATION.md**
- "What are the cost savings?" → **TOON_REAL_DATA_EXAMPLES.md** or **TOON_ALL_PROJECTS_SUMMARY.md**
- "When should I use TOON?" → **spec-kit-toon-toolkit/docs/TOON_USE_CASES.md**
- "What is TOON format?" → **spec-kit-toon-toolkit/docs/TOON_OVERVIEW.md**
- "Spec-Kit integration?" → **spec-kit-toon-toolkit/docs/SPECKIT_TOON_INTEGRATION.md**
- "Framework-specific?" → Check **spec-kit-toon-toolkit/src/adapters/** for Next.js, Django, Payload

### Important Technical Details

**TOON Format Syntax** (from examples):
```toon
array_name[count]{field1,field2,field3}:
  value1,value2,value3
  value1,value2,value3
```

**Tab delimiter** (`\t`) provides maximum token efficiency compared to comma or pipe delimiters.

**Bidirectional Conversion**: All data can be converted JSON → TOON → JSON without loss (lossless format).

## Anthropic Claude API Integration

This repository specifically targets Claude API usage optimization:
- Uses `@anthropic-ai/sdk` for TypeScript integration
- Model references: `claude-sonnet-4-5-20250929` (Claude Sonnet 4.5)
- Pricing context: $3/1M input tokens, $15/1M output tokens
- Cost calculations based on these rates throughout documentation

## Expected ROI (from documentation)

At 1,000 API calls/month:
- JSON: $7.50/month
- TOON: $4.50/month
- Savings: $3/month ($36/year)

At 10,000 API calls/month:
- Savings: $30/month ($360/year)

At 100,000 API calls/month:
- Savings: $300/month ($3,600/year)

## Working with the Toolkit Code

### Building the Toolkit

The `spec-kit-toon-toolkit/` directory contains the NPM package with build configuration:

```bash
cd spec-kit-toon-toolkit
npm install
npm run build
npm link  # For local testing
```

### Toolkit Structure

- **src/** - TypeScript source code
  - **core/** - TOON converters (TS + Python)
  - **adapters/** - Framework-specific generators (Next.js, Django, Payload)
  - **cli/** - Global CLI tool
- **prompts/** - AI prompt templates
- **templates/** - Project templates
- **docs/** - Complete documentation

### Testing the CLI

```bash
# After npm link in toolkit directory
cd /path/to/test-project
speckit-toon init --type nextjs
speckit-toon analyze data.json
speckit-toon convert specs/
```
