/**
 * AI Agent API
 * Proactive AI Agent with all tools integration
 * Includes: Google Calendar, Gmail, Docs, Sheets, Drive, RAG Vector Search
 */

import apiClient, { handleApiError } from './client';

// ==================== TYPES ====================

export interface AgentStatus {
  status: 'active' | 'idle' | 'processing' | 'error';
  current_workflow: string | null;
  active_tasks: number;
  pending_approvals: number;
  last_activity: string;
  uptime: number;
}

export interface AgentStats {
  total_workflows: number;
  completed_today: number;
  success_rate: number;
  average_response_time: number;
  total_conversations: number;
  tools_usage: {
    [key: string]: number;
  };
}

export interface WorkflowRequest {
  workflow_type: string;
  patient_id: string;
  context: Record<string, any>;
  priority?: 'low' | 'normal' | 'high' | 'urgent';
}

export interface WorkflowResponse {
  workflow_id: string;
  status: 'running' | 'pending_approval' | 'completed' | 'failed';
  message: string;
  requires_approval: boolean;
  estimated_cost?: number;
}

export interface ChatRequest {
  message: string;
  user_id?: string;        // Username of logged-in user (optional - will use current user if not provided)
  user_role?: string;      // Role: patient/doctor/staff (optional)
  workflow_id?: string;    // To continue existing conversation (optional)
}

export interface ChatResponse {
  response: string;
  intent: string;
  confidence: number;
  workflow_id?: string;
  actions_taken: string[];
  requires_approval: boolean;
}

export interface ConversationLog {
  id: string;
  patient_id: string;
  patient_name: string;
  timestamp: string;
  message: string;
  response: string;
  intent: string;
  confidence: number;
  workflow_id?: string;
}

export interface ProactiveAlert {
  id: string;
  type: 'health_risk' | 'appointment_reminder' | 'medication_due' | 'lab_followup' | 'billing_overdue';
  patient_id: string;
  patient_name: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  action_required: string;
  created_at: string;
  resolved: boolean;
}

// ==================== AGENT CONTROL ====================

/**
 * Get current agent status
 */
export const getAgentStatus = async (): Promise<AgentStatus> => {
  try {
    const response = await apiClient.get('/api/agent/status');
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Start AI agent
 */
export const startAgent = async (): Promise<{ message: string }> => {
  try {
    const response = await apiClient.post('/api/agent/start');
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Pause AI agent
 */
export const pauseAgent = async (): Promise<{ message: string }> => {
  try {
    const response = await apiClient.post('/api/agent/pause');
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Restart AI agent
 */
export const restartAgent = async (): Promise<{ message: string }> => {
  try {
    const response = await apiClient.post('/api/agent/restart');
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get agent statistics
 */
export const getAgentStats = async (): Promise<AgentStats> => {
  try {
    const response = await apiClient.get('/api/agent/stats');
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

// ==================== WORKFLOWS ====================

/**
 * Start a new workflow
 */
export const startWorkflow = async (request: WorkflowRequest): Promise<WorkflowResponse> => {
  try {
    const response = await apiClient.post('/api/workflow/start', request);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get workflow status
 */
export const getWorkflowStatus = async (workflowId: string): Promise<any> => {
  try {
    const response = await apiClient.get(`/api/workflow/${workflowId}/status`);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * List all workflows
 */
export const listWorkflows = async (filters?: {
  status?: string;
  patient_id?: string;
  limit?: number;
}): Promise<any[]> => {
  try {
    const response = await apiClient.get('/api/workflow/list', { params: filters });
    return response.data.workflows || [];
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Resume workflow after approval
 */
export const resumeWorkflow = async (
  workflowId: string,
  approvalData: { approved: boolean; notes?: string }
): Promise<any> => {
  try {
    const response = await apiClient.post(`/api/workflow/${workflowId}/resume`, approvalData);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

// ==================== CHAT & CONVERSATIONS ====================

/**
 * Send chat message to AI agent
 */
export const sendChatMessage = async (request: ChatRequest): Promise<ChatResponse> => {
  try {
    const response = await apiClient.post('/api/workflow/chat/message', request);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get conversation history for a patient
 */
export const getConversationHistory = async (
  patientId: string,
  limit: number = 50
): Promise<ConversationLog[]> => {
  try {
    const response = await apiClient.get('/api/agent/conversations', {
      params: { patient_id: patientId, limit },
    });
    return response.data.conversations || [];
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get all recent conversations (admin view)
 */
export const getAllConversations = async (limit: number = 100): Promise<ConversationLog[]> => {
  try {
    const response = await apiClient.get('/api/agent/conversations/all', {
      params: { limit },
    });
    return response.data.conversations || [];
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

// ==================== PROACTIVE MONITORING ====================

/**
 * Get proactive alerts generated by AI
 */
export const getProactiveAlerts = async (filters?: {
  resolved?: boolean;
  severity?: string;
  type?: string;
}): Promise<ProactiveAlert[]> => {
  try {
    const response = await apiClient.get('/api/agent/alerts', { params: filters });
    return response.data.alerts || [];
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Resolve a proactive alert
 */
export const resolveAlert = async (
  alertId: string,
  notes?: string
): Promise<{ message: string }> => {
  try {
    const response = await apiClient.post(`/api/agent/alerts/${alertId}/resolve`, { notes });
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Trigger proactive health monitoring for all patients
 */
export const triggerProactiveMonitoring = async (): Promise<{
  message: string;
  alerts_generated: number;
}> => {
  try {
    const response = await apiClient.post('/api/agent/monitor/trigger');
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

// ==================== VECTOR SEARCH (RAG) ====================

/**
 * Search medical knowledge base using RAG
 */
export const searchMedicalKnowledge = async (query: string, limit: number = 5): Promise<any[]> => {
  try {
    const response = await apiClient.post('/api/agent/rag/search', {
      query,
      limit,
    });
    return response.data.results || [];
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Add document to vector database
 */
export const addToVectorDB = async (data: {
  content: string;
  metadata: Record<string, any>;
}): Promise<{ message: string; id: string }> => {
  try {
    const response = await apiClient.post('/api/agent/rag/add', data);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

// ==================== GOOGLE TOOLS INTEGRATION ====================

/**
 * Sync Google Calendar appointments
 */
export const syncGoogleCalendar = async (): Promise<{
  message: string;
  synced_events: number;
}> => {
  try {
    const response = await apiClient.post('/api/agent/google/calendar/sync');
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Send email via Gmail
 */
export const sendGmail = async (data: {
  to: string;
  subject: string;
  body: string;
  attachments?: string[];
}): Promise<{ message: string; message_id: string }> => {
  try {
    const response = await apiClient.post('/api/agent/google/gmail/send', data);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Create Google Doc for medical report
 */
export const createGoogleDoc = async (data: {
  title: string;
  content: string;
  patient_id: string;
}): Promise<{ message: string; doc_id: string; doc_url: string }> => {
  try {
    const response = await apiClient.post('/api/agent/google/docs/create', data);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Update Google Sheet with analytics data
 */
export const updateGoogleSheet = async (data: {
  spreadsheet_id: string;
  sheet_name: string;
  data: any[][];
}): Promise<{ message: string }> => {
  try {
    const response = await apiClient.post('/api/agent/google/sheets/update', data);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Upload file to Google Drive
 */
export const uploadToGoogleDrive = async (formData: FormData): Promise<{
  message: string;
  file_id: string;
  file_url: string;
}> => {
  try {
    const response = await apiClient.post('/api/agent/google/drive/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

// ==================== EXPORT ====================

export const agentAPI = {
  // Control
  getAgentStatus,
  startAgent,
  pauseAgent,
  restartAgent,
  getAgentStats,

  // Workflows
  startWorkflow,
  getWorkflowStatus,
  listWorkflows,
  resumeWorkflow,

  // Chat
  sendChatMessage,
  getConversationHistory,
  getAllConversations,

  // Proactive
  getProactiveAlerts,
  resolveAlert,
  triggerProactiveMonitoring,

  // RAG
  searchMedicalKnowledge,
  addToVectorDB,

  // Google Tools
  syncGoogleCalendar,
  sendGmail,
  createGoogleDoc,
  updateGoogleSheet,
  uploadToGoogleDrive,
};
