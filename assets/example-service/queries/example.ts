import { graphql } from "@/graphql";

/**
 * Query to fetch a paginated list of examples.
 */
export const ExampleListQuery = graphql(`
  query ExampleList($page: Int, $perPage: Int) {
    examples(page: $page, perPage: $perPage) {
      pageInfo {
        total
        currentPage
        lastPage
        hasNextPage
      }
      items {
        ...ExampleCore
      }
    }
  }
`);
