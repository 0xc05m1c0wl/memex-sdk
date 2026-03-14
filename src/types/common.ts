/** Cursor-based pagination options (used by feed APIs) */
export interface PaginationOptions {
  cursor?: number;
  limit?: number;
}

/** Offset-based pagination options (used by notification, order history, leaderboard) */
export interface OffsetPaginationOptions {
  take?: number;
  skip?: number;
}

/** Cursor-paginated response */
export interface PaginatedResponse<T> {
  contents: T[];
  nextCursor: number | null;
  type?: string;
}

/** Offset-paginated response with hasNextPage */
export interface OffsetPaginatedResponse<T> {
  data: T[];
  hasNextPage: boolean;
}

/** Generic success response for write operations */
export interface SuccessResponse {
  isSuccess: boolean;
  state?: string;
  action?: string;
}
