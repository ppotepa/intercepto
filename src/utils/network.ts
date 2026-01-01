/**
 * Network simulation utilities
 * Handles latency simulation, bandwidth throttling, and error rate simulation
 */

/**
 * Sleep for a given number of milliseconds
 */
export async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Calculate bandwidth delay based on response size and network speed
 * @param size - Response size in bytes
 * @param speed - Network speed in Mbps (default: 1 Mbps)
 * @returns Delay in milliseconds
 */
export function calculateBandwidthDelay(
  size: number,
  speed: number = 1
): number {
  // Convert size from bytes to bits, speed from Mbps to bits per millisecond
  const bitsPerMs = (speed * 1000000) / 1000;
  return Math.max(0, (size * 8) / bitsPerMs);
}

/**
 * Apply network simulation (latency and bandwidth)
 * @param response - The response object (or response-like object for XHR)
 * @param latency - Latency configuration with min/max
 * @param speed - Network speed in Mbps
 * @returns Promise that resolves after appropriate delay
 */
export async function simulateNetwork(
  response: Response | { size: number },
  latency?: { min: number; max: number },
  speed?: number
): Promise<void> {
  let totalDelay = 0;

  // Calculate latency delay
  if (latency) {
    const delay = Math.random() * (latency.max - latency.min) + latency.min;
    totalDelay += delay;
  }

  // Calculate bandwidth delay
  let responseSize = 0;
  if (response instanceof Response) {
    const cloned = response.clone();
    const buffer = await cloned.arrayBuffer();
    responseSize = buffer.byteLength;
  } else if ("size" in response) {
    responseSize = response.size;
  }

  if (speed && responseSize > 0) {
    totalDelay += calculateBandwidthDelay(responseSize, speed);
  }

  if (totalDelay > 0) {
    await sleep(totalDelay);
  }
}

/**
 * Determine if a request should fail based on error rate
 * @param errorRate - Error rate between 0 and 1 (0.1 = 10%)
 * @returns true if request should fail
 */
export function shouldSimulateError(errorRate: number): boolean {
  return Math.random() < errorRate;
}
