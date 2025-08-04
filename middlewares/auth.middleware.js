export const isAuthenticated = (req, res, next) => {
    if (!req.session.user) {
        const error = new Error('You must be logged in');
        error.statusCode = 401;
        return next(error);
    }
    next();
};

export const authorizeRoles = (...roles) => {
    return (req, res, next) => {
        console.log(roles)
        console.log(req.session.user.role);

        if (!roles.includes(req.session.user.role)) {
            const error = new Error('You are not authorized to access this resource');
            error.statusCode = 403;
            return next(error);
        }
        next();
    };
};

