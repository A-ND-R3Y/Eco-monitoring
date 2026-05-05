export interface ApiError {
  message: string;
  code: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: ApiError;
}

export interface PaginationQuery {
  page?: number;
  limit?: number;
}

export interface MeasurementQuery {
  stationId?: string;
  from?: string;
  to?: string;
}