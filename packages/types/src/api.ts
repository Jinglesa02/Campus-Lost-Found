export interface ApiErrorDetail {
  code: string;
  message: string;
  fieldErrors?: Record<string, string[]>;
}

export interface ApiSuccessResponse<T> {
  ok: true;
  data: T;
  meta?: Record<string, unknown>;
}

export interface ApiErrorResponse {
  ok: false;
  error: ApiErrorDetail;
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

export interface PaginatedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface HealthCheckResponse {
  status: 'ok';
  service: string;
  version: string;
  phase: string;
  timestamp: string;
}
