/**
 * MockClient - Main API mocking client
 * Handles fetch interception, route matching, and network simulation
 */

import type {
  MockConfig,
  MockClientOptions,
  MockRouteResponse,
  NetworkSimulation,
} from "./types";
import {
  interpolate,
  parseQueryString,
  sleep,
  calculateBandwidthDelay,
  shouldSimulateError,
  parseUrl,
  matchRoute,
  type ParsedUrl,
} from "./utils";

export class MockClient {
  private config: MockConfig | null = null;
  private originalFetch: typeof fetch;
  private options: Required<MockClientOptions>;
  private originalXHR: typeof XMLHttpRequest;
  private isOnline: boolean = true;
  private errorRate: number = 0;
  private networkConditions: NetworkSimulation | undefined;

  constructor(options: MockClientOptions) {
    this.options = {
      mode: options.mode || "dev",
      passthrough: options.passthrough || [],
      logLevel: options.logLevel || "info",
      ...options,
    };

    this.originalFetch = fetch;
    this.originalXHR = XMLHttpRequest;

    this.init(options.configUrl);
  }

  private log(
    level: "debug" | "info" | "warn" | "error",
    message: string,
    data?: unknown
  ) {
    const levels = { debug: 0, info: 1, warn: 2, error: 3 };
    const logLevels = { debug: 0, info: 1, warn: 2, error: 3 };
    if (levels[level] >= logLevels[this.options.logLevel]) {
      const prefix = `[intercepto:${level.toUpperCase()}]`;
      if (data) {
        console.log(prefix, message, data);
      } else {
        console.log(prefix, message);
      }
    }
  }

  private async init(configUrl: string) {
    try {
      const response = await this.originalFetch(configUrl);
      this.config = await response.json();
      this.log("info", "Mock configuration loaded", {
        routes: this.config?.routes.length,
      });
      this.intercept();
    } catch (error) {
      this.log("error", "Failed to load mock configuration", error);
    }
  }

  private shouldPassthrough(url: string): boolean {
    return this.options.passthrough.some((pattern) => pattern.test(url));
  }

  private async resolveRoute(
    method: string,
    url: string,
    requestInit?: RequestInit
  ): Promise<MockRouteResponse | null> {
    if (!this.config) return null;

    const parsed = parseUrl(url);
    const query = parsed.query;
    const path = parsed.pathname;

    // Extract headers from request
    const headersObj: Record<string, string> = {};
    const headersList = new Headers(requestInit?.headers || {});
    headersList.forEach((value, key) => {
      headersObj[key] = value;
    });

    // Find matching route
    for (const route of this.config.routes) {
      if (route.method !== method.toUpperCase()) continue;

      const routeMatch = matchRoute(route.path, path);
      if (!routeMatch.matched) continue;

      // Check request success rate (before interpolation)
      const successConfig = route.success || this.config.success;
      if (successConfig?.successRate !== undefined) {
        if (Math.random() > successConfig.successRate) {
          // Request should fail
          const failureResponse = successConfig.failureResponse || {
            status: 500,
            body: { error: "Request failed (simulated)" },
          };
          this.log("debug", `Request failed due to success rate: ${method} ${route.path}`);
          return failureResponse;
        }
      }

      // Interpolate response with params, query, and headers
      const body = interpolate(
        route.response.body,
        routeMatch.params,
        query,
        headersObj
      );
      const response: MockRouteResponse = {
        ...route.response,
        body,
      };

      // Simulate network conditions
      const networkConfig = route.network || this.config.network;
      if (networkConfig) {
        await this.simulateNetwork(response, networkConfig);
      }

      this.log("debug", `Matched route: ${method} ${route.path}`, {
        params: routeMatch.params,
      });
      return response;
    }

    return null;
  }

  private async simulateNetwork(
    response: MockRouteResponse,
    config: NetworkSimulation
  ) {
    // Offline mode check first
    if (!this.isOnline) {
      throw new Error("Network error: offline");
    }

    // Random errors
    const errorRate = config.errorRate ?? this.errorRate;
    if (shouldSimulateError(errorRate)) {
      throw new Error("Network error: simulated failure");
    }

    // Latency simulation
    if (config.latency) {
      const delay =
        Math.random() * (config.latency.max - config.latency.min) +
        config.latency.min;
      await sleep(delay);
    }

    // Bandwidth throttling
    if (config.bandwidthKbps) {
      const bodySize = new Blob([JSON.stringify(response.body)]).size;
      const delay = calculateBandwidthDelay(bodySize, config.bandwidthKbps);
      await sleep(delay);
    }

    // Timeout simulation
    if (config.timeout && Math.random() < 0.1) {
      // 10% chance of timeout
      throw new Error("Network error: timeout");
    }
  }

  private intercept() {
    const self = this;

    // Intercept fetch
    globalThis.fetch = async (
      resource: RequestInfo | URL,
      init?: RequestInit
    ) => {
      const url =
        typeof resource === "string" ? resource : resource.toString();

      if (self.shouldPassthrough(url)) {
        self.log(
          "debug",
          "Request passthrough (matched passthrough pattern)",
          { url }
        );
        return self.originalFetch(resource, init);
      }

      const method = (init?.method || "GET").toUpperCase();
      const mockResponse = await self.resolveRoute(method, url, init);

      if (mockResponse) {
        const headers = new Headers(mockResponse.headers);
        const responseInit: ResponseInit = {
          status: mockResponse.status,
          statusText: mockResponse.status === 200 ? "OK" : "Error",
          headers,
        };

        return new Response(JSON.stringify(mockResponse.body), responseInit);
      }

      self.log(
        "warn",
        "No mock found for request, falling through to network",
        { method, url }
      );
      return self.originalFetch(resource, init);
    };
  }

  /**
   * Set global network speed condition
   */
  setSpeed(speed: "4g" | "3g" | "2g" | "slow-4g") {
    const speedMap = {
      "4g": { latency: { min: 10, max: 50 }, bandwidthKbps: 4000 },
      "3g": { latency: { min: 100, max: 300 }, bandwidthKbps: 750 },
      "2g": { latency: { min: 300, max: 800 }, bandwidthKbps: 250 },
      "slow-4g": { latency: { min: 50, max: 150 }, bandwidthKbps: 1600 },
    };
    this.networkConditions = speedMap[speed];
    this.log("info", `Network speed set to ${speed}`, this.networkConditions);
  }

  /**
   * Go offline (simulate offline mode)
   */
  goOffline() {
    this.isOnline = false;
    this.log("info", "Offline mode enabled");
  }

  /**
   * Go online
   */
  goOnline() {
    this.isOnline = true;
    this.log("info", "Offline mode disabled");
  }

  /**
   * Set global error rate (0-1)
   */
  setErrorRate(rate: number) {
    this.errorRate = Math.max(0, Math.min(1, rate));
    this.log(
      "info",
      `Error rate set to ${(this.errorRate * 100).toFixed(1)}%`
    );
  }
}

/**
 * Create and initialize a MockClient
 */
export function createMockClient(options: MockClientOptions): MockClient {
  return new MockClient(options);
}
