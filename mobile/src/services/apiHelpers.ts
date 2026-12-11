const REQUEST_TIMEOUT_MS = 10000;

export async function fetchWithTimeout(
  url: string,
  options: RequestInit = {},
  timeoutMs = REQUEST_TIMEOUT_MS
): Promise<Response> {
  const controller = new AbortController();
  const externalSignal = options.signal;

  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener("abort", onExternalAbort);
    }
  }

  let didTimeout = false;
  const timer = setTimeout(() => {
    didTimeout = true;
    controller.abort();
  }, timeoutMs);

  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
    });
  } catch (err) {
    if (didTimeout) {
      throw new Error(
        "Request timed out. Check that the backend server is running and EXPO_PUBLIC_API_URL is reachable from your phone."
      );
    }
    throw err;
  } finally {
    clearTimeout(timer);
    externalSignal?.removeEventListener("abort", onExternalAbort);
  }
}

export async function parseApiError(
  response: Response,
  fallback: string
): Promise<string> {
  try {
    const payload = (await response.json()) as {
      error?: string;
      details?: Array<{ field?: string; message?: string }>;
    };
    if (payload.details && payload.details.length > 0) {
      return payload.details
        .map((d) => d.message)
        .filter(Boolean)
        .join("\n");
    }
    if (payload.error) {
      return payload.error;
    }
  } catch {
    // ignore non-JSON error bodies
  }
  return fallback;
}
