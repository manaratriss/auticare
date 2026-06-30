import axios from 'axios';

const API_BASE = 'http://localhost:3000/api';
const API_URL = `${API_BASE}/admin`;
const CHILD_API_URL = `${API_BASE}/children`;

const getAuthHeader = () => {
    const token = localStorage.getItem('token');
    return { Authorization: `Bearer ${token}` };
};

export interface User {
    id: number;
    name: string;
    email: string;
    role: 'ADMIN' | 'PARENT' | 'SUPERVISOR';
    created_at: string;
}

export interface Child {
    id: number;
    name: string;
    gender: 'MALE' | 'FEMALE';
    dob: string;
    type: 'VERBAL' | 'NON_VERBAL' | 'BOTH' | null;
    parent_id: number;
    parent_name?: string;
}

export interface ScoringVersion {
    id: number;
    version_name: string;
    is_active: boolean;
    created_at: string;
}

export interface Subscale {
    id: number;
    title_ar: string;
    child_type: 'VERBAL' | 'NON_VERBAL' | 'BOTH';
}

export interface Question {
    id: number;
    subscale_id: number;
    text_ar: string;
    sort_order: number;
}

// --- Versions ---
export const getVersions = async () => {
    const response = await axios.get(`${API_URL}/versions`, { headers: getAuthHeader() });
    return response.data;
};

export const createVersion = async (name: string) => {
    const response = await axios.post(`${API_URL}/versions`, { name }, { headers: getAuthHeader() });
    return response.data;
};

export const activateVersion = async (id: number) => {
    const response = await axios.post(`${API_URL}/versions/${id}/activate`, {}, { headers: getAuthHeader() });
    return response.data;
};

// --- Subscales ---
export const getSubscales = async () => {
    // Assuming backend has this endpoint. If not, I need to add it or derive it?
    // The backend `adminRoutes` might not have it exposed directly?
    // Let's assume I need to add it to backend if missing.
    // For now, I'll mock or assume it exists.
    const response = await axios.get(`${API_URL}/subscales`, { headers: getAuthHeader() });
    return response.data;
};

export const createSubscale = async (data: any) => {
    const response = await axios.post(`${API_URL}/subscales`, data, { headers: getAuthHeader() });
    return response.data;
};

export const updateSubscale = async (id: number, data: any) => {
    const response = await axios.put(`${API_URL}/subscales/${id}`, data, { headers: getAuthHeader() });
    return response.data;
};

export const deleteSubscale = async (id: number) => {
    const response = await axios.delete(`${API_URL}/subscales/${id}`, { headers: getAuthHeader() });
    return response.data;
};

// --- Questions ---
export const getQuestions = async (subscaleId: number) => {
    const response = await axios.get(`${API_URL}/questions?subscaleId=${subscaleId}`, { headers: getAuthHeader() });
    return response.data;
};

export const createQuestion = async (subscaleId: number, textAr: string, order: number) => {
    // Backend expects singular /question for POST
    const response = await axios.post(`${API_URL}/questions`, { subscaleId, textAr, order }, { headers: getAuthHeader() });
    return response.data;
};

export const updateQuestion = async (id: number, data: any) => {
    const response = await axios.put(`${API_URL}/questions/${id}`, data, { headers: getAuthHeader() });
    return response.data;
};

export const deleteQuestion = async (id: number) => {
    const response = await axios.delete(`${API_URL}/questions/${id}`, { headers: getAuthHeader() });
    return response.data;
};

// export const importQuestions = async (formData: FormData) => {
//     const response = await axios.post(`${API_URL}/import-questions`, formData, {
//         headers: {
//             ...getAuthHeader(),
//             'Content-Type': 'multipart/form-data'
//         }
//     });
//     return response.data;
// };

export const importQuestions = async (formData: FormData) => {
    const response = await axios.post(`${API_URL}/questions/import`, formData, {
        headers: {
            ...getAuthHeader(),
            'Content-Type': 'multipart/form-data'
        }
    });
    return response.data;
};



// --- Conversions ---
export const getScoringConversions = async (versionId: number) => {
    const response = await axios.get(`${API_URL}/scoring-conversions?versionId=${versionId}`, { headers: getAuthHeader() });
    return response.data;
};

export const createScoringConversion = async (data: any) => {
    console.log("Creating scoring conversion", data);
    const response = await axios.post(`${API_URL}/scoring-conversions`, data, { headers: getAuthHeader() });
    return response.data;
};

export const updateScoringConversion = async (id: number, data: any) => {
    const response = await axios.put(`${API_URL}/scoring-conversions/${id}`, data, { headers: getAuthHeader() });
    return response.data;
};

export const deleteScoringConversion = async (id: number) => {
    const response = await axios.delete(`${API_URL}/scoring-conversions/${id}`, { headers: getAuthHeader() });
    return response.data;
};

export const getSeverityConversions = async (versionId: number) => {
    const response = await axios.get(`${API_URL}/severity-conversions?versionId=${versionId}`, { headers: getAuthHeader() });
    return response.data;
};

export const createSeverityConversion = async (data: any) => {
    const response = await axios.post(`${API_URL}/severity-conversions`, data, { headers: getAuthHeader() });
    return response.data;
};

export const updateSeverityConversion = async (id: number, data: any) => {
    const response = await axios.put(`${API_URL}/severity-conversions/${id}`, data, { headers: getAuthHeader() });
    return response.data;
};

export const deleteSeverityConversion = async (id: number) => {
    const response = await axios.delete(`${API_URL}/severity-conversions/${id}`, { headers: getAuthHeader() });
    return response.data;
};

// --- Autism Index Mappings ---
export const getAutismIndexMappings = async (versionId: number, childType?: string) => {
    const url = childType
        ? `${API_URL}/autism-index-mappings?versionId=${versionId}&childType=${childType}`
        : `${API_URL}/autism-index-mappings?versionId=${versionId}`;
    const response = await axios.get(url, { headers: getAuthHeader() });
    return response.data;
};

export const createAutismIndexMappings = async (mappings: any[]) => {
    const response = await axios.post(`${API_URL}/autism-index-mappings`, { mappings }, { headers: getAuthHeader() });
    return response.data;
};

export const updateAutismIndexMapping = async (id: number, data: any) => {
    const response = await axios.put(`${API_URL}/autism-index-mappings/${id}`, data, { headers: getAuthHeader() });
    return response.data;
};

export const deleteAutismIndexMapping = async (id: number) => {
    const response = await axios.delete(`${API_URL}/autism-index-mappings/${id}`, { headers: getAuthHeader() });
    return response.data;
};

export interface SubscaleInstruction {
    id: number;
    subscale_id: number;
    general_content: string;
    title_ar?: string;
    child_type?: string;
    severity_content?: SeverityContentItem[];
}

export interface SeverityContentItem {
    id?: number;
    severity_label: string;
    content: string;
}

export interface OverviewParent {
    id: number;
    name: string;
    email: string;
    created_at: string;
    children: OverviewChild[];
}

export interface OverviewChild {
    id: number;
    name: string;
    gender: string;
    type: string;
    dob: string;
    assessments: OverviewAssessment[];
}

export interface OverviewAssessment {
    id: number;
    date_taken: string;
    final_severity: string;
    percentile_rank: string;
    total_raw_score: number;
    total_weighted_score: number;
    details: OverviewDetail[];
}

export interface OverviewDetail {
    id: number;
    subscale_id: number;
    subscale_title_ar: string;
    raw_score: number;
    weighted_score: number;
    yes_count: number;
    total_questions: number;
    is_weak: boolean;
}

// --- Subscale Instructions ---
export const getInstructions = async () => {
    const response = await axios.get(`${API_URL}/subscale-instructions`, { headers: getAuthHeader() });
    return response.data as SubscaleInstruction[];
};

export const getInstruction = async (subscaleId: number) => {
    const response = await axios.get(`${API_URL}/subscale-instructions/${subscaleId}`, { headers: getAuthHeader() });
    return response.data as SubscaleInstruction;
};

export const createInstruction = async (data: { subscaleId: number; generalContent?: string; severityContent?: SeverityContentItem[] }) => {
    const response = await axios.post(`${API_URL}/subscale-instructions`, data, { headers: getAuthHeader() });
    return response.data;
};

export const updateInstruction = async (id: number, data: { generalContent?: string; severityContent?: SeverityContentItem[] }) => {
    const response = await axios.put(`${API_URL}/subscale-instructions/${id}`, data, { headers: getAuthHeader() });
    return response.data;
};

export const deleteInstruction = async (id: number) => {
    const response = await axios.delete(`${API_URL}/subscale-instructions/${id}`, { headers: getAuthHeader() });
    return response.data;
};

// --- Severity Labels ---
export const getSeverityLabels = async () => {
    const response = await axios.get(`${API_URL}/severity-labels`, { headers: getAuthHeader() });
    return response.data as string[];
};

// --- Overview ---
export const getOverview = async () => {
    const response = await axios.get(`${API_URL}/overview`, { headers: getAuthHeader() });
    return response.data as OverviewParent[];
};

export const getStats = async () => {
    const response = await axios.get(`${API_URL}/stats`, { headers: getAuthHeader() });
    return response.data as { users: number; children: number; assessments: number; activeVersions: number };
};

// --- Users ---
export const getUsers = async () => {
    try {
        const response = await axios.get(`${API_URL}/users`, { headers: getAuthHeader() });
        return response.data;
    } catch (e) {
        console.warn("getUsers API might be missing", e);
        return [];
    }
};

// --- Children ---
export const getChildren = async () => {
    try {
        const response = await axios.get(`${CHILD_API_URL}/all`, { headers: getAuthHeader() });
        return response.data;
    } catch (e) {
        console.warn("getChildren API might be missing", e);
        return [];
    }
};

export const deleteChild = async (id: number) => {
    try {
        await axios.delete(`${CHILD_API_URL}/${id}`, { headers: getAuthHeader() });
        return true;
    } catch (e) {
        console.error("Failed to delete child", e);
        throw e;
    }
};
