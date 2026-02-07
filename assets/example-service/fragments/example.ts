import { graphql } from "@/graphql";

/**
 * Core fields for Example type - use in list views.
 */
export const ExampleCoreFragment = graphql(`
  fragment ExampleCore on Example {
    id
    name
    status
  }
`);
