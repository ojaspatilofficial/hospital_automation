/**
 * Appointments API
 * Appointment scheduling and management
 */

import apiClient, { handleApiError } from './client';

export interface Appointment {
  appointment_id: string;
  patient_id: string;
  patient_name?: string;
  doctor_id: string;
  doctor_name?: string;
  specialty?: string;
  appointment_date: string;
  appointment_time: string;
  duration_minutes: number;
  type: 'consultation' | 'follow-up' | 'procedure' | 'virtual' | 'emergency';
  status: 'scheduled' | 'confirmed' | 'in-progress' | 'completed' | 'cancelled' | 'no-show';
  reason?: string;
  notes?: string;
  location?: string;
  virtual_link?: string;
  reminders_sent?: boolean;
  created_at: string;
  updated_at: string;
}

export interface AvailabilitySlot {
  date: string;
  time: string;
  available: boolean;
  doctor_id: string;
  doctor_name: string;
}

/**
 * Get all appointments
 */
export const getAllAppointments = async (params?: {
  date?: string;
  status?: string;
  patient_id?: string;
  doctor_id?: string;
  limit?: number;
}): Promise<{ appointments: Appointment[]; total: number }> => {
  try {
    // If patient_id is provided, use the specific patient endpoint
    if (params?.patient_id) {
      const response = await apiClient.get(`/api/appointments/patient/${params.patient_id}`, {
        params: { status_filter: params.status }
      });
      
      // Backend returns { success, data: { appointments: [...] } }
      if (response.data.success && response.data.data?.appointments) {
        const appointments = response.data.data.appointments;
        return {
          appointments: Array.isArray(appointments) ? appointments : [],
          total: Array.isArray(appointments) ? appointments.length : 0
        };
      }
      return { appointments: [], total: 0 };
    }
    
    // For other queries, use generic endpoint (if it exists)
    const response = await apiClient.get('/api/appointments', { params });
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get appointment by ID
 */
export const getAppointmentById = async (appointmentId: string): Promise<Appointment> => {
  try {
    const response = await apiClient.get(`/api/appointments/${appointmentId}`);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Create new appointment
 */
export const createAppointment = async (data: Partial<Appointment>): Promise<Appointment> => {
  try {
    const response = await apiClient.post('/api/appointments', data);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Update appointment
 */
export const updateAppointment = async (
  appointmentId: string,
  data: Partial<Appointment>
): Promise<Appointment> => {
  try {
    const response = await apiClient.put(`/api/appointments/${appointmentId}`, data);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Cancel appointment
 */
export const cancelAppointment = async (
  appointmentId: string,
  reason?: string
): Promise<{ message: string }> => {
  try {
    const response = await apiClient.post(`/api/appointments/${appointmentId}/cancel`, {
      reason,
    });
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Reschedule appointment
 */
export const rescheduleAppointment = async (
  appointmentId: string,
  newDate: string,
  newTime: string
): Promise<Appointment> => {
  try {
    const response = await apiClient.post(`/api/appointments/${appointmentId}/reschedule`, {
      new_date: newDate,
      new_time: newTime,
    });
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get doctor availability
 */
export const getDoctorAvailability = async (
  doctorId: string,
  startDate: string,
  endDate: string
): Promise<AvailabilitySlot[]> => {
  try {
    const response = await apiClient.get(`/api/appointments/availability/${doctorId}`, {
      params: { start_date: startDate, end_date: endDate },
    });
    return response.data.slots || [];
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get available time slots
 */
export const getAvailableSlots = async (
  specialty: string,
  date: string
): Promise<AvailabilitySlot[]> => {
  try {
    const response = await apiClient.get('/api/appointments/slots', {
      params: { specialty, date },
    });
    return response.data.slots || [];
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Send appointment reminder
 */
export const sendAppointmentReminder = async (
  appointmentId: string
): Promise<{ message: string }> => {
  try {
    const response = await apiClient.post(`/api/appointments/${appointmentId}/remind`);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Mark appointment as completed
 */
export const completeAppointment = async (
  appointmentId: string,
  notes?: string
): Promise<Appointment> => {
  try {
    const response = await apiClient.post(`/api/appointments/${appointmentId}/complete`, {
      notes,
    });
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get upcoming appointments for patient
 */
export const getPatientUpcomingAppointments = async (
  patientId: string
): Promise<Appointment[]> => {
  try {
    const response = await apiClient.get(`/api/appointments/patient/${patientId}/upcoming`);
    return response.data.appointments || [];
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get appointment history for patient
 */
export const getPatientAppointmentHistory = async (
  patientId: string,
  limit: number = 50
): Promise<Appointment[]> => {
  try {
    const response = await apiClient.get(`/api/appointments/patient/${patientId}/history`, {
      params: { limit },
    });
    return response.data.appointments || [];
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

export const appointmentsAPI = {
  getAllAppointments,
  getAppointmentById,
  createAppointment,
  updateAppointment,
  cancelAppointment,
  rescheduleAppointment,
  getDoctorAvailability,
  getAvailableSlots,
  sendAppointmentReminder,
  completeAppointment,
  getPatientUpcomingAppointments,
  getPatientAppointmentHistory,
};
