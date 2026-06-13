/**
 * Billing API
 * Billing, invoices, and insurance management
 */

import apiClient, { handleApiError } from './client';

export interface Invoice {
  invoice_id: string;
  patient_id: string;
  patient_name?: string;
  invoice_date: string;
  due_date: string;
  total_amount: number;
  amount_paid: number;
  balance: number;
  status: 'pending' | 'paid' | 'partially_paid' | 'overdue' | 'cancelled';
  items: InvoiceItem[];
  insurance_claim_id?: string;
  insurance_covered?: number;
  patient_responsibility?: number;
  payment_history?: Payment[];
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface InvoiceItem {
  item_id: string;
  description: string;
  service_code?: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  category: 'consultation' | 'procedure' | 'lab' | 'medication' | 'other';
}

export interface Payment {
  payment_id: string;
  invoice_id: string;
  patient_id: string;
  amount: number;
  payment_method: 'cash' | 'card' | 'insurance' | 'bank_transfer' | 'check';
  payment_date: string;
  transaction_id?: string;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  notes?: string;
  created_at: string;
}

export interface InsuranceClaim {
  claim_id: string;
  patient_id: string;
  patient_name?: string;
  insurance_provider: string;
  policy_number: string;
  claim_amount: number;
  approved_amount?: number;
  status: 'submitted' | 'under_review' | 'approved' | 'denied' | 'partially_approved';
  submission_date: string;
  approval_date?: string;
  denial_reason?: string;
  services: InvoiceItem[];
  created_at: string;
  updated_at: string;
}

/**
 * Get all invoices
 */
export const getAllInvoices = async (params?: {
  status?: string;
  patient_id?: string;
  date_from?: string;
  date_to?: string;
  limit?: number;
}): Promise<{ invoices: Invoice[]; total: number }> => {
  try {
    const response = await apiClient.get('/api/billing/invoices', { params });
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get invoice by ID
 */
export const getInvoiceById = async (invoiceId: string): Promise<Invoice> => {
  try {
    const response = await apiClient.get(`/api/billing/invoices/${invoiceId}`);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Create new invoice
 */
export const createInvoice = async (data: {
  patient_id: string;
  items: InvoiceItem[];
  due_date?: string;
  notes?: string;
}): Promise<Invoice> => {
  try {
    const response = await apiClient.post('/api/billing/invoices', data);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Update invoice
 */
export const updateInvoice = async (
  invoiceId: string,
  data: Partial<Invoice>
): Promise<Invoice> => {
  try {
    const response = await apiClient.put(`/api/billing/invoices/${invoiceId}`, data);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Cancel invoice
 */
export const cancelInvoice = async (
  invoiceId: string,
  reason?: string
): Promise<{ message: string }> => {
  try {
    const response = await apiClient.post(`/api/billing/invoices/${invoiceId}/cancel`, {
      reason,
    });
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get patient invoices
 */
export const getPatientInvoices = async (patientId: string): Promise<Invoice[]> => {
  try {
    const response = await apiClient.get(`/api/billing/patient/${patientId}/invoices`);
    
    // Backend returns: { success, data: { invoices: [...], total_balance: number } }
    const invoices = response.data?.data?.invoices || [];
    return invoices;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get patient balance (total outstanding amount)
 */
export const getPatientBalance = async (patientId: string): Promise<number> => {
  try {
    const response = await apiClient.get(`/api/billing/patient/${patientId}/invoices`);
    
    // Backend returns: { success, data: { invoices: [...], total_balance: number } }
    const totalBalance = response.data?.data?.total_balance || 0;
    return totalBalance;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get overdue invoices
 */
export const getOverdueInvoices = async (): Promise<Invoice[]> => {
  try {
    const response = await apiClient.get('/api/billing/invoices/overdue');
    return response.data.invoices || [];
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Record payment
 */
export const recordPayment = async (data: {
  invoice_id: string;
  amount: number;
  payment_method: string;
  transaction_id?: string;
  notes?: string;
}): Promise<Payment> => {
  try {
    const response = await apiClient.post('/api/billing/payments', data);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get payment by ID
 */
export const getPaymentById = async (paymentId: string): Promise<Payment> => {
  try {
    const response = await apiClient.get(`/api/billing/payments/${paymentId}`);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get payment history
 */
export const getPaymentHistory = async (params?: {
  patient_id?: string;
  invoice_id?: string;
  date_from?: string;
  date_to?: string;
}): Promise<Payment[]> => {
  try {
    const response = await apiClient.get('/api/billing/payments', { params });
    return response.data.payments || [];
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Process refund
 */
export const processRefund = async (
  paymentId: string,
  amount: number,
  reason?: string
): Promise<Payment> => {
  try {
    const response = await apiClient.post(`/api/billing/payments/${paymentId}/refund`, {
      amount,
      reason,
    });
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Submit insurance claim
 */
export const submitInsuranceClaim = async (data: {
  patient_id: string;
  invoice_id: string;
  insurance_provider: string;
  policy_number: string;
  services: InvoiceItem[];
}): Promise<InsuranceClaim> => {
  try {
    const response = await apiClient.post('/api/billing/insurance/claims', data);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get insurance claim
 */
export const getInsuranceClaim = async (claimId: string): Promise<InsuranceClaim> => {
  try {
    const response = await apiClient.get(`/api/billing/insurance/claims/${claimId}`);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get all insurance claims
 */
export const getAllInsuranceClaims = async (params?: {
  status?: string;
  patient_id?: string;
}): Promise<InsuranceClaim[]> => {
  try {
    const response = await apiClient.get('/api/billing/insurance/claims', { params });
    return response.data.claims || [];
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Update insurance claim status
 */
export const updateClaimStatus = async (
  claimId: string,
  status: string,
  approved_amount?: number,
  denial_reason?: string
): Promise<InsuranceClaim> => {
  try {
    const response = await apiClient.put(`/api/billing/insurance/claims/${claimId}/status`, {
      status,
      approved_amount,
      denial_reason,
    });
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Generate invoice PDF
 */
export const generateInvoicePDF = async (invoiceId: string): Promise<Blob> => {
  try {
    const response = await apiClient.get(`/api/billing/invoices/${invoiceId}/pdf`, {
      responseType: 'blob',
    });
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Send invoice by email
 */
export const sendInvoiceEmail = async (
  invoiceId: string,
  email?: string
): Promise<{ message: string }> => {
  try {
    const response = await apiClient.post(`/api/billing/invoices/${invoiceId}/send`, {
      email,
    });
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get billing summary
 */
export const getBillingSummary = async (params?: {
  date_from?: string;
  date_to?: string;
}): Promise<{
  total_billed: number;
  total_collected: number;
  total_pending: number;
  total_overdue: number;
}> => {
  try {
    const response = await apiClient.get('/api/billing/summary', { params });
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

export const billingAPI = {
  // Invoices
  getAllInvoices,
  getInvoiceById,
  createInvoice,
  updateInvoice,
  cancelInvoice,
  getPatientInvoices,
  getOverdueInvoices,
  generateInvoicePDF,
  sendInvoiceEmail,

  // Payments
  recordPayment,
  getPaymentById,
  getPaymentHistory,
  processRefund,

  // Insurance
  submitInsuranceClaim,
  getInsuranceClaim,
  getAllInsuranceClaims,
  updateClaimStatus,

  // Summary
  getBillingSummary,
};
