/**
 * Pharmacy API
 * Prescription and medication management
 */

import apiClient, { handleApiError } from './client';

export interface Prescription {
  prescription_id: string;
  patient_id: string;
  patient_name?: string;
  doctor_id: string;
  doctor_name?: string;
  medication_name: string;
  dosage: string;
  frequency: string;
  duration: string;
  quantity: number;
  refills_allowed: number;
  refills_remaining: number;
  instructions: string;
  status: 'active' | 'completed' | 'cancelled' | 'expired';
  prescribed_date: string;
  start_date: string;
  end_date?: string;
  dispensed: boolean;
  dispensed_date?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface Medication {
  medication_id: string;
  name: string;
  generic_name?: string;
  brand_name?: string;
  category: string;
  dosage_forms: string[];
  available_strengths: string[];
  description?: string;
  side_effects?: string[];
  interactions?: string[];
  contraindications?: string[];
  storage_requirements?: string;
  in_stock: boolean;
  stock_quantity?: number;
  unit_price?: number;
}

export interface RefillRequest {
  request_id: string;
  prescription_id: string;
  patient_id: string;
  patient_name?: string;
  medication_name: string;
  request_date: string;
  status: 'pending' | 'approved' | 'rejected' | 'dispensed';
  notes?: string;
}

/**
 * Get all prescriptions
 */
export const getAllPrescriptions = async (params?: {
  status?: string;
  patient_id?: string;
  doctor_id?: string;
  limit?: number;
}): Promise<{ prescriptions: Prescription[]; total: number }> => {
  try {
    // If patient_id is provided, use the patient-specific endpoint
    if (params?.patient_id) {
      const queryParams = new URLSearchParams();
      if (params.status) {
        queryParams.append('status_filter', params.status);
      }
      
      const url = `/api/pharmacy/patient/${params.patient_id}/prescriptions${
        queryParams.toString() ? `?${queryParams.toString()}` : ''
      }`;
      
      const response = await apiClient.get(url);
      
      // Backend returns: { success, data: { prescriptions: [...] } }
      const prescriptions = response.data?.data?.prescriptions || [];
      return {
        prescriptions,
        total: prescriptions.length,
      };
    }
    
    // For other use cases, return empty for now
    console.warn('getAllPrescriptions: General endpoint not yet implemented');
    return { prescriptions: [], total: 0 };
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get prescription by ID
 */
export const getPrescriptionById = async (prescriptionId: string): Promise<Prescription> => {
  try {
    const response = await apiClient.get(`/api/pharmacy/prescriptions/${prescriptionId}`);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Create new prescription
 */
export const createPrescription = async (data: Partial<Prescription>): Promise<Prescription> => {
  try {
    const response = await apiClient.post('/api/pharmacy/prescriptions', data);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Update prescription
 */
export const updatePrescription = async (
  prescriptionId: string,
  data: Partial<Prescription>
): Promise<Prescription> => {
  try {
    const response = await apiClient.put(`/api/pharmacy/prescriptions/${prescriptionId}`, data);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Cancel prescription
 */
export const cancelPrescription = async (
  prescriptionId: string,
  reason?: string
): Promise<{ message: string }> => {
  try {
    const response = await apiClient.post(
      `/api/pharmacy/prescriptions/${prescriptionId}/cancel`,
      { reason }
    );
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Dispense prescription
 */
export const dispensePrescription = async (
  prescriptionId: string
): Promise<Prescription> => {
  try {
    const response = await apiClient.post(
      `/api/pharmacy/prescriptions/${prescriptionId}/dispense`
    );
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get patient prescriptions
 */
export const getPatientPrescriptions = async (
  patientId: string,
  active_only: boolean = false
): Promise<Prescription[]> => {
  try {
    const response = await apiClient.get(`/api/pharmacy/prescriptions/patient/${patientId}`, {
      params: { active_only },
    });
    return response.data.prescriptions || [];
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Request prescription refill
 */
export const requestRefill = async (
  prescriptionId: string,
  notes?: string
): Promise<RefillRequest> => {
  try {
    const response = await apiClient.post('/api/pharmacy/refills/request', {
      prescription_id: prescriptionId,
      notes,
    });
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get refill requests
 */
export const getRefillRequests = async (status?: string): Promise<RefillRequest[]> => {
  try {
    const response = await apiClient.get('/api/pharmacy/refills', {
      params: { status },
    });
    return response.data.requests || [];
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Approve refill request
 */
export const approveRefill = async (
  requestId: string,
  notes?: string
): Promise<RefillRequest> => {
  try {
    const response = await apiClient.post(`/api/pharmacy/refills/${requestId}/approve`, {
      notes,
    });
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Reject refill request
 */
export const rejectRefill = async (
  requestId: string,
  reason?: string
): Promise<RefillRequest> => {
  try {
    const response = await apiClient.post(`/api/pharmacy/refills/${requestId}/reject`, {
      reason,
    });
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get all medications
 */
export const getAllMedications = async (params?: {
  category?: string;
  in_stock?: boolean;
  search?: string;
}): Promise<{ medications: Medication[]; total: number }> => {
  try {
    const response = await apiClient.get('/api/pharmacy/medications', { params });
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get medication by ID
 */
export const getMedicationById = async (medicationId: string): Promise<Medication> => {
  try {
    const response = await apiClient.get(`/api/pharmacy/medications/${medicationId}`);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Search medications
 */
export const searchMedications = async (query: string): Promise<Medication[]> => {
  try {
    const response = await apiClient.get('/api/pharmacy/medications/search', {
      params: { q: query },
    });
    return response.data.medications || [];
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Check drug interactions
 */
export const checkDrugInteractions = async (medications: string[]): Promise<{
  interactions: Array<{
    drug1: string;
    drug2: string;
    severity: 'minor' | 'moderate' | 'major';
    description: string;
  }>;
}> => {
  try {
    const response = await apiClient.post('/api/pharmacy/interactions/check', {
      medications,
    });
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Update medication inventory
 */
export const updateInventory = async (
  medicationId: string,
  quantity: number
): Promise<Medication> => {
  try {
    const response = await apiClient.put(`/api/pharmacy/medications/${medicationId}/inventory`, {
      quantity,
    });
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get low stock medications
 */
export const getLowStockMedications = async (): Promise<Medication[]> => {
  try {
    const response = await apiClient.get('/api/pharmacy/medications/low-stock');
    return response.data.medications || [];
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

export const pharmacyAPI = {
  // Prescriptions
  getAllPrescriptions,
  getPrescriptionById,
  createPrescription,
  updatePrescription,
  cancelPrescription,
  dispensePrescription,
  getPatientPrescriptions,

  // Refills
  requestRefill,
  getRefillRequests,
  approveRefill,
  rejectRefill,

  // Medications
  getAllMedications,
  getMedicationById,
  searchMedications,
  checkDrugInteractions,
  updateInventory,
  getLowStockMedications,
};
