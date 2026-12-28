import api from './api';
import type {
  AuthPayload,
  JobCategory,
  LoginPayload,
  RegisterCandidatePayload,
  RegisterRecruiterPayload,
  Sector,
  Skill,
  User,
} from '@/types/user';

interface ApiSuccess<T> {
  success: boolean;
  message?: string;
  data: T;
}

export async function loginRequest(payload: LoginPayload): Promise<AuthPayload> {
  const { data } = await api.post<ApiSuccess<AuthPayload>>('/auth/login', payload);
  return data.data;
}

export async function registerCandidateRequest(
  payload: RegisterCandidatePayload
): Promise<AuthPayload> {
  const { data } = await api.post<ApiSuccess<AuthPayload>>('/auth/register/candidate', payload);
  return data.data;
}

export async function registerRecruiterRequest(
  payload: RegisterRecruiterPayload
): Promise<AuthPayload> {
  const { data } = await api.post<ApiSuccess<AuthPayload>>('/auth/register/recruiter', payload);
  return data.data;
}

export async function fetchMeRequest(): Promise<User> {
  const { data } = await api.get<ApiSuccess<{ user: User }>>('/auth/me');
  return data.data.user;
}

export async function logoutRequest(): Promise<void> {
  await api.post('/auth/logout');
}

export async function forgotPasswordRequest(
  email: string
): Promise<{ message: string; devResetToken?: string }> {
  const { data } = await api.post<{ success: boolean; message: string; devResetToken?: string }>(
    '/auth/forgot-password',
    { email }
  );
  return data;
}

export async function resetPasswordRequest(
  token: string,
  password: string
): Promise<{ message: string }> {
  const { data } = await api.post<{ success: boolean; message: string }>('/auth/reset-password', {
    token,
    password,
  });
  return data;
}

export async function fetchReferentialsRequest(): Promise<{
  sectors: Sector[];
  categories: JobCategory[];
  skills: Skill[];
}> {
  const { data } = await api.get<
    ApiSuccess<{ sectors: Sector[]; categories: JobCategory[]; skills: Skill[] }>
  >('/referentials');
  return data.data;
}
