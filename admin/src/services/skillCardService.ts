import axios from 'axios';
const API_URL = 'http://localhost:3000/api/skill-cards';
const authHeaders = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}` });
export const mediaUrl = (path: string) =>
  path.startsWith('http') ? path : `${import.meta.env.VITE_API_BASE_URL.replace(/\/api\/?$/, '')}${path}`;

export interface LinkedCategory {
  category_id: number;
  sort_order: number;
  name: string;
  description: string;
  repeat_count: number;
  mode: 'AUTO' | 'MANUAL';
  game_id: number;
  game_name: string;
}

export interface SkillCard {
  id: number;
  title_ar: string;
  description: string | null;
  image_url: string;
  audio_url: string;
  child_type: 'VERBAL' | 'NON_VERBAL' | 'BOTH';
  sequence_order: number;
  is_active: boolean;
  categories: LinkedCategory[];
}

export interface SkillCardInput {
  titleAr: string;
  description: string;
  childType: 'VERBAL' | 'NON_VERBAL' | 'BOTH';
  sequenceOrder: number;
  isActive: boolean;
  categoryIds: number[];
  image?: File | null;
  audio?: File | null;
}

export interface ChildSkillReport {
  child: { id: number; name: string; type: 'VERBAL' | 'NON_VERBAL' };
  cards: Array<{
    card_id: number;
    title_ar: string;
    image_url: string;
    description: string | null;
    audio_url: string;
    child_type: 'VERBAL' | 'NON_VERBAL' | 'BOTH';
    sequence_order: number;
    attempts: Array<{
      attempt_id: number;
      status: 'OPENED' | 'COMPLETED';
      opened_at: string;
      completed_at: string | null;
      duration_seconds: number | null;
      timing_warning_count: number;
      performance_percentage: number;
      performance_enhancement: number | null;
      games: Array<{
        category_id: number;
        game_name: string;
        name: string;
        completed_at: string | null;
        timing_warning_count: number;
      }>;
      recordings: Array<{ id: number; audio_url: string; created_at: string }>;
    }>;
  }>;
}

const toFormData = (input: SkillCardInput) => {
  const data = new FormData();
  data.append('titleAr', input.titleAr);
  data.append('description', input.description);
  data.append('childType', input.childType);
  data.append('sequenceOrder', String(input.sequenceOrder));
  data.append('isActive', String(input.isActive));
  data.append('categoryIds', JSON.stringify(input.categoryIds));
  if (input.image) data.append('image', input.image);
  if (input.audio) data.append('audio', input.audio);
  return data;
};

export const getCards = async (): Promise<SkillCard[]> => {
  const response = await axios.get(`${API_URL}/admin/cards`, { headers: authHeaders() });
  return response.data;
};

export const createCard = async (input: SkillCardInput) => {
  const response = await axios.post(`${API_URL}/admin/cards`, toFormData(input), {
    headers: { ...authHeaders(), 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

export const updateCard = async (id: number, input: SkillCardInput) => {
  const response = await axios.put(`${API_URL}/admin/cards/${id}`, toFormData(input), {
    headers: { ...authHeaders(), 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

export const deactivateCard = async (id: number) => {
  await axios.delete(`${API_URL}/admin/cards/${id}`, { headers: authHeaders() });
};

export const getChildReport = async (childId: number): Promise<ChildSkillReport> => {
  const response = await axios.get(`${API_URL}/admin/children/${childId}/report`, {
    headers: authHeaders(),
  });
  return response.data;
};
