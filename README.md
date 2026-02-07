# GraphQL Setup Skill

A comprehensive GraphQL setup automation toolkit for TypeScript projects, providing full type-safety, IDE support, and best-practice service patterns.

## What Is This?

This repository contains a Claude Code skill that automates the complete GraphQL integration setup for TypeScript projects. It handles everything from dependency installation to code generation configuration, creating a fully type-safe GraphQL development environment with excellent IDE support.

## Key Benefits

- **Complete Type Safety**: Auto-generated TypeScript types from your GraphQL schema
- **Superior IDE Support**: Autocomplete, hover information, and error checking within GraphQL template literals
- **Domain-Driven Architecture**: Organized service patterns with fragments, queries, and proper separation of concerns
- **Zero Boilerplate**: Automated setup of all configuration files and tooling
- **Best Practices Built-In**: Pre-configured codegen settings, error handling, and project structure

## Features

### Automated GraphQL Integration

- Installs and configures the complete GraphQL Codegen toolchain
- Sets up TypeScript compiler plugins for IDE features
- Creates type-safe GraphQL client with error handling
- Generates schema files for offline IDE support

### Type-Safe Code Generation

- Auto-generates TypeScript types from your GraphQL schema
- Creates typed document nodes for queries and mutations
- Supports both remote (URL) and local (file) schema sources
- Configurable output directories for generated code

### IDE Excellence

- Real-time GraphQL syntax validation in template literals
- Autocomplete for fields, arguments, and types
- Jump to definition for types and fields
- Inline documentation from schema descriptions
- Type checking for query variables and responses

### Service Layer Patterns

- Domain-driven directory structure
- Reusable fragment composition
- Query organization with barrel exports
- Type-safe function interfaces
- Example service templates included

## Usage

This toolkit is designed to be used as a Claude Code skill:

```bash
/graphql-setup
```

Claude will guide you through the setup process, asking for:
- **Schema source**: Remote URL or local file path
- **Output directory**: Where to generate types (default: `src/graphql/`)
- **Services directory**: Where to create services (default: `src/services/`)
- **Package manager**: npm, pnpm, yarn, or bun

### What Gets Created

The setup process will:

1. **Install Dependencies**
   - `@graphql-codegen/cli` - Code generation orchestrator
   - `@graphql-codegen/client-preset` - Type-safe client configuration
   - `@graphql-codegen/schema-ast` - Schema file generation
   - `@0no-co/graphqlsp` - TypeScript language service plugin
   - `graphql` - GraphQL.js library

2. **Create Configuration Files**
   - `codegen.ts` - GraphQL Codegen configuration
   - `.graphqlrc.yml` - IDE configuration for GraphQL tooling
   - Updates to `tsconfig.json` - TypeScript plugin configuration
   - Updates to `package.json` - Codegen scripts

3. **Generate GraphQL Client**
   - `${OUTPUT_DIR}/execute.ts` - Type-safe GraphQL client with error handling
   - `${OUTPUT_DIR}/index.ts` - Barrel export for generated code
   - `${OUTPUT_DIR}/gql.ts` - Generated graphql() function (after first run)
   - `${OUTPUT_DIR}/graphql.ts` - Generated TypeScript types (after first run)
   - `${OUTPUT_DIR}/schema.graphql` - Local schema copy (after first run)

4. **Create Example Service** (optional)
   ```
   ${SERVICES_DIR}/example/
   ├── index.ts           # Public API with exported functions
   ├── types.ts           # TypeScript interfaces for parameters
   ├── fragments/
   │   ├── index.ts       # Fragment barrel export
   │   └── example.ts     # Example fragment
   └── queries/
       ├── index.ts       # Query barrel export
       └── example.ts     # Example query
   ```

## Repository Structure

```
.
├── SKILL.md                          # Complete setup workflow documentation
├── references/
│   └── service-patterns.md           # Best practices guide
└── assets/
    ├── codegen.ts.template           # GraphQL Codegen configuration
    ├── execute.ts.template           # Type-safe GraphQL client
    ├── graphqlrc.yml.template        # IDE configuration
    └── example-service/              # Service structure templates
        ├── index.ts                  # Service public API
        ├── types.ts                  # TypeScript interfaces
        ├── fragments/                # GraphQL fragments
        │   ├── index.ts
        │   └── example.ts
        └── queries/                  # GraphQL queries
            ├── index.ts
            └── example.ts
```

## Example Usage

After setup, you can write type-safe GraphQL queries with full IDE support:

```typescript
import { graphql } from "@/graphql";
import { execute } from "@/graphql/execute";

// Define a query with the graphql() function
const UserQuery = graphql(`
  query GetUser($id: ID!) {
    user(id: $id) {
      id
      name
      email
    }
  }
`);

// Execute with full type safety
async function fetchUser(id: string) {
  const data = await execute(UserQuery, { id });
  // TypeScript knows the exact shape of data.user
  return data.user;
}
```

The IDE will provide autocomplete for:
- Available fields on `user`
- Query arguments and their types
- Variable types and requirements

## Technology Stack

This toolkit integrates the following technologies:

- **[GraphQL Code Generator](https://the-guild.dev/graphql/codegen)** - Generates TypeScript types from GraphQL schemas
- **[GraphQL Language Service Plugin](https://github.com/0no-co/graphql.web)** - Provides IDE features for GraphQL
- **[TypedDocumentNode](https://github.com/dotansimha/graphql-typed-document-node)** - Type-safe GraphQL document nodes
- **[GraphQL.js](https://graphql.org/graphql-js/)** - JavaScript reference implementation for GraphQL

## Documentation

- **[SKILL.md](./SKILL.md)** - Complete setup workflow and troubleshooting guide
- **[references/service-patterns.md](./references/service-patterns.md)** - Best practices for organizing GraphQL services

## Requirements

- TypeScript project with `tsconfig.json`
- Node.js package manager (npm, pnpm, yarn, or bun)
- VS Code (recommended for optimal IDE features)

## Workflow

### Development Commands

After setup, use these commands in your project:

```bash
# Generate types once
npm run gql:codegen

# Watch mode - regenerate on file changes
npm run gql:watch
```

### IDE Setup

For optimal IDE support in VS Code:

1. Ensure VS Code is using the workspace TypeScript version:
   - Open Command Palette (`Cmd+Shift+P` / `Ctrl+Shift+P`)
   - Select "TypeScript: Select TypeScript Version"
   - Choose "Use Workspace Version"

2. Restart TypeScript server after setup:
   - Open Command Palette
   - Select "TypeScript: Restart TS Server"

## Troubleshooting

### IDE Features Not Working

- Verify VS Code is using workspace TypeScript version
- Restart the TypeScript server
- Check that `schema.graphql` exists in your output directory
- Ensure the `@0no-co/graphqlsp` plugin is listed in `tsconfig.json`

### Codegen Fails to Fetch Schema

For remote schemas requiring authentication, add headers in `codegen.ts`:

```typescript
schema: [
  {
    "https://api.example.com/graphql": {
      headers: {
        Authorization: "Bearer YOUR_TOKEN",
      },
    },
  },
],
```

### Fragment Types Not Recognized

Ensure fragments are imported in files that use them. GraphQL Codegen needs to see all fragments to generate proper types.

See [SKILL.md](./SKILL.md#troubleshooting) for more troubleshooting guidance.

## License

MIT
