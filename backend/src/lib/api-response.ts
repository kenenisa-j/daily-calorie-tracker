import { NextResponse } from "next/server";
import { ZodError } from "zod";

export interface ValidationIssue {
  field: string;
  message: string;
}

export function jsonSuccess<T>(data: T, status = 200) {
  return NextResponse.json(data, { status });
}

export function jsonError(
  message: string,
  status = 400,
  details?: ValidationIssue[]
) {
  return NextResponse.json(
    details ? { error: message, details } : { error: message },
    { status }
  );
}

export function handleZodError(error: ZodError) {
  const details: ValidationIssue[] = error.issues.map((issue) => ({
    field: issue.path.length > 0 ? issue.path.join(".") : "body",
    message: issue.message,
  }));

  return jsonError("Validation failed", 400, details);
}

export class InvalidJsonError extends Error {
  constructor() {
    super("Request body must be valid JSON");
    this.name = "InvalidJsonError";
  }
}

export async function parseJsonBody(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new InvalidJsonError();
  }
}

export function handleApiError(error: unknown) {
  if (error instanceof InvalidJsonError) {
    return jsonError(error.message, 400);
  }

  if (error instanceof ZodError) {
    return handleZodError(error);
  }

  console.error("Unhandled API error:", error);
  return jsonError("Internal server error", 500);
}
