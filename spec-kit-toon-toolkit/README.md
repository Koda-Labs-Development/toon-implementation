# Spec-Kit + TOON Toolkit

**Token-Optimized AI-Driven Development Workflow**

A comprehensive toolkit that integrates [GitHub Spec-Kit](https://github.com/github/spec-kit) with [TOON format](https://github.com/toon-format/toon) to achieve **35-50% token reduction** in AI-assisted development workflows.

[![npm version](https://badge.fury.io/js/%40kodalabs%2Fspec-kit-toon.svg)](https://www.npmjs.com/package/@kodalabs/spec-kit-toon)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

---

## 📋 What is This?

This toolkit combines two powerful technologies:

**Spec-Kit** - AI-powered specification-driven development
- Transforms natural language into executable specifications
- Generates implementation plans and task breakdowns
- Creates data models and API contracts

**TOON Format** - Token-optimized data representation
- Reduces token usage by 30-60% for structured data
- Lossless bidirectional JSON ↔ TOON conversion
- Designed specifically for LLM interactions

**Together**, they enable:
- 📉 **35-50% token savings** on Spec-Kit workflows
- 💰 **Reduced API costs** for Claude/GPT interactions
- 🚀 **Faster development** with optimized AI prompts
- 🎯 **Better AI context** - fit more data in token limits

---

## 🎯 Quick Start

### Installation

```bash
# Global installation (recommended)
npm install -g @kodalabs/spec-kit-toon

# Or use with npx
npx @kodalabs/spec-kit-toon init
```

### Initialize Your Project

```bash
cd your-project
speckit-toon init --type nextjs

# Follow the prompts to configure your project
```

### Convert Existing Specs

```bash
# Convert Spec-Kit markdown to TOON format
speckit-toon convert specs/ --stats

# Output:
# ✅ Converted 5 files
# 📊 Total tokens saved: 2,847 (38% reduction)
```

---

## 🏗️ Supported Project Types

### ✅ Next.js (App Router & Pages Router)
- API route generation with TOON support
- TypeScript type generation
- Built-in authentication hooks
- Automatic TOON response formatting

### ✅ Django
- Model generation from data specs
- DRF serializer generation
- Viewset with TOON endpoints
- Migration helpers

### ✅ Payload CMS
- Collection generation from specs
- Admin panel configurations
- TOON API endpoints
- Content type adapters

### ✅ Generic
- Universal TOON converter utilities
- Spec-Kit post-processing wrapper
- AI prompt templates

---

## 📊 Token Savings Examples

### Task Breakdown (50 tasks)
```
JSON:  2,500 tokens
TOON:  1,500 tokens
Saved: 1,000 tokens (40%) 🎉
```

### Data Models (5 entities)
```
JSON:  650 tokens
TOON:  390 tokens
Saved: 260 tokens (40%) 🎉
```

### API Contracts (10 endpoints)
```
JSON:  1,200 tokens
TOON:  720 tokens
Saved: 480 tokens (40%) 🎉
```

**Monthly Cost Savings** (Claude Sonnet 4.5):
- 1,000 API calls: **$3/month**
- 10,000 API calls: **$30/month**
- 100,000 API calls: **$300/month**

---

## 🚀 Usage

### 1. Convert Specs to TOON

```bash
# Convert all Spec-Kit markdown files
speckit-toon convert specs/

# Convert specific file
speckit-toon convert specs/001-auth/tasks.md --stats

# Output both markdown and TOON (default)
# - specs/001-auth/tasks.md (human-readable)
# - specs/001-auth/tasks.toon (AI-optimized)
```

### 2. Generate Code

```bash
# Generate Next.js API routes from contracts
speckit-toon generate api --input specs/001-auth/contracts.json

# Generate Django models from data models
speckit-toon generate models --input specs/001-auth/data-model.toon

# Generate Payload collections
speckit-toon generate collections --input specs/001-auth/data-model.toon
```

### 3. Analyze Data

```bash
# Check if TOON would benefit your data
speckit-toon analyze data.json

# Compare delimiters
speckit-toon analyze data.json --compare
```

### 4. Project Statistics

```bash
# Show project stats
speckit-toon stats

# Output:
# 📊 Project Statistics
# Project: my-portfolio
# Type: nextjs
# TOON files: 15
# Total token savings: 5,234 tokens
```

---

## 📚 CLI Commands

| Command | Description |
|---------|-------------|
| `init` | Initialize Spec-Kit + TOON in project |
| `convert <path>` | Convert markdown to TOON format |
| `generate <type>` | Generate code from specs |
| `analyze <file>` | Analyze data for TOON savings |
| `stats` | Show project statistics |

### Command Options

```bash
speckit-toon init --help
speckit-toon convert --help
speckit-toon generate --help
```

---

## 🔧 Configuration

Configuration is stored in `.speckit-toon/config.json`:

```json
{
  "type": "nextjs",
  "name": "my-project",
  "version": "1.0.0",
  "specKitEnabled": true,
  "toonOptions": {
    "delimiter": "\t",
    "autoConvert": true,
    "preserveMarkdown": true
  },
  "paths": {
    "specs": "specs",
    "output": "dist",
    "templates": ".speckit-toon/templates"
  }
}
```

### TOON Options

- `delimiter`: `\t` (tab - recommended), `,` (comma), or `|` (pipe)
- `autoConvert`: Automatically convert new Spec-Kit files
- `preserveMarkdown`: Keep original markdown alongside TOON

---

## 🎨 Adapters

### Next.js Adapter

Generates API routes with built-in TOON support:

```typescript
// Generated: app/api/users/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { ToonConverter } from '@/lib/utils/toon-converter';

export async function GET(request: NextRequest) {
  const format = request.nextUrl.searchParams.get('format');
  const users = await fetchUsers();

  // Support TOON format response
  if (format === 'toon') {
    const toonData = ToonConverter.toToon({ users }, { delimiter: '\t' });
    return NextResponse.json({ format: 'toon', data: toonData });
  }

  return NextResponse.json({ users });
}
```

### Django Adapter

Generates models with TOON endpoints:

```python
# Generated: models/user.py
from django.db import models

class User(models.Model):
    """User model generated from Spec-Kit"""
    username = models.CharField(max_length=255, unique=True)
    email = models.CharField(max_length=255, unique=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'user'
        ordering = ['-id']
```

### Payload CMS Adapter

Generates collections with TOON endpoints:

```typescript
// Generated: collections/users.ts
import { CollectionConfig } from 'payload/types';

const Users: CollectionConfig = {
  slug: 'users',
  fields: [
    { name: 'username', type: 'text', required: true, unique: true },
    { name: 'email', type: 'text', required: true, unique: true },
  ],
  endpoints: [
    {
      path: '/toon',
      method: 'get',
      handler: async (req, res) => {
        const { ToonConverter } = await import('@/lib/utils/toon-converter');
        const result = await req.payload.find({ collection: 'users' });
        const toonData = ToonConverter.toToon({ users: result.docs });
        res.json({ format: 'toon', data: toonData });
      },
    },
  ],
};

export default Users;
```

---

## 🧪 Examples

See the `examples/` directory for complete working examples:

- `examples/nextjs/` - Next.js project with TOON-enabled APIs
- `examples/django/` - Django project with TOON viewsets
- `examples/payload/` - Payload CMS with TOON collections

---

## 📖 Documentation

- **[Spec-Kit Setup Guide](docs/SPECKIT_SETUP.md)** - How to set up GitHub Spec-Kit
- **[TOON Format Guide](docs/TOON_GUIDE.md)** - Understanding TOON format
- **[API Reference](docs/API.md)** - Complete API documentation
- **[Adapter Development](docs/ADAPTERS.md)** - Creating custom adapters
- **[Best Practices](docs/BEST_PRACTICES.md)** - Tips and recommendations

---

## 💰 ROI Calculator

Use this to estimate your savings:

```
Monthly API Calls: 10,000
Average Prompt Size: 2,000 tokens
Token Savings with TOON: 40%

Without TOON: $7.50/month
With TOON:    $4.50/month
Savings:      $3.00/month ($36/year)
```

At scale (100K calls/month): **$300/month savings** ($3,600/year)

---

## 🤝 Contributing

Contributions are welcome! Please read our [Contributing Guide](CONTRIBUTING.md).

### Development Setup

```bash
git clone https://github.com/kodalabs/spec-kit-toon-toolkit
cd spec-kit-toon-toolkit
npm install
npm run build
npm link  # Test locally
```

---

## 📝 License

MIT © KodaLabs

---

## 🙏 Acknowledgments

- **GitHub Spec-Kit** - Spec-driven development framework
- **TOON Format** - Token-optimized notation
- **Anthropic Claude** - AI assistant powering development workflows

---

## 📞 Support

- **Issues**: https://github.com/kodalabs/spec-kit-toon-toolkit/issues
- **Discussions**: https://github.com/kodalabs/spec-kit-toon-toolkit/discussions
- **Email**: support@kodalabs.com

---

## 🎯 Roadmap

- [x] Core TOON converter (TypeScript + Python)
- [x] Spec-Kit post-processing wrapper
- [x] Next.js adapter
- [x] Django adapter
- [x] Payload CMS adapter
- [x] Global CLI tool
- [ ] VS Code extension
- [ ] GitHub Actions integration
- [ ] Docker support
- [ ] Web UI for conversions
- [ ] Real-time token savings dashboard

---

**Made with ❤️ by KodaLabs**
