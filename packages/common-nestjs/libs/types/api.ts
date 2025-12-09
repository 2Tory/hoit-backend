export interface Response {
  fakeCode?: number;
  statusCode: number;
  message: string;
  description?: string;
}

export interface SuccessResponse extends Response {
  data: any;
  statusCode: 201 | 200;
}

export interface PaginationResponse extends Response {
  data: any;
  count: number;
  statusCode: 201 | 200;
}

export interface ErrorResponse extends Response {
  error: 'BAD REQUEST' | 'NOT FOUND' | 'CONFLICT' | 'FORBIDDEN';
}

export type MessageRespons = Response;

export interface IErrorResponse {
  statusCode?: number;
  message?: string;
  errorCode?: number;
  response?: {
    statusCode: number;
    message: string | string[];
    error?: string;
  };
}
