import jwt from 'jsonwebtoken';

function secret() {
  const value = process.env.JWT_SECRET;
  if (!value) throw new Error('JWT_SECRET is not set');
  return value;
}

export function signToken(userId: string) {
  return jwt.sign({}, secret(), { subject: userId, expiresIn: '7d' });
}

export function verifyToken(token: string) {
  const payload = jwt.verify(token, secret());
  if (typeof payload === 'string' || !payload.sub) throw new Error('Invalid token');
  return payload.sub;
}
