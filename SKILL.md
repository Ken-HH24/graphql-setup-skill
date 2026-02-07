---
name: graphql-setup
description: "Set up GraphQL with TypeScript code generation, type-safe client, and IDE support. Use when: (1) Setting up GraphQL in a new project, (2) Adding GraphQL codegen to existing project, (3) Configuring GraphQL IDE features (autocomplete, jump to definition), (4) Creating GraphQL service layer with best practices."
---

# GraphQL Setup Skill

This skill automates the complete GraphQL setup process for TypeScript projects, including code generation, type-safe client, service patterns, and IDE configuration.

## Setup Workflow

Follow these steps in order:

### Step 1: Gather Configuration

Ask the user for the following information using AskUserQuestion:

1. **Schema source** - Where to fetch the GraphQL schema from:
   - Remote URL (e.g., `https://api.example.com/graphql`)
   - Local file path (e.g., `./schema.graphql`)

2. **Output directory** - Where to generate GraphQL types (default: `src/graphql/`)

3. **Services directory** - Where to create service modules (default: `src/services/`)

4. **Package manager** - Which package manager to use: npm / pnpm / yarn / bun

### Step 2: Install Dependencies

Install the required packages based on the chosen package manager:

**Dev dependencies:**
```
@graphql-codegen/cli
@graphql-codegen/client-preset
@graphql-codegen/schema-ast
@graphql-typed-document-node/core
@0no-co/graphqlsp
graphql
```

Example commands:
- **pnpm**: `pnpm add -D @graphql-codegen/cli @graphql-codegen/client-preset @graphql-codegen/schema-ast @graphql-typed-document-node/core @0no-co/graphqlsp graphql`
- **npm**: `npm install -D @graphql-codegen/cli @graphql-codegen/client-preset @graphql-codegen/schema-ast @graphql-typed-document-node/core @0no-co/graphqlsp graphql`
- **yarn**: `yarn add -D @graphql-codegen/cli @graphql-codegen/client-preset @graphql-codegen/schema-ast @graphql-typed-document-node/core @0no-co/graphqlsp graphql`
- **bun**: `bun add -D @graphql-codegen/cli @graphql-codegen/client-preset @graphql-codegen/schema-ast @graphql-typed-document-node/core @0no-co/graphqlsp graphql`

### Step 3: Create Configuration Files

#### 3.1 Create `codegen.ts`

Create the codegen configuration file in the project root. Use the template from `assets/codegen.ts.template`, replacing:
- `${SCHEMA_SOURCE}` with the user's schema source
- `${OUTPUT_DIR}` with the user's output directory (ensure it ends with `/`)

```typescript
import type { CodegenConfig } from "@graphql-codegen/cli";

const config: CodegenConfig = {
  schema: "${SCHEMA_SOURCE}",
  documents: ["src/**/*.{ts,tsx}"],
  ignoreNoDocuments: true,
  generates: {
    "${OUTPUT_DIR}": {
      preset: "client",
      presetConfig: {
        fragmentMasking: false,
      },
      config: {
        documentMode: "string",
        useTypeImports: true,
      },
    },
    "${OUTPUT_DIR}schema.graphql": {
      plugins: ["schema-ast"],
      config: {
        includeDirectives: true,
      },
    },
  },
};

export default config;
```

#### 3.2 Create GraphQL Client (`execute.ts`)

Create the type-safe GraphQL client in the output directory. Use the template from `assets/execute.ts.template`, replacing `${DEFAULT_ENDPOINT}` with the schema source URL (or a placeholder if using a local schema).

#### 3.3 Create Barrel Export (`index.ts`)

Create `${OUTPUT_DIR}/index.ts`:

```typescript
export * from "./gql";
```

#### 3.4 Create `.graphqlrc.yml`

Create IDE configuration in the project root:

```yaml
schema: "${OUTPUT_DIR}schema.graphql"
documents: "src/**/*.{graphql,js,ts,jsx,tsx}"
```

### Step 4: Update Existing Configuration

#### 4.1 Update `tsconfig.json`

Add the GraphQL language server plugin to enable IDE features:

```json
{
  "compilerOptions": {
    "plugins": [
      {
        "name": "@0no-co/graphqlsp",
        "schema": "./${OUTPUT_DIR}schema.graphql"
      }
    ]
  }
}
```

**Important**: Merge this with existing `plugins` array if one exists.

#### 4.2 Update `package.json` Scripts

Add the following scripts:

```json
{
  "scripts": {
    "gql:codegen": "graphql-codegen --config codegen.ts",
    "gql:watch": "graphql-codegen --config codegen.ts --watch"
  }
}
```

### Step 5: Run Initial Code Generation

Execute the codegen command to generate initial types:

```bash
# Using the appropriate package manager
pnpm gql:codegen
# or: npm run gql:codegen
# or: yarn gql:codegen
# or: bun run gql:codegen
```

This will generate:
- `gql.ts` - The `graphql()` function for writing type-safe queries
- `graphql.ts` - Generated TypeScript types from the schema
- `schema.graphql` - Local copy of the schema for IDE features

### Step 6: Create Example Service (Optional)

If the user wants an example service structure, create it using the templates in `assets/example-service/`:

```
${SERVICES_DIR}/example/
├── index.ts           # Public API with exported functions
├── types.ts           # TypeScript interfaces for parameters
├── fragments/
│   ├── index.ts       # Barrel export for fragments
│   └── example.ts     # Example fragment
└── queries/
    ├── index.ts       # Barrel export for queries
    └── example.ts     # Example query
```

## Post-Setup Verification

After setup, verify everything works:

1. **Check codegen output**: Ensure `gql.ts`, `graphql.ts`, and `schema.graphql` exist in the output directory
2. **Test IDE features**: Open a `.ts` file, import `graphql` from the output directory, and verify:
   - Autocomplete works inside `graphql()` template literals
   - Hover shows type information
   - Errors appear for invalid queries
3. **Run the watch command**: `pnpm gql:watch` should start without errors

## Troubleshooting

### IDE features not working

1. Ensure VS Code is using the workspace TypeScript version:
   - Open Command Palette (Cmd+Shift+P)
   - Select "TypeScript: Select TypeScript Version"
   - Choose "Use Workspace Version"

2. Restart the TypeScript server:
   - Open Command Palette
   - Select "TypeScript: Restart TS Server"

### Codegen fails to fetch schema

- For remote schemas requiring authentication, add headers to `codegen.ts`:
  ```typescript
  schema: [
    {
      "${SCHEMA_SOURCE}": {
        headers: {
          Authorization: "Bearer ${TOKEN}",
        },
      },
    },
  ],
  ```

### Fragment types not recognized

Ensure fragments are imported in files that use them, even if not directly referenced. The codegen needs to see all fragments to generate proper types.

## Reference Documentation

See `references/service-patterns.md` for best practices on organizing GraphQL services.
