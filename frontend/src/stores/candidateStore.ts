import { ref } from 'vue';
import { defineStore } from 'pinia';
import {
  createEducationRequest,
  createExperienceRequest,
  deleteEducationRequest,
  deleteExperienceRequest,
  fetchCandidateDashboard,
  fetchCandidateProfile,
  updateCandidateProfileRequest,
  uploadCandidateCvRequest,
} from '@/services/candidateService';
import type { CandidateDashboardData, CandidateFullProfile } from '@/types/application';

/**
 * Store Pinia dédié au profil professionnel du candidat, à ses parcours et à son CV PDF.
 */
export const useCandidateStore = defineStore('candidate', () => {
  const dashboard = ref<CandidateDashboardData | null>(null);
  const profile = ref<CandidateFullProfile | null>(null);
  const loading = ref(false);
  const saving = ref(false);

  async function loadDashboard(): Promise<void> {
    loading.value = true;
    try {
      dashboard.value = await fetchCandidateDashboard();
    } finally {
      loading.value = false;
    }
  }

  async function loadProfile(): Promise<void> {
    loading.value = true;
    try {
      profile.value = await fetchCandidateProfile();
    } finally {
      loading.value = false;
    }
  }

  async function saveProfile(payload: Record<string, unknown>): Promise<void> {
    saving.value = true;
    try {
      profile.value = await updateCandidateProfileRequest(payload);
    } finally {
      saving.value = false;
    }
  }

  async function addExperience(payload: Record<string, unknown>): Promise<void> {
    const exp = await createExperienceRequest(payload);
    if (profile.value) {
      profile.value.experiences.unshift(exp);
    }
  }

  async function removeExperience(id: string): Promise<void> {
    await deleteExperienceRequest(id);
    if (profile.value) {
      profile.value.experiences = profile.value.experiences.filter((item) => item.id !== id);
    }
  }

  async function addEducation(payload: Record<string, unknown>): Promise<void> {
    const edu = await createEducationRequest(payload);
    if (profile.value) {
      profile.value.educations.unshift(edu);
    }
  }

  async function removeEducation(id: string): Promise<void> {
    await deleteEducationRequest(id);
    if (profile.value) {
      profile.value.educations = profile.value.educations.filter((item) => item.id !== id);
    }
  }

  async function uploadCv(file: File): Promise<void> {
    saving.value = true;
    try {
      const updated = await uploadCandidateCvRequest(file);
      if (profile.value) {
        profile.value.cvUrl = updated.cvUrl;
        profile.value.cvFileName = updated.cvFileName;
      }
    } finally {
      saving.value = false;
    }
  }

  return {
    dashboard,
    profile,
    loading,
    saving,
    loadDashboard,
    loadProfile,
    saveProfile,
    addExperience,
    removeExperience,
    addEducation,
    removeEducation,
    uploadCv,
  };
});
