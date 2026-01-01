/**
 * Base intercepted request structure
 */

export interface InterceptedRequest {
  id: string;
  timestamp: number;
  method: string;
  url: string;
  pathname: string;
  query: Record<string, string>;
  headers: Record<string, string>;
  body?: unknown;
}

/**
 * Request matcher predicate
 */
export type InterceptedRequestMatcher = (request: InterceptedRequest) => boolean;
