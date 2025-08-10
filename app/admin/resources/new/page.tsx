'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import styles from './page.module.css';

interface ResourceForm {
  title: string;
  description: string;
  type: string;
  file: File | null;
}

export default function NewResourcePage() {
  const router = useRouter();
  const [formData, setFormData] = useState<ResourceForm>({
    title: '',
    description: '',
    type: 'PDF',
    file: null
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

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
    
    if (!formData.title.trim() || !formData.description.trim() || !formData.file) {
      setError('Please fill in all fields and select a file');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // TODO: Replace with actual API call
      // Create FormData for file upload
      const formDataToSend = new FormData();
      formDataToSend.append('title', formData.title);
      formDataToSend.append('description', formData.description);
      formDataToSend.append('type', formData.type);
      formDataToSend.append('file', formData.file);

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Redirect to resources list
      router.push('/admin/resources');
    } catch (error) {
      console.error('Error creating resource:', error);
      setError('Failed to create resource. Please try again.');
    } finally {
      setLoading(false);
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

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.headerContent}>
          <h1>Upload New Resource</h1>
          <p>Add a new resource to your library</p>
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
            <label htmlFor="file">File Upload *</label>
            <div className={styles.fileUpload}>
              <input
                type="file"
                id="file"
                name="file"
                onChange={handleFileChange}
                required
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
                      <p className={styles.uploadText}>Click to upload or drag and drop</p>
                      <p className={styles.uploadSubtext}>
                        PDF, DOC, MP4, JPG, MP3 up to 50MB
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
              disabled={loading}
              className={styles.submitButton}
            >
              {loading ? (
                <>
                  <div className={styles.spinner}></div>
                  Uploading...
                </>
              ) : (
                'Upload Resource'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
