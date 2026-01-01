/**
 * HTTP method-specific intercepted request types
 */

import type { InterceptedRequest } from "./base";

/**
 * GET request - no body
 */
export interface InterceptedGetRequest
  extends Omit<InterceptedRequest, "body"> {
  method: "GET";
}

/**
 * POST request - with optional body
 */
export interface InterceptedPostRequest extends InterceptedRequest {
  method: "POST";
  body?: unknown;
}

/**
 * PUT request - with optional body
 */
export interface InterceptedPutRequest extends InterceptedRequest {
  method: "PUT";
  body?: unknown;
}

/**
 * PATCH request - with optional body
 */
export interface InterceptedPatchRequest extends InterceptedRequest {
  method: "PATCH";
  body?: unknown;
}

/**
 * DELETE request - optional body
 */
export interface InterceptedDeleteRequest extends InterceptedRequest {
  method: "DELETE";
  body?: unknown;
}

/**
 * HEAD request - no body
 */
export interface InterceptedHeadRequest
  extends Omit<InterceptedRequest, "body"> {
  method: "HEAD";
}

/**
 * OPTIONS request - no body
 */
export interface InterceptedOptionsRequest
  extends Omit<InterceptedRequest, "body"> {
  method: "OPTIONS";
}

/**
 * Union type for all request types
 */
export type AnyInterceptedRequest =
  | InterceptedGetRequest
  | InterceptedPostRequest
  | InterceptedPutRequest
  | InterceptedPatchRequest
  | InterceptedDeleteRequest
  | InterceptedHeadRequest
  | InterceptedOptionsRequest;
