/**
 * Interpolation utilities for template variable replacement
 * Supports: $params.*, $query.*, $headers.*, $random.uuid, $random.int(min,max)
 */

/**
 * Interpolate template variables in a value
 * Supports:
 * - $params.{name} - Route parameters
 * - $query.{name} - Query string parameters
 * - $headers.{name} - Request headers
 * - $random.uuid - Generate random UUID
 * - $random.int(min,max) - Generate random integer
 * 
 * Recursively processes objects and arrays
 */
export function interpolate(
  value: unknown,
  params: Record<string, string> = {},
  query: Record<string, string> = {},
  headers: Record<string, string> = {}
): unknown {
  if (typeof value === "string") {
    let result = value;

    // Replace $params.{name}
    result = result.replace(/\$params\.(\w+)/g, (_, key) => {
      return params[key] || `$params.${key}`;
    });

    // Replace $query.{name}
    result = result.replace(/\$query\.(\w+)/g, (_, key) => {
      return query[key] || `$query.${key}`;
    });

    // Replace $headers.{name}
    result = result.replace(/\$headers\.(\w+)/gi, (_, key) => {
      return headers[key.toLowerCase()] || `$headers.${key}`;
    });

    // Replace $random.uuid
    result = result.replace(/\$random\.uuid/g, () => {
      return crypto.randomUUID();
    });

    // Replace $random.int(min,max)
    result = result.replace(/\$random\.int\((\d+),(\d+)\)/g, (_, min, max) => {
      const minNum = parseInt(min, 10);
      const maxNum = parseInt(max, 10);
      return String(Math.floor(Math.random() * (maxNum - minNum + 1)) + minNum);
    });

    return result;
  }

  if (typeof value === "object" && value !== null) {
    if (Array.isArray(value)) {
      return value.map((item) => interpolate(item, params, query, headers));
    }
    const result: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value)) {
      result[key] = interpolate(val, params, query, headers);
    }
    return result;
  }

  return value;
}

/**
 * Extract query parameters from a URL string
 */
export function parseQueryString(
  queryString: string
): Record<string, string> {
  const params: Record<string, string> = {};
  if (!queryString) return params;

  const pairs = queryString.split("&");
  for (const pair of pairs) {
    const [key, value] = pair.split("=");
    if (key) {
      params[decodeURIComponent(key)] = value ? decodeURIComponent(value) : "";
    }
  }

  return params;
}
