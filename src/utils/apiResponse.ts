export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export class ApiResponse {
  static success<T>(
    message: string,
    data?: T,
    statusCode = 200,
    pagination?: PaginationMeta
  ) {
    return {
      success: true,
      message,
      data: data ?? null,
      ...(pagination && { pagination }),
    };
  }

  static error(message: string, statusCode = 500, errors?: unknown[]) {
    return {
      success: false,
      message,
      data: null,
      ...(errors && { errors }),
    };
  }

  static paginate<T>(
    data: T[],
    total: number,
    page: number,
    limit: number,
    message = 'Data fetched successfully'
  ) {
    const totalPages = Math.ceil(total / limit);
    return {
      success: true,
      message,
      data,
      pagination: {
        total,
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    };
  }
}
