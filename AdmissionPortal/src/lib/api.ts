// DL Admission Portal API Client
// Connects to the same Express / MongoDB backend as the SMS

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
        const response = await fetch(`${API_BASE_URL}${endpoint}`, { ...options, headers });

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
        console.error(`[Portal API] Request to ${endpoint} failed:`, err.message);
        throw err;
    }
}

// Admission Portal API — Only endpoints relevant to admissions
export const api = {
    // Authentication
    auth: {
        login: (credentials: { email: string; password: string }) =>
            fetchApi<any>('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
        parentLogin: (data: { parentEmail?: string; parentCode?: string; password?: string; studentId?: string }) =>
            fetchApi<any>('/auth/parent-login', { method: 'POST', body: JSON.stringify(data) }),
    },

    // Branches
    branches: {
        getAll: () => fetchApi<{ branches: any[] }>('/branches'),
        getOne: (id: string) => fetchApi<{ branch: any }>(`/branches/${id}`),
    },

    // Admissions
    admissions: {
        getAll: () => fetchApi<{ applications: any[] }>('/admissions'),
        submit: (data: any) => fetchApi<any>('/admissions', { method: 'POST', body: JSON.stringify(data) }),
        approve: (id: string, data?: any) => fetchApi<any>(`/admissions/${id}/approve`, { method: 'PATCH', body: data ? JSON.stringify(data) : undefined }),
        reject: (id: string, reason?: string) => fetchApi<any>(`/admissions/${id}/reject`, { method: 'PATCH', body: JSON.stringify({ reason }) }),
        schedule: (id: string, date: string) => fetchApi<any>(`/admissions/${id}/schedule`, { method: 'PATCH', body: JSON.stringify({ interviewDate: date }) }),
    },

    // Payments
    payments: {
        initiate: (data: { invoiceId?: string; invoiceNo?: string; amountGHS: number; payerPhone: string; payerName?: string; paymentChannel?: string }) =>
            fetchApi<any>('/payments/initiate', { method: 'POST', body: JSON.stringify(data) }),
        getStatus: (referenceNo: string) => fetchApi<any>(`/payments/status/${referenceNo}`),
    },

    // Upload Service
    upload: {
        getStatus: () => fetchApi<{ configured: boolean; provider: string; cloudName: string; instructions: string }>('/upload/status'),
        uploadImage: (image: string, folder?: string) =>
            fetchApi<{ success: boolean; url: string; publicId?: string; provider: string; message: string }>('/upload/image', {
                method: 'POST', body: JSON.stringify({ image, folder })
            }),
        uploadPassport: (image: string) =>
            fetchApi<{ success: boolean; url: string; publicId?: string; provider: string; message: string }>('/upload/passport', {
                method: 'POST', body: JSON.stringify({ image })
            }),
    },
};

export const portalApi = api;

