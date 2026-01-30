export interface AITool {
  id: number;
  name: string;
  category: string;
  description: string;
  url: string;
  pricing: string;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface Category {
  category: string;
  count: number;
}

export interface Stats {
  total: number;
  verified: number;
  free: number;
}
