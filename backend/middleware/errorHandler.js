const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  // Default error
  let error = {
    message: err.message || 'Internal Server Error',
    status: err.status || 500
  };

  // Handle specific error types
  if (err.name === 'ValidationError') {
    error.status = 400;
    error.message = 'Validation Error';
  } else if (err.name === 'UnauthorizedError') {
    error.status = 401;
    error.message = 'Unauthorized';
  } else if (err.code === 'ENOTFOUND') {
    error.status = 404;
    error.message = 'Service not found';
  } else if (err.code === 'ECONNREFUSED') {
    error.status = 503;
    error.message = 'Service unavailable';
  }

  // Send error response
  res.status(error.status).json({
    success: false,
    error: {
      message: error.message,
      status: error.status,
      timestamp: new Date().toISOString()
    }
  });
};

module.exports = errorHandler;
