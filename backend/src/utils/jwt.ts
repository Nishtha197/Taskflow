import jwt from 'jsonwebtoken';

const getJwtSecret = (): string => {
  return process.env.JWT_SECRET || 'taskflow_dev_secret_fallback_key';
};

export const generateToken = (userId: string): string => {
  const secret = getJwtSecret();
  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';
  return jwt.sign({ id: userId }, secret, {
    expiresIn,
  } as jwt.SignOptions);
};

export const verifyToken = (token: string): { id: string } => {
  const secret = getJwtSecret();
  return jwt.verify(token, secret) as { id: string };
};
