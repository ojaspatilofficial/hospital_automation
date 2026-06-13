/**
 * Analytics & Workflow API
 * Dashboard metrics, reports, and workflow management
 */

import apiClient, { handleApiError } from './client';

// Analytics Interfaces

export interface SystemMetrics {
  total_patients: number;
  total_appointments: number;
  total_appointments_today: number;
  total_revenue: number;
  revenue_this_month: number;
  active_workflows: number;
  pending_approvals: number;
  active_users: number;
  system_uptime: number;
  api_response_time_ms: number;
}

export interface PatientMetrics {
  total_patients: number;
  new_patients_this_month: number;
  active_patients: number;
  patient_satisfaction_score: number;
  average_visit_frequency: number;
  demographics: {
    age_groups: Record<string, number>;
    gender_distribution: Record<string, number>;
    location_distribution: Record<string, number>;
  };
}

export interface RevenueMetrics {
  total_revenue: number;
  revenue_by_period: {
    daily: number[];
    weekly: number[];
    monthly: number[];
  };
  revenue_by_service: Record<string, number>;
  insurance_vs_self_pay: {
    insurance: number;
    self_pay: number;
  };
  outstanding_balance: number;
  collection_rate: number;
}

export interface OperationalMetrics {
  average_wait_time_minutes: number;
  average_appointment_duration_minutes: number;
  appointment_no_show_rate: number;
  bed_occupancy_rate: number;
  staff_utilization_rate: number;
  lab_turnaround_time_hours: number;
  prescription_fill_time_minutes: number;
}

export interface DoctorMetrics {
  doctor_id: string;
  doctor_name: string;
  total_appointments: number;
  total_patients_seen: number;
  average_rating: number;
  specialization: string;
  revenue_generated: number;
  availability_hours: number;
}

export interface AnalyticsReport {
  report_id: string;
  report_type: 'system' | 'patient' | 'revenue' | 'operational' | 'doctor';
  title: string;
  description?: string;
  data: any;
  date_from: string;
  date_to: string;
  generated_at: string;
  generated_by: string;
}

// Workflow Interfaces

export interface WorkflowState {
  workflow_id: string;
  workflow_type: string;
  patient_id?: string;
  patient_name?: string;
  status: 'pending' | 'in_progress' | 'waiting_approval' | 'completed' | 'failed' | 'cancelled';
  current_step: string;
  total_steps: number;
  progress_percentage: number;
  state_data: Record<string, any>;
  started_at: string;
  completed_at?: string;
  error_message?: string;
  created_at: string;
  updated_at: string;
}

export interface WorkflowDefinition {
  workflow_type: string;
  name: string;
  description: string;
  steps: Array<{
    step_name: string;
    tool: string;
    requires_approval?: boolean;
  }>;
  triggers?: string[];
}

// Analytics API Methods

/**
 * Get system-wide metrics
 */
export const getSystemMetrics = async (): Promise<SystemMetrics> => {
  try {
    const response = await apiClient.get('/api/analytics/system');
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get patient analytics
 */
export const getPatientMetrics = async (params?: {
  date_from?: string;
  date_to?: string;
}): Promise<PatientMetrics> => {
  try {
    const response = await apiClient.get('/api/analytics/patients', { params });
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get revenue analytics
 */
export const getRevenueMetrics = async (params?: {
  date_from?: string;
  date_to?: string;
  period?: 'daily' | 'weekly' | 'monthly';
}): Promise<RevenueMetrics> => {
  try {
    const response = await apiClient.get('/api/analytics/revenue', { params });
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get operational metrics
 */
export const getOperationalMetrics = async (params?: {
  date_from?: string;
  date_to?: string;
}): Promise<OperationalMetrics> => {
  try {
    const response = await apiClient.get('/api/analytics/operational', { params });
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get doctor performance metrics
 */
export const getDoctorMetrics = async (params?: {
  doctor_id?: string;
  date_from?: string;
  date_to?: string;
}): Promise<DoctorMetrics[]> => {
  try {
    const response = await apiClient.get('/api/analytics/doctors', { params });
    return response.data.doctors || [];
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Generate analytics report
 */
export const generateReport = async (data: {
  report_type: 'system' | 'patient' | 'revenue' | 'operational' | 'doctor';
  title: string;
  description?: string;
  date_from: string;
  date_to: string;
  filters?: Record<string, any>;
}): Promise<AnalyticsReport> => {
  try {
    const response = await apiClient.post('/api/analytics/reports/generate', data);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get saved reports
 */
export const getSavedReports = async (params?: {
  report_type?: string;
}): Promise<AnalyticsReport[]> => {
  try {
    const response = await apiClient.get('/api/analytics/reports', { params });
    return response.data.reports || [];
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get report by ID
 */
export const getReportById = async (reportId: string): Promise<AnalyticsReport> => {
  try {
    const response = await apiClient.get(`/api/analytics/reports/${reportId}`);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Export report
 */
export const exportReport = async (
  reportId: string,
  format: 'pdf' | 'csv' | 'excel'
): Promise<Blob> => {
  try {
    const response = await apiClient.get(`/api/analytics/reports/${reportId}/export`, {
      params: { format },
      responseType: 'blob',
    });
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

// Workflow API Methods

/**
 * Get all workflows
 */
export const getAllWorkflows = async (params?: {
  status?: string;
  patient_id?: string;
  workflow_type?: string;
  limit?: number;
}): Promise<{ workflows: WorkflowState[]; total: number }> => {
  try {
    const response = await apiClient.get('/api/workflow', { params });
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get workflow by ID
 */
export const getWorkflowById = async (workflowId: string): Promise<WorkflowState> => {
  try {
    const response = await apiClient.get(`/api/workflow/${workflowId}`);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Start a new workflow
 */
export const startWorkflow = async (data: {
  workflow_type: string;
  patient_id?: string;
  initial_data?: Record<string, any>;
}): Promise<WorkflowState> => {
  try {
    const response = await apiClient.post('/api/workflow/start', data);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Resume a paused workflow
 */
export const resumeWorkflow = async (
  workflowId: string,
  data?: Record<string, any>
): Promise<WorkflowState> => {
  try {
    const response = await apiClient.post(`/api/workflow/${workflowId}/resume`, data || {});
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Cancel a workflow
 */
export const cancelWorkflow = async (
  workflowId: string,
  reason?: string
): Promise<{ message: string }> => {
  try {
    const response = await apiClient.post(`/api/workflow/${workflowId}/cancel`, { reason });
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get workflow definitions
 */
export const getWorkflowDefinitions = async (): Promise<WorkflowDefinition[]> => {
  try {
    const response = await apiClient.get('/api/workflow/definitions');
    return response.data.definitions || [];
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get active workflows count
 */
export const getActiveWorkflowsCount = async (): Promise<{ count: number }> => {
  try {
    const response = await apiClient.get('/api/workflow/active/count');
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get workflow statistics
 */
export const getWorkflowStats = async (params?: {
  date_from?: string;
  date_to?: string;
}): Promise<{
  total_workflows: number;
  completed_workflows: number;
  failed_workflows: number;
  average_completion_time_minutes: number;
  by_type: Record<string, number>;
  by_status: Record<string, number>;
}> => {
  try {
    const response = await apiClient.get('/api/workflow/stats', { params });
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

export const analyticsAPI = {
  // System metrics
  getSystemMetrics,
  getPatientMetrics,
  getRevenueMetrics,
  getOperationalMetrics,
  getDoctorMetrics,

  // Reports
  generateReport,
  getSavedReports,
  getReportById,
  exportReport,
};

export const workflowAPI = {
  // Workflow management
  getAllWorkflows,
  getWorkflowById,
  startWorkflow,
  resumeWorkflow,
  cancelWorkflow,

  // Workflow definitions and stats
  getWorkflowDefinitions,
  getActiveWorkflowsCount,
  getWorkflowStats,
};
