export function formatErrorMessage(message: string, error: unknown): string {
  if (error instanceof Error && error.message) {
    return `${message}: ${error.message}`;
  }

  return message;
}
