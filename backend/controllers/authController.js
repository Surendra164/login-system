import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';


export const authCookieName = 'token';

export const authCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  path: '/',
};


const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function registerUser(request, response) {
  const { name, email, password } = request.body ?? {};

  if (
    typeof name !== 'string' ||
    typeof email !== 'string' ||
    typeof password !== 'string' ||
    !name.trim() ||
    !email.trim() ||
    !password.trim()
  ) {
    return response.status(400).json({ message: 'Name, email, and password are required.' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (!emailPattern.test(normalizedEmail)) {
    return response.status(400).json({ message: 'Enter a valid email address.' });
  }

  try {
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return response.status(409).json({ message: 'An account with this email already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({ name: name.trim(), email: normalizedEmail, password: hashedPassword });

    return response.status(201).json({
      message: 'Registration successful.',
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (error) {
    if (error.code === 11000) {
      return response.status(409).json({ message: 'An account with this email already exists.' });
    }
    if (error.name === 'ValidationError') {
      return response.status(400).json({ message: error.message });
    }
    console.error('Registration failed:', error.message);
    return response.status(500).json({ message: 'Unable to register user. Please try again later.' });
  }
}

export async function loginUser(request, response) {
  const { email, password } = request.body ?? {};

  if (
    typeof email !== 'string' ||
    typeof password !== 'string' ||
    !email.trim() ||
    !password.trim()
  ) {
    return response.status(400).json({ message: 'Email and password are required.' });
  }

  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    console.error('Login failed: JWT_SECRET is not configured.');
    return response.status(500).json({ message: 'Authentication is not configured.' });
  }

  try {
    const user = await User.findOne({ email: email.trim().toLowerCase() });
    const passwordMatches = user ? await bcrypt.compare(password, user.password) : false;

    if (!user || !passwordMatches) {
      return response.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = jwt.sign({ sub: user._id.toString() }, jwtSecret, { expiresIn: '1h' });
    return response
      .cookie(authCookieName, token, { ...authCookieOptions, maxAge: 60 * 60 * 1000 })
      .status(200)
      .json({
        message: 'Login successful.',
        user: { id: user._id, name: user.name, email: user.email },
      });
  } catch (error) {
    console.error('Login failed:', error.message);
    return response.status(500).json({ message: 'Unable to log in. Please try again later.' });
  }
}

export function logoutUser(request, response) {
  return response
    .clearCookie(authCookieName, authCookieOptions)
    .status(200)
    .json({ message: 'Logout successful.' });
}

export async function getCurrentUser(request, response) {
  try {
    const user = await User.findById(request.userId).select('_id name email');
    if (!user) {
      return response.status(401).json({ message: 'Authentication required.' });
    }

    return response.status(200).json({
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (error) {
    console.error('Could not retrieve current user:', error.message);
    return response.status(500).json({ message: 'Unable to retrieve current user.' });
  }
}
