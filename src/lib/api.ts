// DL Schools Management System API Client
// Connects React frontend to Express / MongoDB backend

const isLocal = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
const defaultBaseUrl = isLocal ? 'http://localhost:5000/api/v1' : 'https://deeperlifesms.onrender.com/api/v1';
const envUrl = (import.meta as any).env?.VITE_API_URL || defaultBaseUrl;
let sanitizedUrl = envUrl.replace(/\/$/, '');
if (!sanitizedUrl.endsWith('/api/v1') && !sanitizedUrl.endsWith('/api')) {
    sanitizedUrl = `${sanitizedUrl}/api/v1`;
}
const API_BASE_URL = sanitizedUrl;

export async function fetchApi<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const token = localStorage.getItem('dl_access_token');

    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...(options.headers as Record<string, string>),
    };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            ...options,
            headers,
        });

        if (!response.ok) {
            const errData = await response.json().catch(() => ({ message: response.statusText }));
            const message = errData.message || `API Error ${response.status}`;

            if (response.status === 401 || response.status === 403) {
                localStorage.removeItem('dl_access_token');
                localStorage.removeItem('dl_user_profile');
                window.dispatchEvent(new CustomEvent('dl_auth_expired'));
            }

            throw new Error(message);
        }

        return await response.json();
    } catch (err: any) {
        console.error(`[SMS API Client] Request to ${endpoint} failed:`, err.message);
        throw err;
    }
}

// Dedicated Module API Wrappers
export const api = {
    // 1. Authentication
    auth: {
        login: (credentials: { email: string; password: string }) =>
            fetchApi<any>('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
        parentLogin: (data: { parentEmail?: string; parentCode?: string; password?: string; studentId?: string }) =>
            fetchApi<any>('/auth/parent-login', { method: 'POST', body: JSON.stringify(data) }),
        verify2FA: (data: { userId: string; otpCode: string }) =>
            fetchApi<any>('/auth/verify-2fa', { method: 'POST', body: JSON.stringify(data) }),
    },

    // 2. Multi-Branch Operations
    branches: {
        getAll: () => fetchApi<{ branches: any[] }>('/branches'),
        getOne: (id: string) => fetchApi<{ branch: any }>(`/branches/${id}`),
        create: (data: any) => fetchApi<any>('/branches', { method: 'POST', body: JSON.stringify(data) }),
        update: (id: string, data: any) => fetchApi<any>(`/branches/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
        updateStatus: (id: string, status: string) =>
            fetchApi<any>(`/branches/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
    },

    // 3. Admissions Portal
    admissions: {
        getAll: () => fetchApi<{ applications: any[] }>('/admissions'),
        submit: (data: any) => fetchApi<any>('/admissions', { method: 'POST', body: JSON.stringify(data) }),
        approve: (id: string, data?: any) => fetchApi<any>(`/admissions/${id}/approve`, { method: 'PATCH', body: data ? JSON.stringify(data) : undefined }),
        reject: (id: string, reason?: string) => fetchApi<any>(`/admissions/${id}/reject`, { method: 'PATCH', body: JSON.stringify({ reason }) }),
        schedule: (id: string, date: string) => fetchApi<any>(`/admissions/${id}/schedule`, { method: 'PATCH', body: JSON.stringify({ interviewDate: date }) }),
    },

    // 4. Students SIS
    students: {
        getAll: (params?: { branchId?: string; level?: string }) => {
            const query = new URLSearchParams(params as any).toString();
            return fetchApi<{ students: any[] }>(`/students?${query}`);
        },
        create: (data: any) => fetchApi<any>('/students', { method: 'POST', body: JSON.stringify(data) }),
        update: (id: string, data: any) => fetchApi<any>(`/students/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
        delete: (id: string) => fetchApi<any>(`/students/${id}`, { method: 'DELETE' }),
    },

    // 5. Finance & Invoicing
    finance: {
        getInvoices: (params?: { status?: string; studentId?: string }) => {
            const query = new URLSearchParams(params as any).toString();
            return fetchApi<{ invoices: any[] }>(`/finance/invoices?${query}`);
        },
        generateBatch: (data: { term: string; academicYear: string; amountGHS: number; level?: string }) =>
            fetchApi<any>('/finance/invoices/generate', { method: 'POST', body: JSON.stringify(data) }),
        recordPayment: (invoiceId: string, amount: number, method?: string) =>
            fetchApi<any>(`/finance/invoices/${invoiceId}/payment`, { method: 'POST', body: JSON.stringify({ amount, method }) }),
        getDebtors: () => fetchApi<any>('/finance/debtors'),

        // Fee Structures Configuration
        getFeeStructures: (params?: { level?: string; branchId?: string }) => {
            const query = new URLSearchParams(params as any).toString();
            return fetchApi<{ count: number; feeStructures: any[] }>(`/finance/fee-structures?${query}`);
        },
        saveFeeStructure: (data: any) =>
            fetchApi<any>('/finance/fee-structures', { method: 'POST', body: JSON.stringify(data) }),
        updateFeeStructure: (id: string, data: any) =>
            fetchApi<any>(`/finance/fee-structures/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
        deleteFeeStructure: (id: string) =>
            fetchApi<any>(`/finance/fee-structures/${id}`, { method: 'DELETE' }),
    },

    // 6. Academics & Grading
    academics: {
        getAssessments: (params?: { studentId?: string; subject?: string; term?: string }) => {
            const query = new URLSearchParams(params as any).toString();
            return fetchApi<{ assessments: any[] }>(`/academics/assessments?${query}`);
        },
        saveScore: (data: any) => fetchApi<any>('/academics/scores', { method: 'POST', body: JSON.stringify(data) }),
        getReportCard: (studentId: string) => fetchApi<any>(`/academics/report-card/${studentId}`),
    },

    // 7. Mobile Money & Card Payments
    payments: {
        initiate: (data: { invoiceId?: string; invoiceNo?: string; amountGHS: number; payerPhone: string; payerName?: string; paymentChannel?: string }) =>
            fetchApi<any>('/payments/initiate', { method: 'POST', body: JSON.stringify(data) }),
        getStatus: (referenceNo: string) => fetchApi<any>(`/payments/status/${referenceNo}`),
    },

    // 8. Audit Logs
    audit: {
        getLogs: () => fetchApi<{ logs: any[] }>('/audit/logs'),
        logAction: (data: { action: string; module: string; details: string; branchId?: string }) =>
            fetchApi<any>('/audit/logs', { method: 'POST', body: JSON.stringify(data) }),
        getBackup: () => fetchApi<any>('/audit/backup'),
    },

    // 9. HR & Staff Management
    hr: {
        getStaff: (params?: { branchId?: string; department?: string; status?: string }) => {
            const clean = new URLSearchParams();
            if (params) {
                Object.entries(params).forEach(([k, v]) => {
                    if (v && v !== 'ALL') clean.set(k, v);
                });
            }
            const query = clean.toString();
            return fetchApi<{ count: number; staff: any[] }>(query ? `/hr/staff?${query}` : '/hr/staff');
        },
        createStaff: (data: any) => fetchApi<any>('/hr/staff', { method: 'POST', body: JSON.stringify(data) }),
        updateStaff: (id: string, data: any) => fetchApi<any>(`/hr/staff/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
        deleteStaff: (id: string) => fetchApi<any>(`/hr/staff/${id}`, { method: 'DELETE' }),

        // Staff Leave Management
        getLeaveRequests: (params?: { status?: string; staffId?: string; branchId?: string; leaveType?: string }) => {
            const query = new URLSearchParams(params as any).toString();
            return fetchApi<{ count: number; leaveRequests: any[] }>(`/hr/leave?${query}`);
        },
        createLeaveRequest: (data: any) => fetchApi<any>('/hr/leave', { method: 'POST', body: JSON.stringify(data) }),
        approveLeave: (id: string, action: 'APPROVE' | 'ENDORSE' | 'REJECT', comment?: string, approvedBy?: string, role?: string, reliefStaffId?: string, reliefStaffName?: string) =>
            fetchApi<any>(`/hr/leave/${id}/approve`, { method: 'PATCH', body: JSON.stringify({ action, comment, approvedBy, role, reliefStaffId, reliefStaffName }) }),
        deleteLeaveRequest: (id: string) => fetchApi<any>(`/hr/leave/${id}`, { method: 'DELETE' }),

        // Staff Attendance
        getStaffAttendance: (params?: { date?: string; staffId?: string; branchId?: string; status?: string }) => {
            const query = new URLSearchParams(params as any).toString();
            return fetchApi<{ count: number; records: any[] }>(`/hr/staff-attendance?${query}`);
        },
        markStaffAttendanceBulk: (data: { date: string; records: any[]; markedBy: string }) =>
            fetchApi<any>('/hr/staff-attendance/bulk', { method: 'POST', body: JSON.stringify(data) }),
        clockIn: (data: { staffId: string; staffName: string; staffNo?: string; department?: string; branchId?: string; branchName?: string }) =>
            fetchApi<any>('/hr/staff-attendance/clock-in', { method: 'POST', body: JSON.stringify(data) }),
        clockOut: (data: { staffId: string }) =>
            fetchApi<any>('/hr/staff-attendance/clock-out', { method: 'POST', body: JSON.stringify(data) }),
        getStaffAttendanceSummary: (params?: { date?: string; branchId?: string }) => {
            const query = new URLSearchParams(params as any).toString();
            return fetchApi<any>(`/hr/staff-attendance/summary?${query}`);
        },

        // Staff Performance Appraisals
        getAppraisals: (params?: { staffId?: string; status?: string; branchId?: string; reviewPeriod?: string }) => {
            const query = new URLSearchParams(params as any).toString();
            return fetchApi<{ count: number; appraisals: any[] }>(`/hr/appraisals?${query}`);
        },
        createAppraisal: (data: any) => fetchApi<any>('/hr/appraisals', { method: 'POST', body: JSON.stringify(data) }),
        updateAppraisal: (id: string, data: any) =>
            fetchApi<any>(`/hr/appraisals/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    },

    // 10. Upload Service (Cloudinary Cloud Storage)
    upload: {
        getStatus: () => fetchApi<{ configured: boolean; provider: string; cloudName: string; instructions: string }>('/upload/status'),
        uploadImage: (image: string, folder?: string) =>
            fetchApi<{ success: boolean; url: string; publicId?: string; provider: string; message: string }>('/upload/image', {
                method: 'POST',
                body: JSON.stringify({ image, folder })
            }),
        uploadAvatar: (image: string) =>
            fetchApi<{ success: boolean; url: string; publicId?: string; provider: string; message: string }>('/upload/avatar', {
                method: 'POST',
                body: JSON.stringify({ image })
            }),
        uploadPassport: (image: string) =>
            fetchApi<{ success: boolean; url: string; publicId?: string; provider: string; message: string }>('/upload/passport', {
                method: 'POST',
                body: JSON.stringify({ image })
            }),
    },

    // 11. User Profile Management
    profile: {
        update: (data: { avatarUrl?: string; fullName?: string; phone?: string }) =>
            fetchApi<any>('/auth/profile', { method: 'POST', body: JSON.stringify(data) }),
    },

    // 12. Operations Hub (Library, Transport, Clinic, Gate Security)
    operations: {
        getStats: (branchId?: string) =>
            fetchApi<any>(`/operations/stats${branchId ? `?branchId=${branchId}` : ''}`),

        // Library
        getBooks: (params?: { branchId?: string; category?: string; search?: string }) => {
            const query = new URLSearchParams(params as any).toString();
            return fetchApi<{ count: number; books: any[] }>(`/operations/library/books?${query}`);
        },
        createBook: (data: any) =>
            fetchApi<any>('/operations/library/books', { method: 'POST', body: JSON.stringify(data) }),
        updateBook: (id: string, data: any) =>
            fetchApi<any>(`/operations/library/books/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
        deleteBook: (id: string) =>
            fetchApi<any>(`/operations/library/books/${id}`, { method: 'DELETE' }),
        getBorrowings: (params?: { status?: string; branchId?: string }) => {
            const query = new URLSearchParams(params as any).toString();
            return fetchApi<{ count: number; borrowings: any[] }>(`/operations/library/borrowings?${query}`);
        },
        borrowBook: (data: any) =>
            fetchApi<any>('/operations/library/borrow', { method: 'POST', body: JSON.stringify(data) }),
        returnBook: (borrowingId: string) =>
            fetchApi<any>(`/operations/library/return/${borrowingId}`, { method: 'PATCH' }),

        // Transport
        getRoutes: (params?: { branchId?: string; status?: string }) => {
            const query = new URLSearchParams(params as any).toString();
            return fetchApi<{ count: number; routes: any[] }>(`/operations/transport/routes?${query}`);
        },
        createRoute: (data: any) =>
            fetchApi<any>('/operations/transport/routes', { method: 'POST', body: JSON.stringify(data) }),
        updateRoute: (id: string, data: any) =>
            fetchApi<any>(`/operations/transport/routes/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
        deleteRoute: (id: string) =>
            fetchApi<any>(`/operations/transport/routes/${id}`, { method: 'DELETE' }),

        // Clinic
        getClinicVisits: (params?: { branchId?: string; studentId?: string; status?: string; date?: string }) => {
            const query = new URLSearchParams(params as any).toString();
            return fetchApi<{ count: number; visits: any[] }>(`/operations/clinic/visits?${query}`);
        },
        createClinicVisit: (data: any) =>
            fetchApi<any>('/operations/clinic/visits', { method: 'POST', body: JSON.stringify(data) }),
        updateClinicVisit: (id: string, data: any) =>
            fetchApi<any>(`/operations/clinic/visits/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
        getStudentMedicalHistory: (studentId: string) =>
            fetchApi<{ count: number; visits: any[] }>(`/operations/clinic/history/${studentId}`),

        // Gate Security
        getGatePasses: (params?: { branchId?: string; status?: string; date?: string }) => {
            const query = new URLSearchParams(params as any).toString();
            return fetchApi<{ count: number; passes: any[] }>(`/operations/gate/passes?${query}`);
        },
        createGatePass: (data: any) =>
            fetchApi<any>('/operations/gate/passes', { method: 'POST', body: JSON.stringify(data) }),
        checkoutVisitor: (id: string) =>
            fetchApi<any>(`/operations/gate/checkout/${id}`, { method: 'PATCH' }),
        denyVisitor: (id: string) =>
            fetchApi<any>(`/operations/gate/deny/${id}`, { method: 'PATCH' }),
    },

    // 13. Attendance Roll Call
    attendance: {
        getRecords: (params?: { date?: string; level?: string; branchId?: string; status?: string }) => {
            const query = new URLSearchParams(params as any).toString();
            return fetchApi<{ count: number; records: any[] }>(`/attendance?${query}`);
        },
        getClassList: (params?: { level?: string; classStream?: string; branchId?: string }) => {
            const query = new URLSearchParams(params as any).toString();
            return fetchApi<{ count: number; students: any[] }>(`/attendance/class-list?${query}`);
        },
        submitBulkRollCall: (data: { date: string; records: any[]; markedBy: string }) =>
            fetchApi<any>('/attendance/bulk', { method: 'POST', body: JSON.stringify(data) }),
        getSummary: (params?: { date?: string; branchId?: string }) => {
            const query = new URLSearchParams(params as any).toString();
            return fetchApi<any>(`/attendance/summary?${query}`);
        },
        getStudentHistory: (studentId: string) =>
            fetchApi<any>(`/attendance/student/${studentId}`),
    },

    // 14. Password Reset (Self-Service)
    passwordReset: {
        requestOtp: (email: string) =>
            fetchApi<any>('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),
        verifyOtp: (email: string, otpCode: string) =>
            fetchApi<any>('/auth/verify-reset-otp', { method: 'POST', body: JSON.stringify({ email, otpCode }) }),
        resetPassword: (email: string, resetToken: string, newPassword: string) =>
            fetchApi<any>('/auth/reset-password', { method: 'POST', body: JSON.stringify({ email, resetToken, newPassword }) }),
    },

    // 15. Timetable (enhanced)
    timetable: {
        getSlots: (params?: { classStream?: string; day?: string; teacherId?: string }) => {
            const query = new URLSearchParams(params as any).toString();
            return fetchApi<{ count: number; timetable: any[] }>(`/teachers/timetable?${query}`);
        },
        createSlot: (data: any) =>
            fetchApi<any>('/teachers/timetable', { method: 'POST', body: JSON.stringify(data) }),
        deleteSlot: (id: string) =>
            fetchApi<any>(`/teachers/timetable/${id}`, { method: 'DELETE' }),
        autoSchedule: (data: { classStream: string; branchId?: string; slots: any[] }) =>
            fetchApi<any>('/teachers/timetable/auto-schedule', { method: 'POST', body: JSON.stringify(data) }),
    },

    // Learning Resources
    resources: {
        getAll: (params?: { category?: string; subject?: string; teacherId?: string }) => {
            const query = new URLSearchParams(params as any).toString();
            return fetchApi<{ count: number; resources: any[] }>(`/academics/resources?${query}`);
        },
        create: (data: any) => fetchApi<any>('/academics/resources', { method: 'POST', body: JSON.stringify(data) }),
        delete: (id: string) => fetchApi<any>(`/academics/resources/${id}`, { method: 'DELETE' }),
    },

    // 16. Advanced Procurement & Accounting
    procurement: {
        getAccounts: () => fetchApi<{ count: number; accounts: any[] }>('/procurement/accounts'),
        getJournalEntries: () => fetchApi<{ count: number; journalEntries: any[] }>('/procurement/journal'),
        postJournalEntry: (data: any) => fetchApi<any>('/procurement/journal', { method: 'POST', body: JSON.stringify(data) }),
        getTrialBalance: () => fetchApi<any>('/procurement/trial-balance'),

        // POs
        getPurchaseOrders: (params?: { status?: string; supplierName?: string }) => {
            const query = new URLSearchParams(params as any).toString();
            return fetchApi<{ count: number; purchaseOrders: any[] }>(`/procurement/orders?${query}`);
        },
        createPurchaseOrder: (data: any) => fetchApi<any>('/procurement/orders', { method: 'POST', body: JSON.stringify(data) }),
        approvePurchaseOrderStep: (id: string, action: 'APPROVE' | 'REJECT', comment?: string) =>
            fetchApi<any>(`/procurement/orders/${id}/approve`, { method: 'POST', body: JSON.stringify({ action, comment }) }),

        // Supplier Quotes
        getSupplierQuotes: (params?: { rfqNumber?: string; status?: string }) => {
            const query = new URLSearchParams(params as any).toString();
            return fetchApi<{ count: number; supplierQuotes: any[] }>(`/procurement/quotes?${query}`);
        },
        createSupplierQuote: (data: any) => fetchApi<any>('/procurement/quotes', { method: 'POST', body: JSON.stringify(data) }),
        selectSupplierQuote: (id: string) => fetchApi<any>(`/procurement/quotes/${id}/select`, { method: 'POST' }),

        // GRN
        getGRNs: () => fetchApi<{ count: number; grnList: any[] }>('/procurement/grn'),
        createGRN: (data: any) => fetchApi<any>('/procurement/grn', { method: 'POST', body: JSON.stringify(data) }),

        // Bank Reconciliation
        getReconciliations: () => fetchApi<{ count: number; reconciliations: any[] }>('/procurement/reconciliations'),
        reconcileBankStatementCsv: (data: { bankName: string; accountNumber: string; statementDate?: string; statementBalanceGHS: number; bankTransactions: any[]; notes?: string }) =>
            fetchApi<any>('/procurement/reconciliation/reconcile-csv', { method: 'POST', body: JSON.stringify(data) }),
    },

    // 17. Student Leaves & Auto Attendance Register Sync
    studentLeaves: {
        getLeaves: (params?: { studentId?: string; classStream?: string; branchId?: string; status?: string }) => {
            const query = new URLSearchParams(params as any).toString();
            return fetchApi<{ count: number; leaves: any[] }>(`/student-leaves?${query}`);
        },
        submitRequest: (data: {
            studentId: string;
            studentName: string;
            admissionNo?: string;
            classStream?: string;
            level?: string;
            branchId?: string;
            parentName?: string;
            parentPhone?: string;
            reason: string;
            startDate: string;
            endDate: string;
            notes?: string;
        }) => fetchApi<any>('/student-leaves', { method: 'POST', body: JSON.stringify(data) }),
        updateStatus: (id: string, status: 'APPROVED' | 'REJECTED' | 'CANCELLED', approvedBy?: string, approverRole?: string) =>
            fetchApi<any>(`/student-leaves/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status, approvedBy, approverRole }) }),
    },
};




