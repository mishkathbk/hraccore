/**
 * Standardized API response helpers.
 * Mirror the ResponseModel<T> pattern from the .NET backend.
 *
 * Usage:
 *   successResponse(res, data)
 *   paginatedResponse(res, data, totalCount)
 *   errorResponse(res, 'Something went wrong', 500)
 *   validationErrorResponse(res, 'Field X is required')
 */

export const successResponse = (res, data, message = 'Success', statusCode = 200) => {
  return res.status(statusCode).json({
    status: true,
    message,
    result: data,
    responseDetails: {
      totalCount: Array.isArray(data) ? data.length : data ? 1 : 0,
    },
  });
};

export const paginatedResponse = (res, data, totalCount, message = 'Success') => {
  return res.status(200).json({
    status: true,
    message,
    result: data,
    responseDetails: {
      totalCount,
    },
  });
};

export const errorResponse = (res, message = 'Internal Server Error', statusCode = 500) => {
  return res.status(statusCode).json({
    status: false,
    message,
    result: null,
    responseDetails: { totalCount: 0 },
  });
};

export const validationErrorResponse = (res, message) => {
  return res.status(400).json({
    status: false,
    message,
    result: null,
    responseDetails: { totalCount: 0 },
  });
};
