# GraphQL Service Patterns

This document describes best practices for organizing GraphQL services in a domain-driven structure.

## Directory Structure

Organize services by domain, with each domain containing its own queries, fragments, types, and utilities:

```
services/
└── [domain]/
    ├── index.ts           # Public API - exported functions
    ├── types.ts           # TypeScript interfaces for parameters/responses
    ├── utils.ts           # Domain-specific utilities (optional)
    ├── fragments/
    │   ├── index.ts       # Barrel export
    │   └── [name].ts      # Individual fragment files
    └── queries/
        ├── index.ts       # Barrel export
        └── [name].ts      # Individual query/mutation files
```

## File Responsibilities

### `index.ts` - Public API

The main entry point exports functions that consumers use. This file:
- Imports the GraphQL client (`execute`)
- Imports queries and types
- Defines default parameters
- Exports async functions that call `execute()`
- Re-exports types for consumers

```typescript
import { execute } from "@/graphql/execute";
import { ExampleQuery } from "./queries/example";
import type { FetchExampleParams } from "./types";

const DEFAULT_PARAMS: FetchExampleParams = {
  page: 1,
  perPage: 20,
};

export async function fetchExample(params: FetchExampleParams = {}) {
  const mergedParams = { ...DEFAULT_PARAMS, ...params };

  return execute(ExampleQuery, {
    page: mergedParams.page,
    perPage: mergedParams.perPage,
  });
}

// Re-export types for consumers
export type { FetchExampleParams } from "./types";
```

### `types.ts` - TypeScript Interfaces

Define interfaces for function parameters and any custom types:

```typescript
import type { SomeEnum } from "@/graphql/graphql";

export interface FetchExampleParams {
  page?: number;
  perPage?: number;
  filter?: SomeEnum;
}
```

**Best practices:**
- Import generated enum/type from `@/graphql/graphql` when needed
- Keep interfaces focused on the service's public API
- Use optional properties with sensible defaults

### `fragments/[name].ts` - GraphQL Fragments

Each fragment gets its own file for reusability:

```typescript
import { graphql } from "@/graphql";

export const ExampleCoreFragment = graphql(`
  fragment ExampleCore on ExampleType {
    id
    name
    createdAt
  }
`);
```

**Best practices:**
- Name fragments descriptively: `[Type][Scope]Fragment` (e.g., `UserCoreFragment`, `UserDetailsFragment`)
- Create layered fragments: `Core` for essential fields, `Details` for extended fields
- Compose fragments: `Details` can spread `Core`

### `fragments/index.ts` - Fragment Barrel Export

```typescript
export { ExampleCoreFragment } from "./example-core";
export { ExampleDetailsFragment } from "./example-details";
```

### `queries/[name].ts` - GraphQL Queries/Mutations

Each query or mutation gets its own file:

```typescript
import { graphql } from "@/graphql";

export const ExampleListQuery = graphql(`
  query ExampleList($page: Int, $perPage: Int) {
    examples(page: $page, perPage: $perPage) {
      pageInfo {
        total
        hasNextPage
      }
      items {
        ...ExampleCore
      }
    }
  }
`);
```

**Best practices:**
- Name queries descriptively: `[Domain][Action]Query` or `[Domain][Action]Mutation`
- Use fragments for reusable field selections
- Keep queries focused - one query per use case

### `queries/index.ts` - Query Barrel Export

```typescript
export { ExampleListQuery } from "./example-list";
export { ExampleByIdQuery } from "./example-by-id";
```

## Fragment Composition Pattern

Create layered fragments for flexibility:

```typescript
// fragments/example-core.ts
export const ExampleCoreFragment = graphql(`
  fragment ExampleCore on Example {
    id
    name
    status
  }
`);

// fragments/example-details.ts
export const ExampleDetailsFragment = graphql(`
  fragment ExampleDetails on Example {
    ...ExampleCore
    description
    metadata {
      createdAt
      updatedAt
    }
    relatedItems {
      id
      name
    }
  }
`);
```

Use `Core` fragments for list views and `Details` fragments for detail views.

## Import Conventions

Use path aliases for cleaner imports:

```typescript
// In tsconfig.json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}

// In service files
import { graphql } from "@/graphql";
import { execute } from "@/graphql/execute";
import type { SomeType } from "@/graphql/graphql";
```

## Error Handling

The `execute` function throws `GraphQLExecutionError` for GraphQL errors. Handle errors at the call site:

```typescript
import { fetchExample } from "@/services/example";
import { GraphQLExecutionError } from "@/graphql/execute";

try {
  const data = await fetchExample({ page: 1 });
  // Handle success
} catch (error) {
  if (error instanceof GraphQLExecutionError) {
    // Handle GraphQL errors
    console.error("GraphQL errors:", error.errors);
  } else {
    // Handle network/other errors
    throw error;
  }
}
```

## Testing Services

Structure tests alongside services:

```
services/
└── example/
    ├── __tests__/
    │   └── index.test.ts
    ├── index.ts
    └── ...
```

Mock the `execute` function for unit tests:

```typescript
import { fetchExample } from "../index";

jest.mock("@/graphql/execute", () => ({
  execute: jest.fn(),
}));

describe("fetchExample", () => {
  it("should fetch with default params", async () => {
    const mockExecute = require("@/graphql/execute").execute;
    mockExecute.mockResolvedValue({ examples: [] });

    await fetchExample();

    expect(mockExecute).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ page: 1, perPage: 20 })
    );
  });
});
```
