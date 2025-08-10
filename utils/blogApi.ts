// utils/blogApi.ts

export interface Blog {
  id: number;
  title: string;
  slug: string;
  content: string;
  image: string | null;
  published: boolean;
  created_at: string;
  updated_at: string;
  author_id: number;
  tags: string[];
}

export interface BlogCreateData {
  title: string;
  content: string;
  image?: string;
  published?: boolean;
  tags?: string[];
}

export interface BlogUpdateData extends BlogCreateData {
  id: number;
}

export interface BlogListResponse {
  blogs: Blog[];
  metadata: {
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
}

export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}

// Base API URL
const API_BASE = '/api/blog';

// Generic fetch wrapper with error handling
async function apiRequest<T>(
  url: string, 
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  try {
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    const data = await response.json();

    if (!response.ok) {
      return { error: data.error || 'An error occurred' };
    }

    return { data };
  } catch (error) {
    return { error: 'Network error occurred' };
  }
}

// Blog CRUD Operations

// Get all blogs with pagination and filtering
export async function getBlogs(params: {
  page?: number;
  limit?: number;
  search?: string;
  status?: 'all' | 'published' | 'draft';
} = {}): Promise<ApiResponse<BlogListResponse>> {
  const searchParams = new URLSearchParams();
  
  if (params.page) searchParams.append('page', params.page.toString());
  if (params.limit) searchParams.append('limit', params.limit.toString());
  if (params.search) searchParams.append('search', params.search);
  if (params.status) searchParams.append('status', params.status);

  const url = `${API_BASE}?${searchParams.toString()}`;
  return apiRequest<BlogListResponse>(url);
}

// Get single blog by ID
export async function getBlog(id: number): Promise<ApiResponse<Blog>> {
  return apiRequest<Blog>(`${API_BASE}/${id}`);
}

// Create new blog
export async function createBlog(data: BlogCreateData): Promise<ApiResponse<Blog>> {
  return apiRequest<Blog>(API_BASE, {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

// Update blog
export async function updateBlog(id: number, data: BlogUpdateData): Promise<ApiResponse<Blog>> {
  return apiRequest<Blog>(`${API_BASE}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

// Delete blog
export async function deleteBlog(id: number): Promise<ApiResponse<{ message: string }>> {
  return apiRequest<{ message: string }>(`${API_BASE}/${id}`, {
    method: 'DELETE',
  });
}

// Update blog published status
export async function updateBlogStatus(
  id: number, 
  published: boolean
): Promise<ApiResponse<{ message: string }>> {
  return apiRequest<{ message: string }>(`${API_BASE}/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ published }),
  });
}

// Tag Operations

export interface Tag {
  id: number;
  name: string;
}

// Get all tags
export async function getTags(): Promise<ApiResponse<Tag[]>> {
  return apiRequest<Tag[]>(`${API_BASE}/tags`);
}

// Create new tag
export async function createTag(name: string): Promise<ApiResponse<Tag>> {
  return apiRequest<Tag>(`${API_BASE}/tags`, {
    method: 'POST',
    body: JSON.stringify({ name }),
  });
}

// Utility functions

// Generate slug from title
export function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}

// Format date for display
export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

// Parse tags string from database
export function parseTags(tagsString: string | null): string[] {
  if (!tagsString) return [];
  return tagsString.split(',').map(tag => tag.trim()).filter(tag => tag);
}
