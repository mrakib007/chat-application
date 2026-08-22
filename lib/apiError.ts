type RecordValue = Record<string, unknown>;

function isRecord(value: unknown): value is RecordValue {
  return typeof value === "object" && value !== null;
}

export function getApiErrorMessage(
  error: unknown,
  fallback = "Something went wrong. Please try again.",
) {
  if (!isRecord(error)) {
    return fallback;
  }

  if (typeof error.error === "string" && error.error) {
    return error.error;
  }

  if (!isRecord(error.data)) {
    return fallback;
  }

  if (typeof error.data.message === "string" && error.data.message) {
    return error.data.message;
  }

  if (isRecord(error.data.error) && typeof error.data.error.message === "string") {
    return error.data.error.message;
  }

  return fallback;
}
