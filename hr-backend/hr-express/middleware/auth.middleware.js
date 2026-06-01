import jwt from 'jsonwebtoken';
import { errorResponse } from '../utils/responseHelper.js';

/**
 * JWT Authentication Middleware.
 *
 * Mirrors the .NET ClaimTypes.NameIdentifier / ClaimTypes.PrimaryGroupSid pattern.
 * Expects:  Authorization: Bearer <token>
 *
 * On success, attaches to req:
 *   req.currentId  → the logged-in user's ID   (NameIdentifier)
 *   req.companyId  → the user's company ID      (PrimaryGroupSid)
 */
export const authMiddleware = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // "Bearer <token>"

  if (!token) {
    return errorResponse(res, 'Access token is required', 401);
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.currentId = decoded.userId;     // maps to ClaimTypes.NameIdentifier
    req.companyId = decoded.companyId;  // maps to ClaimTypes.PrimaryGroupSid
    next();
  } catch {
    return errorResponse(res, 'Invalid or expired token', 403);
  }
};
