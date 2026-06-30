import axios from 'axios';

const API_BASE = 'http://localhost:3000/api';
const API_URL = `${API_BASE}/games`;

const getAuthHeader = () => {
    const token = localStorage.getItem('token');
    return { Authorization: `Bearer ${token}` };
};

export interface Game {
    id: number;
    name: string;
    description: string;
}

export interface GameCategory {
    id: number;
    game_id: number;
    name: string;
    description: string;
    repeat_count: number;
    mode: 'AUTO' | 'MANUAL';
    is_hidden: number | boolean;
}

export interface GameStage {
    id: number;
    category_id: number;
    name: string;
    sort_order: number;
}

export interface GameItem {
    id: number;
    category_id: number;
    image_url: string;
    stage_id: number | null;
}

export const getGames = async (): Promise<Game[]> => {
    const response = await axios.get(`${API_URL}`, { headers: getAuthHeader() });
    return response.data;
};

export const getCategories = async (gameId: number): Promise<GameCategory[]> => {
    const response = await axios.get(`${API_URL}/${gameId}/categories`, { headers: getAuthHeader() });
    return response.data;
};

// تم تعديل الرابط هنا ليتوافق مع app.use('/api/games', gameRoutes) في index.ts
export const getAllCategoriesForAdmin = async (): Promise<GameCategory[]> => {
    const response = await axios.get(`${API_URL}/categories/admin/all`, { headers: getAuthHeader() });
    return response.data;
};

export const createCategory = async (gameId: number, name: string, description: string, repeatCount: number, mode: 'AUTO' | 'MANUAL' = 'AUTO', isHidden: boolean = false): Promise<GameCategory> => {
    const response = await axios.post(`${API_URL}/categories`, { gameId, name, description, repeatCount, mode, isHidden }, { headers: getAuthHeader() });
    return response.data;
};

export const updateCategory = async (id: number, name: string, description: string, repeatCount: number, mode: 'AUTO' | 'MANUAL', isHidden: boolean): Promise<void> => {
    await axios.put(`${API_URL}/categories/${id}`, { name, description, repeatCount, mode, isHidden }, { headers: getAuthHeader() });
};

export const deleteCategory = async (id: number): Promise<void> => {
    await axios.delete(`${API_URL}/categories/${id}`, { headers: getAuthHeader() });
};

// --- Stages ---

export const getStages = async (categoryId: number): Promise<GameStage[]> => {
    const response = await axios.get(`${API_URL}/categories/${categoryId}/stages`, { headers: getAuthHeader() });
    return response.data;
};

export const createStage = async (categoryId: number, name: string, sortOrder: number = 0): Promise<GameStage> => {
    const response = await axios.post(`${API_URL}/stages`, { categoryId, name, sortOrder }, { headers: getAuthHeader() });
    return response.data;
};

export const deleteStage = async (id: number): Promise<void> => {
    await axios.delete(`${API_URL}/stages/${id}`, { headers: getAuthHeader() });
};

// --- Items ---

export const getGameItems = async (categoryId: number): Promise<GameItem[]> => {
    const response = await axios.get(`${API_URL}/categories/${categoryId}/items`, { headers: getAuthHeader() });
    return response.data;
};

export const uploadGameItem = async (categoryId: number, file: File, stageId: number | null = null): Promise<GameItem> => {
    const formData = new FormData();
    formData.append('categoryId', categoryId.toString());
    formData.append('image', file);
    if (stageId) formData.append('stageId', stageId.toString());

    const response = await axios.post(`${API_URL}/items`, formData, {
        headers: {
            ...getAuthHeader(),
            'Content-Type': 'multipart/form-data'
        }
    });
    return response.data;
};

export const deleteGameItem = async (id: number): Promise<void> => {
    await axios.delete(`${API_URL}/items/${id}`, { headers: getAuthHeader() });
};