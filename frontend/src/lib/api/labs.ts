/**
 * Labs API
 * Laboratory test management and results
 */

import apiClient, { handleApiError } from './client';

export interface LabTest {
  test_id: string;
  patient_id: string;
  patient_name?: string;
  test_name: string;
  test_type: string;
  ordered_by: string;
  ordered_by_name?: string;
  order_date: string;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  priority: 'routine' | 'urgent' | 'stat';
  sample_type?: string;
  sample_collected?: boolean;
  collection_date?: string;
  result_date?: string;
  results?: LabResult[];
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface LabResult {
  parameter: string;
  value: string;
  unit: string;
  reference_range: string;
  status: 'normal' | 'high' | 'low' | 'critical';
  flags?: string[];
}

export interface LabReport {
  report_id: string;
  test_id: string;
  patient_id: string;
  generated_date: string;
  report_url?: string;
  report_data: any;
}

/**
 * Get all lab tests
 */
export const getAllLabTests = async (params?: {
  status?: string;
  patient_id?: string;
  date?: string;
  limit?: number;
}): Promise<{ tests: LabTest[]; total: number }> => {
  try {
    // If patient_id is provided, use the patient history endpoint
    if (params?.patient_id) {
      const response = await apiClient.get(`/api/labs/patient/${params.patient_id}/history`);
      
      // Backend returns { success, data: { lab_history: [...] } }
      if (response.data.success && response.data.data?.lab_history) {
        const tests = response.data.data.lab_history;
        return {
          tests: Array.isArray(tests) ? tests : [],
          total: Array.isArray(tests) ? tests.length : 0
        };
      }
      return { tests: [], total: 0 };
    }
    
    // For other queries, use generic endpoint
    const response = await apiClient.get('/api/labs', { params });
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get lab test by ID
 */
export const getLabTestById = async (testId: string): Promise<LabTest> => {
  try {
    const response = await apiClient.get(`/api/labs/${testId}`);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Order new lab test
 */
export const orderLabTest = async (data: {
  patient_id: string;
  test_name: string;
  test_type: string;
  priority?: string;
  notes?: string;
}): Promise<LabTest> => {
  try {
    const response = await apiClient.post('/api/labs/order', data);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Update lab test
 */
export const updateLabTest = async (
  testId: string,
  data: Partial<LabTest>
): Promise<LabTest> => {
  try {
    const response = await apiClient.put(`/api/labs/${testId}`, data);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Cancel lab test
 */
export const cancelLabTest = async (
  testId: string,
  reason?: string
): Promise<{ message: string }> => {
  try {
    const response = await apiClient.post(`/api/labs/${testId}/cancel`, { reason });
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Mark sample as collected
 */
export const markSampleCollected = async (
  testId: string,
  collectionDate: string
): Promise<LabTest> => {
  try {
    const response = await apiClient.post(`/api/labs/${testId}/collect`, {
      collection_date: collectionDate,
    });
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Add lab results
 */
export const addLabResults = async (
  testId: string,
  results: LabResult[]
): Promise<LabTest> => {
  try {
    const response = await apiClient.post(`/api/labs/${testId}/results`, { results });
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get lab results for patient
 */
export const getPatientLabResults = async (
  patientId: string,
  limit: number = 50
): Promise<LabTest[]> => {
  try {
    const response = await apiClient.get(`/api/labs/patient/${patientId}`, {
      params: { limit },
    });
    return response.data.tests || [];
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get pending lab tests
 */
export const getPendingLabTests = async (): Promise<LabTest[]> => {
  try {
    const response = await apiClient.get('/api/labs/pending');
    return response.data.tests || [];
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Generate lab report
 */
export const generateLabReport = async (testId: string): Promise<LabReport> => {
  try {
    const response = await apiClient.post(`/api/labs/${testId}/report`);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Download lab report
 */
export const downloadLabReport = async (testId: string): Promise<Blob> => {
  try {
    const response = await apiClient.get(`/api/labs/${testId}/report/download`, {
      responseType: 'blob',
    });
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Search lab tests
 */
export const searchLabTests = async (query: string): Promise<LabTest[]> => {
  try {
    const response = await apiClient.get('/api/labs/search', {
      params: { q: query },
    });
    return response.data.tests || [];
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get abnormal lab results
 */
export const getAbnormalResults = async (): Promise<LabTest[]> => {
  try {
    const response = await apiClient.get('/api/labs/abnormal');
    return response.data.tests || [];
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

export const labsAPI = {
  getAllLabTests,
  getLabTestById,
  orderLabTest,
  updateLabTest,
  cancelLabTest,
  markSampleCollected,
  addLabResults,
  getPatientLabResults,
  getPendingLabTests,
  generateLabReport,
  downloadLabReport,
  searchLabTests,
  getAbnormalResults,
};
