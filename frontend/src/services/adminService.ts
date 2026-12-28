import api from './api';
import type {
  AdminAnalyticsData,
  AdminCompanyItem,
  AdminDashboardData,
  AdminJobItem,
  AdminReportItem,
  AdminSettingsPayload,
  AdminUserItem,
  PlatformSettingItem,
  ReportStatus,
} from '@/types/admin';
import type { JobStatus } from '@/types/job';
import type { VerificationStatus } from '@/types/user';

interface ApiSuccess<T> {
  success: boolean;
  message?: string;
  data: T;
}

export async function fetchAdminDashboard(): Promise<AdminDashboardData> {
  const { data } = await api.get<ApiSuccess<AdminDashboardData>>('/admin/dashboard');
  return data.data;
}

export async function fetchAdminUsers(params?: {
  q?: string;
  role?: string;
  status?: string;
}): Promise<AdminUserItem[]> {
  const { data } = await api.get<ApiSuccess<{ users: AdminUserItem[] }>>('/admin/users', {
    params,
  });
  return data.data.users;
}

export async function updateAdminUserRequest(
  id: string,
  payload: Record<string, unknown>
): Promise<AdminUserItem> {
  const { data } = await api.put<ApiSuccess<{ user: AdminUserItem }>>(
    `/admin/users/${id}`,
    payload
  );
  return data.data.user;
}

export async function toggleAdminUserStatusRequest(id: string): Promise<{ status: string }> {
  const { data } = await api.patch<ApiSuccess<{ user: { status: string } }>>(
    `/admin/users/${id}/status`
  );
  return data.data.user;
}

export async function deleteAdminUserRequest(id: string): Promise<void> {
  await api.delete(`/admin/users/${id}`);
}

export async function fetchAdminJobs(params?: {
  status?: string;
  sectorId?: string;
  companyId?: string;
  q?: string;
}): Promise<AdminJobItem[]> {
  const { data } = await api.get<ApiSuccess<{ jobs: AdminJobItem[] }>>('/admin/jobs', { params });
  return data.data.jobs;
}

export async function moderateAdminJobRequest(
  id: string,
  payload: { status: JobStatus; rejectionReason?: string; title?: string }
): Promise<AdminJobItem> {
  const { data } = await api.patch<ApiSuccess<{ job: AdminJobItem }>>(
    `/admin/jobs/${id}/moderate`,
    payload
  );
  return data.data.job;
}

export async function deleteAdminJobRequest(id: string): Promise<void> {
  await api.delete(`/admin/jobs/${id}`);
}

export async function fetchAdminCompanies(params?: {
  status?: string;
  q?: string;
}): Promise<AdminCompanyItem[]> {
  const { data } = await api.get<ApiSuccess<{ companies: AdminCompanyItem[] }>>(
    '/admin/companies',
    { params }
  );
  return data.data.companies;
}

export async function moderateAdminCompanyRequest(
  id: string,
  verificationStatus: VerificationStatus
): Promise<AdminCompanyItem> {
  const { data } = await api.patch<ApiSuccess<{ company: AdminCompanyItem }>>(
    `/admin/companies/${id}/moderate`,
    { verificationStatus }
  );
  return data.data.company;
}

export async function fetchAdminReports(status?: string): Promise<AdminReportItem[]> {
  const { data } = await api.get<ApiSuccess<{ reports: AdminReportItem[] }>>('/admin/reports', {
    params: status ? { status } : undefined,
  });
  return data.data.reports;
}

export async function resolveAdminReportRequest(
  id: string,
  payload: {
    status: Exclude<ReportStatus, 'OPEN'>;
    adminDecisionNote: string;
    enforceTargetAction?: boolean;
  }
): Promise<AdminReportItem> {
  const { data } = await api.patch<ApiSuccess<{ report: AdminReportItem }>>(
    `/admin/reports/${id}`,
    payload
  );
  return data.data.report;
}

export async function fetchAdminAnalytics(): Promise<AdminAnalyticsData> {
  const { data } = await api.get<ApiSuccess<AdminAnalyticsData>>('/admin/analytics');
  return data.data;
}

export async function fetchAdminSettings(): Promise<AdminSettingsPayload> {
  const { data } = await api.get<ApiSuccess<AdminSettingsPayload>>('/admin/settings');
  return data.data;
}

export async function saveAdminSettingsRequest(
  settings: Record<string, string>
): Promise<PlatformSettingItem[]> {
  const { data } = await api.put<ApiSuccess<{ settings: PlatformSettingItem[] }>>(
    '/admin/settings',
    { settings }
  );
  return data.data.settings;
}

export async function addAdminReferentialRequest(
  kind: 'sector' | 'category' | 'skill',
  name: string
): Promise<{ id: string; name: string; slug: string }> {
  const { data } = await api.post<ApiSuccess<{ item: { id: string; name: string; slug: string } }>>(
    `/admin/referentials/${kind}`,
    { name }
  );
  return data.data.item;
}

export async function deleteAdminReferentialRequest(
  kind: 'sector' | 'category' | 'skill',
  id: string
): Promise<void> {
  await api.delete(`/admin/referentials/${kind}/${id}`);
}
