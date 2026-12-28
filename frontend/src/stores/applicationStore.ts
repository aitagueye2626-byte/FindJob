import { ref } from 'vue';
import { defineStore } from 'pinia';
import { applyToJobRequest, fetchMyApplicationsRequest } from '@/services/applicationService';
import type { CandidateApplication } from '@/types/application';

/**
 * Store Pinia dédié à l'envoi et au suivi des candidatures côté candidat.
 */
export const useApplicationStore = defineStore('applications', () => {
  const applications = ref<CandidateApplication[]>([]);
  const loading = ref(false);
  const submitting = ref(false);

  async function loadMyApplications(): Promise<void> {
    loading.value = true;
    try {
      applications.value = await fetchMyApplicationsRequest();
    } finally {
      loading.value = false;
    }
  }

  async function submitApplication(
    jobId: string,
    coverLetter?: string
  ): Promise<CandidateApplication> {
    submitting.value = true;
    try {
      const created = await applyToJobRequest(jobId, coverLetter);
      applications.value.unshift(created);
      return created;
    } finally {
      submitting.value = false;
    }
  }

  return {
    applications,
    loading,
    submitting,
    loadMyApplications,
    submitApplication,
  };
});
