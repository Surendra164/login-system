import jwt from 'jsonwebtoken';
import { authCookieName } from '../controllers/authController.js';

export function authenticate(request, response, next) {
  const token = request.cookies?.[authCookieName];
  if (!token) {
    return response.status(401).json({ message: 'Authentication required.' });
  }

  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    console.error('Authentication failed: JWT_SECRET is not configured.');
    return response.status(500).json({ message: 'Authentication is not configured.' });
  }

  try {
    const payload = jwt.verify(token, jwtSecret);
    if (typeof payload === 'string' || typeof payload.sub !== 'string') {
      return response.status(401).json({ message: 'Invalid or expired authentication token.' });
    }

    request.userId = payload.sub;
    return next();
  } catch {
    return response.status(401).json({ message: 'Invalid or expired authentication token.' });
  }
}
