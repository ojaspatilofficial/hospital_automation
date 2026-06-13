/**
 * Comprehensive API Index
 * Exports all API modules for easy import
 */

// Core APIs
export * from './client';
export * from './auth';
export * from './agent';

// Service APIs
export { patientsAPI } from './patients';
export { appointmentsAPI } from './appointments';
export { labsAPI } from './labs';
export { pharmacyAPI } from './pharmacy';
export { billingAPI } from './billing';
export { notificationsAPI } from './notifications';
export { approvalsAPI } from './approvals';
export { analyticsAPI, workflowAPI } from './analytics';

// Re-export commonly used types
export type {
  AgentStatus,
  AgentStats,
  ChatRequest,
  ChatResponse,
  WorkflowRequest,
  WorkflowResponse,
  ProactiveAlert,
} from './agent';
