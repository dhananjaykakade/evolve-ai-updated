import jwt from 'jsonwebtoken';
import ResponseHandlerV2 from '../utils/ResponseHandlerV2.js';

/**
 * Middleware to verify JWT token and authenticate admin users
 */
export const authenticateAdmin = async (req, res, next) => {
  try {
    // Get token from header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return ResponseHandlerV2.unauthorized(
        res,
        'No token provided. Please provide a valid authentication token.'
      );
    }

    const token = authHeader.split(' ')[1];

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Check if user is admin
    if (decoded.type !== 'admin') {
      return ResponseHandlerV2.forbidden(
        res,
        'Access denied. Admin privileges required.'
      );
    }

    // Attach admin info to request
    req.user = {
      id: decoded.id,
      email: decoded.email,
      type: decoded.type
    };
    req.admin = req.user; // Backward compatibility

    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return ResponseHandlerV2.unauthorized(res, 'Invalid token.');
    }

    if (error.name === 'TokenExpiredError') {
      return ResponseHandlerV2.unauthorized(res, 'Token expired. Please login again.');
    }

    return ResponseHandlerV2.internalError(
      res,
      'Authentication error',
      process.env.NODE_ENV === 'development' ? error : undefined
    );
  }
};

/**
 * Middleware to verify JWT token (for any authenticated user)
 */
export const authenticateUser = async (req, res, next) => {
  try {
    // Get token from header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return ResponseHandlerV2.unauthorized(
        res,
        'No token provided. Please provide a valid authentication token.'
      );
    }

    const token = authHeader.split(' ')[1];

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach user info to request
    req.user = {
      id: decoded.id,
      email: decoded.email,
      type: decoded.type
    };

    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return ResponseHandlerV2.unauthorized(res, 'Invalid token.');
    }

    if (error.name === 'TokenExpiredError') {
      return ResponseHandlerV2.unauthorized(res, 'Token expired. Please login again.');
    }

    return ResponseHandlerV2.internalError(
      res,
      'Authentication error',
      process.env.NODE_ENV === 'development' ? error : undefined
    );
  }
};

/**
 * Middleware to verify teacher token
 */
export const authenticateTeacher = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return ResponseHandlerV2.unauthorized(
        res,
        'No token provided. Please provide a valid authentication token.'
      );
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.type !== 'teacher') {
      return ResponseHandlerV2.forbidden(
        res,
        'Access denied. Teacher privileges required.'
      );
    }

    req.user = {
      id: decoded.id,
      email: decoded.email,
      type: decoded.type
    };
    req.teacher = req.user; // Backward compatibility

    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return ResponseHandlerV2.unauthorized(res, 'Invalid token.');
    }

    if (error.name === 'TokenExpiredError') {
      return ResponseHandlerV2.unauthorized(res, 'Token expired. Please login again.');
    }

    return ResponseHandlerV2.internalError(
      res,
      'Authentication error',
      process.env.NODE_ENV === 'development' ? error : undefined
    );
  }
};

/**
 * Middleware to verify student token
 */
export const authenticateStudent = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return ResponseHandlerV2.unauthorized(
        res,
        'No token provided. Please provide a valid authentication token.'
      );
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.type !== 'student') {
      return ResponseHandlerV2.forbidden(
        res,
        'Access denied. Student privileges required.'
      );
    }

    req.user = {
      id: decoded.id,
      email: decoded.email,
      type: decoded.type
    };
    req.student = req.user; // Backward compatibility

    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return ResponseHandlerV2.unauthorized(res, 'Invalid token.');
    }

    if (error.name === 'TokenExpiredError') {
      return ResponseHandlerV2.unauthorized(res, 'Token expired. Please login again.');
    }

    return ResponseHandlerV2.internalError(
      res,
      'Authentication error',
      process.env.NODE_ENV === 'development' ? error : undefined
    );
  }
};

/**
 * Middleware to check if user has specific role
 */
export const checkRole = (allowedRoles) => {
  return (req, res, next) => {
    const user = req.admin || req.teacher || req.student || req.user;

    if (!user) {
      return ResponseHandlerV2.unauthorized(res, 'Authentication required.');
    }

    if (!allowedRoles.includes(user.role || user.type)) {
      return ResponseHandlerV2.forbidden(
        res,
        `Access denied. Required role: ${allowedRoles.join(' or ')}`
      );
    }

    next();
  };
};
