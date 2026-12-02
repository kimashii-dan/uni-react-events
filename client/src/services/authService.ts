import { request } from './api';
import type { User } from '../types';

export interface AuthResponse {
  token: string;
  user: User;
}

export interface SignupValues {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export type SignupErrors = Partial<Record<keyof SignupValues, string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateSignup(values: SignupValues): SignupErrors {
  const errors: SignupErrors = {};
  if (values.name.trim().length < 2) errors.name = 'Name must be at least 2 characters';
  if (!EMAIL_RE.test(values.email.trim())) errors.email = 'Enter a valid email address';
  if (values.password.length < 8) errors.password = 'Password must be at least 8 characters';
  else if (!/\d/.test(values.password)) errors.password = 'Password must contain a number';
  else if (!/[^A-Za-z0-9]/.test(values.password)) errors.password = 'Password must contain a special character';
  if (!values.confirmPassword) errors.confirmPassword = 'Confirm your password';
  else if (values.confirmPassword !== values.password) errors.confirmPassword = 'Passwords do not match';
  return errors;
}

export const authService = {
  signup(name: string, email: string, password: string) {
    return request<AuthResponse>('/auth/signup', { method: 'POST', body: { name, email, password } });
  },
  login(email: string, password: string) {
    return request<AuthResponse>('/auth/login', { method: 'POST', body: { email, password } });
  },
  me() {
    return request<{ user: User }>('/auth/me');
  },
};
