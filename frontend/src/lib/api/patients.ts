/**
 * Patients API
 * Patient management endpoints
 */

import apiClient, { handleApiError } from './client';

export interface Patient {
  patient_id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  date_of_birth: string;
  gender: string;
  blood_group?: string;
  address?: string;
  emergency_contact?: {
    name: string;
    phone: string;
    relationship: string;
  };
  medical_history?: string[];
  allergies?: string[];
  current_medications?: string[];
  insurance_info?: {
    provider: string;
    policy_number: string;
    group_number?: string;
  };
  created_at: string;
  updated_at: string;
}

/**
 * Get all patients
 */
export const getAllPatients = async (params?: {
  search?: string;
  limit?: number;
  offset?: number;
}): Promise<{ patients: Patient[]; total: number }> => {
  try {
    const response = await apiClient.get('/api/patients', { params });
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get patient by ID
 */
export const getPatientById = async (patientId: string): Promise<Patient> => {
  try {
    const response = await apiClient.get(`/api/patients/${patientId}`);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Create new patient
 */
export const createPatient = async (data: Partial<Patient>): Promise<Patient> => {
  try {
    const response = await apiClient.post('/api/patients', data);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Update patient
 */
export const updatePatient = async (
  patientId: string,
  data: Partial<Patient>
): Promise<Patient> => {
  try {
    const response = await apiClient.put(`/api/patients/${patientId}`, data);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Delete patient
 */
export const deletePatient = async (patientId: string): Promise<{ message: string }> => {
  try {
    const response = await apiClient.delete(`/api/patients/${patientId}`);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Search patients
 */
export const searchPatients = async (query: string): Promise<Patient[]> => {
  try {
    const response = await apiClient.get('/api/patients/search', {
      params: { q: query },
    });
    return response.data.patients || [];
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get patient's medical records
 */
export const getPatientRecords = async (patientId: string): Promise<any[]> => {
  try {
    const response = await apiClient.get(`/api/patients/${patientId}/records`);
    return response.data.records || [];
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get patient's vital signs
 */
export const getPatientVitals = async (patientId: string): Promise<any[]> => {
  try {
    // TODO: Backend endpoint /api/patients/{patientId}/vitals needs to be created
    // For now, return empty array to prevent 404 errors
    console.warn(`getPatientVitals: Backend endpoint not yet implemented for patient ${patientId}`);
    return [];
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Add vital signs for patient
 */
export const addPatientVitals = async (
  patientId: string,
  vitals: {
    blood_pressure?: string;
    heart_rate?: number;
    temperature?: number;
    weight?: number;
    height?: number;
    oxygen_saturation?: number;
    notes?: string;
  }
): Promise<any> => {
  try {
    const response = await apiClient.post(`/api/patients/${patientId}/vitals`, vitals);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

export const patientsAPI = {
  getAllPatients,
  getPatientById,
  createPatient,
  updatePatient,
  deletePatient,
  searchPatients,
  getPatientRecords,
  getPatientVitals,
  addPatientVitals,
};
