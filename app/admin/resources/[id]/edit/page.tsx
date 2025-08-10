'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import styles from './page.module.css';

interface ResourceForm {
  title: string;
  description: string;
  type: string;
  file: File | null;
}

interface Resource {
  id: number;
  title: string;
  description: string;
  file_url: string;
  type: string;
  created_at: string;
  updated_at: string;
  file_size?: string;
  file_type?: string;
}

export default function EditResourcePage() {
  const router = useRouter();
  const params = useParams();
  const resourceId = params.id as string;
  
  const [formData, setFormData] = useState<ResourceForm>({
    title: '',
    description: '',
    type: 'PDF',
    file: null
  });
  const [currentResource, setCurrentResource] = useState<Resource | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchResource();
  }, [resourceId]);

  const fetchResource = async () => {
    try {
      // TODO: Replace with actual API call
      const mockResource: Resource = {
        id: parseInt(resourceId),
        title: "Patient Guide PDF",
        description: "Comprehensive guide for patients on how to use our platform",
        file_url: "/files/patient-guide.pdf",
        type: "PDF",
        created_at: "2024-01-15T10:00:00Z",
        updated_at: "2024-01-15T10:00:00Z",
        file_size: "2.5 MB",
        file_type: "application/pdf"
      };
      
      setCurrentResource(mockResource);
      setFormData({
        title: mockResource.title,
        description: mockResource.description,
        type: mockResource.type,
        file: null
      });
      setLoading(false);
    } catch (error) {
      console.error('Error fetching resource:', error);
      setError('Failed to load resource');
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setFormData(prev => ({
      ...prev,
      file
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.trim() || !formData.description.trim()) {
      setError('Please fill in all required fields');
      return;
    }

    setSaving(true);
    setError('');

    try {
      // TODO: Replace with actual API call
      // Create FormData for file upload (if new file is selected)
      const formDataToSend = new FormData();
      formDataToSend.append('title', formData.title);
      formDataToSend.append('description', formData.description);
      formDataToSend.append('type', formData.type);
      
      if (formData.file) {
        formDataToSend.append('file', formData.file);
      }

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Redirect to resources list
      router.push('/admin/resources');
    } catch (error) {
      console.error('Error updating resource:', error);
      setError('Failed to update resource. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const getFileIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'pdf':
        return '📄';
      case 'video':
        return '🎥';
      case 'document':
        return '📝';
      case 'image':
        return '🖼️';
      case 'audio':
        return '🎵';
      default:
        return '📁';
    }
  };

  if (loading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.loadingSpinner}></div>
        <p>Loading resource...</p>
      </div>
    );
  }

  if (!currentResource) {
    return (
      <div className={styles.errorContainer}>
        <h2>Resource not found</h2>
        <p>The resource you're looking for doesn't exist.</p>
        <Link href="/admin/resources" className={styles.backButton}>
          ← Back to Resources
        </Link>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.headerContent}>
          <h1>Edit Resource</h1>
          <p>Update resource information and file</p>
        </div>
        <Link href="/admin/resources" className={styles.backButton}>
          ← Back to Resources
        </Link>
      </div>

      <div className={styles.formContainer}>
        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.formGroup}>
            <label htmlFor="title">Resource Title *</label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              placeholder="Enter resource title"
              required
              className={styles.input}
            />
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="description">Description *</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Describe the resource"
              rows={4}
              required
              className={styles.textarea}
            />
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="type">Resource Type *</label>
            <select
              id="type"
              name="type"
              value={formData.type}
              onChange={handleInputChange}
              required
              className={styles.select}
            >
              <option value="PDF">PDF</option>
              <option value="Video">Video</option>
              <option value="Document">Document</option>
              <option value="Image">Image</option>
              <option value="Audio">Audio</option>
            </select>
          </div>

          <div className={styles.formGroup}>
            <label>Current File</label>
            <div className={styles.currentFile}>
              <div className={styles.fileIcon}>
                {getFileIcon(currentResource.type)}
              </div>
              <div className={styles.fileInfo}>
                <p className={styles.fileName}>{currentResource.file_url.split('/').pop()}</p>
                <p className={styles.fileSize}>{currentResource.file_size}</p>
                <p className={styles.fileType}>{currentResource.type}</p>
              </div>
            </div>
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="file">Replace File (Optional)</label>
            <div className={styles.fileUpload}>
              <input
                type="file"
                id="file"
                name="file"
                onChange={handleFileChange}
                className={styles.fileInput}
                accept=".pdf,.doc,.docx,.txt,.mp4,.avi,.mov,.jpg,.jpeg,.png,.gif,.mp3,.wav,.aac"
              />
              <div className={styles.fileUploadContent}>
                <div className={styles.fileIcon}>
                  {formData.file ? getFileIcon(formData.type) : '📁'}
                </div>
                <div className={styles.fileInfo}>
                  {formData.file ? (
                    <>
                      <p className={styles.fileName}>{formData.file.name}</p>
                                             <p className={styles.fileSize}>
                         {(formData.file.size / 1024 / 1024).toFixed(2)} MB
                       </p>
                    </>
                  ) : (
                    <>
                      <p className={styles.uploadText}>Click to upload new file (optional)</p>
                      <p className={styles.uploadSubtext}>
                        Leave empty to keep current file
                      </p>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          {error && (
            <div className={styles.errorMessage}>
              {error}
            </div>
          )}

          <div className={styles.formActions}>
            <Link href="/admin/resources" className={styles.cancelButton}>
              Cancel
            </Link>
            <button
              type="submit"
              disabled={saving}
              className={styles.submitButton}
            >
              {saving ? (
                <>
                  <div className={styles.spinner}></div>
                  Saving...
                </>
              ) : (
                'Update Resource'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
