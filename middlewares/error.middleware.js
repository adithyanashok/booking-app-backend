const errorMiddleware = (err, req, res, next) => {
    console.error(`Error: ${err.message}`);

    let statusCode = err.statusCode || 500;
    let message = err.message || "Server Error";

    // Handle specific Mongoose errors
    if (err.name === "CastError") {
        message = `Resource not found. Invalid: ${err.path}`;
        statusCode = 404;
    }

    if (err.code === 11000) {

        message = `Duplicate field value entered: ${JSON.stringify(err.keyValue)}`;
        statusCode = 400;
    }

    if (err.name === "ValidationError") {
        message = Object.values(err.errors).map(val => val.message).join(", ");
        statusCode = 400;
    }

    res.status(statusCode).json({
        success: false,
        error: message,
    });
};

export default errorMiddleware;
