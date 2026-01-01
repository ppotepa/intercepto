/**
 * URL parsing and route matching utilities
 */

export interface ParsedUrl {
  pathname: string;
  query: Record<string, string>;
  hash: string;
}

export interface RouteMatch {
  matched: boolean;
  params: Record<string, string>;
}

/**
 * Parse a URL string into components
 */
export function parseUrl(urlString: string): ParsedUrl {
  try {
    const url = new URL(urlString, "http://localhost");
    const query: Record<string, string> = {};

    url.searchParams.forEach((value, key) => {
      query[key] = value;
    });

    return {
      pathname: url.pathname,
      query,
      hash: url.hash,
    };
  } catch {
    // Fallback for invalid URLs
    const [pathname, rest] = urlString.split("?");
    const [queryString, hash] = (rest || "").split("#");
    const query: Record<string, string> = {};

    if (queryString) {
      const pairs = queryString.split("&");
      for (const pair of pairs) {
        const [key, value] = pair.split("=");
        if (key) {
          query[decodeURIComponent(key)] = value ? decodeURIComponent(value) : "";
        }
      }
    }

    return {
      pathname,
      query,
      hash: hash ? `#${hash}` : "",
    };
  }
}

/**
 * Match a request URL against a route pattern
 * Supports path parameters like /users/:id
 * @param pattern - Route pattern (e.g., "/users/:id")
 * @param pathname - Request pathname
 * @returns Match result with params
 */
export function matchRoute(pattern: string, pathname: string): RouteMatch {
  const params: Record<string, string> = {};

  // Normalize paths
  const patternParts = pattern.split("/").filter(Boolean);
  const pathnameParts = pathname.split("/").filter(Boolean);

  // Check if they have the same number of segments
  if (patternParts.length !== pathnameParts.length) {
    return { matched: false, params: {} };
  }

  // Match each segment
  for (let i = 0; i < patternParts.length; i++) {
    const patternPart = patternParts[i];
    const pathPart = pathnameParts[i];

    if (patternPart.startsWith(":")) {
      // Parameter segment
      const paramName = patternPart.substring(1);
      params[paramName] = decodeURIComponent(pathPart);
    } else if (patternPart !== pathPart) {
      // Literal segment mismatch
      return { matched: false, params: {} };
    }
  }

  return { matched: true, params };
}
