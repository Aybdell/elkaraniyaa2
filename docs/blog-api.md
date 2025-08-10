# Blog API Documentation

This document describes the complete CRUD API for managing blogs in the Elkarania application.

## Base URL
```
/api/blog
```

## Authentication
All write operations (POST, PUT, DELETE, PATCH) require admin authentication via NextAuth session.

## Endpoints

### 1. Get All Blogs
**GET** `/api/blog`

Retrieves a paginated list of blogs with optional filtering and search.

#### Query Parameters
- `page` (optional): Page number (default: 1)
- `limit` (optional): Number of blogs per page (default: 10)
- `search` (optional): Search term for title and content
- `status` (optional): Filter by status - `all`, `published`, or `draft`

#### Example Request
```bash
GET /api/blog?page=1&limit=5&search=healthcare&status=published
```

#### Response
```json
{
  "blogs": [
    {
      "id": 1,
      "title": "Getting Started with Healthcare",
      "slug": "getting-started-with-healthcare",
      "content": "Learn how to get started...",
      "image": "/images/blog1.jpg",
      "published": true,
      "created_at": "2024-01-15T10:00:00Z",
      "updated_at": "2024-01-15T10:00:00Z",
      "author_id": 1,
      "tags": "Healthcare,Getting Started"
    }
  ],
  "metadata": {
    "total": 25,
    "page": 1,
    "limit": 5,
    "pages": 5
  }
}
```

### 2. Get Single Blog
**GET** `/api/blog/{id}`

Retrieves a single blog by ID.

#### Path Parameters
- `id`: Blog ID (integer)

#### Example Request
```bash
GET /api/blog/1
```

#### Response
```json
{
  "id": 1,
  "title": "Getting Started with Healthcare",
  "slug": "getting-started-with-healthcare",
  "content": "Learn how to get started...",
  "image": "/images/blog1.jpg",
  "published": true,
  "created_at": "2024-01-15T10:00:00Z",
  "updated_at": "2024-01-15T10:00:00Z",
  "author_id": 1,
  "tags": "Healthcare,Getting Started"
}
```

### 3. Create Blog
**POST** `/api/blog`

Creates a new blog post.

#### Request Body
```json
{
  "title": "New Blog Title",
  "content": "Blog content here...",
  "image": "/images/blog-image.jpg",
  "published": false,
  "tags": ["Healthcare", "Technology"]
}
```

#### Required Fields
- `title`: Blog title (string)
- `content`: Blog content (string)

#### Optional Fields
- `image`: Image URL (string)
- `published`: Publication status (boolean, default: false)
- `tags`: Array of tag names (string[])

#### Response
```json
{
  "id": 2,
  "title": "New Blog Title",
  "slug": "new-blog-title",
  "content": "Blog content here...",
  "image": "/images/blog-image.jpg",
  "published": false,
  "created_at": "2024-01-16T10:00:00Z",
  "updated_at": "2024-01-16T10:00:00Z",
  "author_id": 1,
  "tags": "Healthcare,Technology"
}
```

### 4. Update Blog
**PUT** `/api/blog/{id}`

Updates an existing blog post.

#### Path Parameters
- `id`: Blog ID (integer)

#### Request Body
```json
{
  "title": "Updated Blog Title",
  "content": "Updated blog content...",
  "image": "/images/updated-image.jpg",
  "published": true,
  "tags": ["Healthcare", "Technology", "Innovation"]
}
```

#### Response
```json
{
  "id": 2,
  "title": "Updated Blog Title",
  "slug": "updated-blog-title",
  "content": "Updated blog content...",
  "image": "/images/updated-image.jpg",
  "published": true,
  "created_at": "2024-01-16T10:00:00Z",
  "updated_at": "2024-01-16T11:00:00Z",
  "author_id": 1,
  "tags": "Healthcare,Technology,Innovation"
}
```

### 5. Delete Blog
**DELETE** `/api/blog/{id}`

Deletes a blog post and all associated tags.

#### Path Parameters
- `id`: Blog ID (integer)

#### Response
```json
{
  "message": "Blog deleted successfully"
}
```

### 6. Update Blog Status
**PATCH** `/api/blog/{id}`

Updates only the published status of a blog.

#### Path Parameters
- `id`: Blog ID (integer)

#### Request Body
```json
{
  "published": true
}
```

#### Response
```json
{
  "message": "Blog published successfully"
}
```

## Tag Management

### 1. Get All Tags
**GET** `/api/blog/tags`

Retrieves all available tags.

#### Response
```json
[
  {
    "id": 1,
    "name": "Healthcare"
  },
  {
    "id": 2,
    "name": "Technology"
  }
]
```

### 2. Create Tag
**POST** `/api/blog/tags`

Creates a new tag.

#### Request Body
```json
{
  "name": "New Tag"
}
```

#### Response
```json
{
  "id": 3,
  "name": "New Tag"
}
```

## Error Responses

All endpoints return consistent error responses:

### 400 Bad Request
```json
{
  "error": "Title and content are required"
}
```

### 401 Unauthorized
```json
{
  "error": "Unauthorized"
}
```

### 404 Not Found
```json
{
  "error": "Blog not found"
}
```

### 409 Conflict
```json
{
  "error": "A blog with this title already exists"
}
```

### 500 Internal Server Error
```json
{
  "error": "Failed to fetch blogs"
}
```

## Data Models

### Blog Object
```typescript
interface Blog {
  id: number;
  title: string;
  slug: string;
  content: string;
  image: string | null;
  published: boolean;
  created_at: string;
  updated_at: string;
  author_id: number;
  tags: string;
}
```

### Tag Object
```typescript
interface Tag {
  id: number;
  name: string;
}
```

## Features

- **Automatic Slug Generation**: Slugs are automatically generated from titles
- **Tag Management**: Automatic tag creation and linking
- **Pagination**: Built-in pagination support
- **Search**: Full-text search across title and content
- **Status Filtering**: Filter by published/draft status
- **Transaction Safety**: All multi-table operations use database transactions
- **Cascade Deletion**: Deleting a blog automatically removes associated tags
- **Input Validation**: Comprehensive validation for all inputs
- **Error Handling**: Detailed error messages and proper HTTP status codes

## Usage Examples

### Frontend Integration
```typescript
import { getBlogs, createBlog, updateBlog, deleteBlog } from '@/utils/blogApi';

// Get all blogs
const response = await getBlogs({ page: 1, limit: 10, status: 'published' });

// Create new blog
const newBlog = await createBlog({
  title: "My New Blog",
  content: "Blog content...",
  tags: ["Healthcare", "Technology"]
});

// Update blog
const updatedBlog = await updateBlog(1, {
  title: "Updated Title",
  content: "Updated content...",
  published: true
});

// Delete blog
await deleteBlog(1);
```

## Database Schema

The API works with the following database tables:
- `blogs`: Main blog data
- `tags`: Available tags
- `blog_tags`: Many-to-many relationship between blogs and tags
- `admins`: Admin users (for authentication)

## Security Considerations

- All write operations require admin authentication
- Input validation prevents SQL injection
- Proper error handling prevents information leakage
- Database transactions ensure data consistency
