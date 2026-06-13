/**
 * Approvals API
 * Human-in-the-loop approval workflow for high-cost/critical actions
 */

import apiClient, { handleApiError } from './client';

export interface ApprovalRequest {
  approval_id: string;
  workflow_id?: string;
  requester_id: string;
  requester_name?: string;
  approver_id?: string;
  approver_name?: string;
  action_type: string; // e.g., 'book_appointment', 'order_test', 'prescribe_medication'
  action_description: string;
  estimated_cost?: number;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'pending' | 'approved' | 'rejected' | 'cancelled' | 'expired';
  patient_id?: string;
  patient_name?: string;
  context: Record<string, any>; // Additional context data
  reason?: string; // Reason for approval/rejection
  requested_at: string;
  reviewed_at?: string;
  expires_at?: string;
  created_at: string;
  updated_at: string;
}

export interface ApprovalDecision {
  approval_id: string;
  decision: 'approved' | 'rejected';
  approver_id: string;
  reason?: string;
  notes?: string;
  reviewed_at: string;
}

export interface ApprovalStats {
  total_pending: number;
  total_approved: number;
  total_rejected: number;
  average_approval_time_minutes: number;
  by_priority: {
    urgent: number;
    high: number;
    medium: number;
    low: number;
  };
  by_action_type: Record<string, number>;
}

/**
 * Request approval for an action
 */
export const requestApproval = async (data: {
  action_type: string;
  action_description: string;
  estimated_cost?: number;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  patient_id?: string;
  context?: Record<string, any>;
  approver_id?: string;
  expires_in_hours?: number;
}): Promise<ApprovalRequest> => {
  try {
    const response = await apiClient.post('/api/approvals/request', data);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get pending approvals
 */
export const getPendingApprovals = async (params?: {
  approver_id?: string;
  priority?: string;
  action_type?: string;
}): Promise<ApprovalRequest[]> => {
  try {
    const response = await apiClient.get('/api/approvals/pending', { params });
    return response.data.approvals || [];
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get all approvals
 */
export const getAllApprovals = async (params?: {
  status?: string;
  approver_id?: string;
  requester_id?: string;
  patient_id?: string;
  date_from?: string;
  date_to?: string;
  limit?: number;
}): Promise<{ approvals: ApprovalRequest[]; total: number }> => {
  try {
    const response = await apiClient.get('/api/approvals', { params });
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get approval by ID
 */
export const getApprovalById = async (approvalId: string): Promise<ApprovalRequest> => {
  try {
    const response = await apiClient.get(`/api/approvals/${approvalId}`);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Approve a request
 */
export const approveRequest = async (
  approvalId: string,
  data?: {
    reason?: string;
    notes?: string;
  }
): Promise<ApprovalDecision> => {
  try {
    const response = await apiClient.post(`/api/approvals/${approvalId}/approve`, data || {});
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Reject a request
 */
export const rejectRequest = async (
  approvalId: string,
  data: {
    reason: string;
    notes?: string;
  }
): Promise<ApprovalDecision> => {
  try {
    const response = await apiClient.post(`/api/approvals/${approvalId}/reject`, data);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Cancel approval request (by requester)
 */
export const cancelApprovalRequest = async (
  approvalId: string,
  reason?: string
): Promise<{ message: string }> => {
  try {
    const response = await apiClient.post(`/api/approvals/${approvalId}/cancel`, { reason });
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Process approval decision (generic approve/reject)
 */
export const processApproval = async (
  approvalId: string,
  decision: 'approved' | 'rejected',
  reason?: string,
  notes?: string
): Promise<ApprovalDecision> => {
  try {
    const response = await apiClient.post(`/api/approvals/${approvalId}/process`, {
      decision,
      reason,
      notes,
    });
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get approval history for a patient
 */
export const getPatientApprovalHistory = async (
  patientId: string
): Promise<ApprovalRequest[]> => {
  try {
    const response = await apiClient.get(`/api/approvals/patient/${patientId}`);
    return response.data.approvals || [];
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get approval history for a workflow
 */
export const getWorkflowApprovals = async (workflowId: string): Promise<ApprovalRequest[]> => {
  try {
    const response = await apiClient.get(`/api/approvals/workflow/${workflowId}`);
    return response.data.approvals || [];
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Set auto-approval threshold
 */
export const setAutoApprovalThreshold = async (data: {
  action_type: string;
  max_cost?: number;
  conditions?: Record<string, any>;
}): Promise<{ message: string; threshold: any }> => {
  try {
    const response = await apiClient.post('/api/approvals/auto-approve/threshold', data);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get auto-approval settings
 */
export const getAutoApprovalSettings = async (): Promise<
  Array<{
    action_type: string;
    max_cost?: number;
    conditions?: Record<string, any>;
  }>
> => {
  try {
    const response = await apiClient.get('/api/approvals/auto-approve/settings');
    return response.data.settings || [];
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Send approval reminder
 */
export const sendApprovalReminder = async (
  approvalId: string,
  method: 'sms' | 'email' | 'both'
): Promise<{ message: string }> => {
  try {
    const response = await apiClient.post(`/api/approvals/${approvalId}/remind`, { method });
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Escalate approval to higher authority
 */
export const escalateApproval = async (
  approvalId: string,
  escalate_to: string,
  reason?: string
): Promise<ApprovalRequest> => {
  try {
    const response = await apiClient.post(`/api/approvals/${approvalId}/escalate`, {
      escalate_to,
      reason,
    });
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get approval statistics
 */
export const getApprovalStats = async (params?: {
  date_from?: string;
  date_to?: string;
  approver_id?: string;
}): Promise<ApprovalStats> => {
  try {
    const response = await apiClient.get('/api/approvals/stats', { params });
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Bulk approve requests
 */
export const bulkApprove = async (data: {
  approval_ids: string[];
  reason?: string;
}): Promise<{
  successful: number;
  failed: number;
  results: ApprovalDecision[];
}> => {
  try {
    const response = await apiClient.post('/api/approvals/bulk/approve', data);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Bulk reject requests
 */
export const bulkReject = async (data: {
  approval_ids: string[];
  reason: string;
}): Promise<{
  successful: number;
  failed: number;
  results: ApprovalDecision[];
}> => {
  try {
    const response = await apiClient.post('/api/approvals/bulk/reject', data);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

export const approvalsAPI = {
  // Create and manage approval requests
  requestApproval,
  getPendingApprovals,
  getAllApprovals,
  getApprovalById,
  getPatientApprovalHistory,
  getWorkflowApprovals,

  // Process approvals
  approveRequest,
  rejectRequest,
  cancelApprovalRequest,
  processApproval,

  // Bulk operations
  bulkApprove,
  bulkReject,

  // Auto-approval
  setAutoApprovalThreshold,
  getAutoApprovalSettings,

  // Notifications and escalation
  sendApprovalReminder,
  escalateApproval,

  // Statistics
  getApprovalStats,
};
