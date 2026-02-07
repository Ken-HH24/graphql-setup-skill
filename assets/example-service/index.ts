import { execute } from "@/graphql/execute";
import { ExampleListQuery } from "./queries/example";
import type { FetchExampleListParams } from "./types";

const DEFAULT_PARAMS: FetchExampleListParams = {
  page: 1,
  perPage: 20,
};

/**
 * Fetch a paginated list of examples.
 */
export async function fetchExampleList(params: FetchExampleListParams = {}) {
  const mergedParams = { ...DEFAULT_PARAMS, ...params };

  return execute(ExampleListQuery, {
    page: mergedParams.page,
    perPage: mergedParams.perPage,
  });
}

// Re-export types for consumers
export type { FetchExampleListParams } from "./types";
