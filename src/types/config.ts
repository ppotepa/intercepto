/**
 * Configuration and type definitions
 */

export interface MockRouteResponse {
  status: number;
  body: unknown;
  headers?: Record<string, string>;
}

export interface NetworkSimulation {
  latency?: {
    min: number;
    max: number;
  };
  bandwidthKbps?: number;
  errorRate?: number;
  timeout?: number;
}

export interface RequestSuccessRate {
  /** Success rate between 0 and 1 (0.9 = 90% success, 10% failure) */
  successRate?: number;
  /** Optional failure response when request fails */
  failureResponse?: MockRouteResponse;
}

export interface MockRoute {
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE" | "HEAD" | "OPTIONS";
  path: string;
  description?: string;
  response: MockRouteResponse;
  network?: NetworkSimulation;
  success?: RequestSuccessRate;
}

export interface MockConfig {
  routes: MockRoute[];
  network?: NetworkSimulation;
  success?: RequestSuccessRate;
}

export interface MockClientOptions {
  configUrl: string;
  mode?: "dev" | "test" | "prod";
  passthrough?: RegExp[];
  logLevel?: "debug" | "info" | "warn" | "error";
}

export type LogLevel = "debug" | "info" | "warn" | "error";

export interface RouteMatch {
  match: boolean;
  params: Record<string, string>;
}

export interface ParsedUrl {
  path: string;
  query: Record<string, string>;
}
