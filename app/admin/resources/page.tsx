'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import styles from './page.module.css';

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

export default function ResourcesPage() {
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [resourceToDelete, setResourceToDelete] = useState<Resource | null>(null);

  useEffect(() => {
    fetchResources();
  }, []);

  const fetchResources = async () => {
    try {
      // TODO: Replace with actual API call
      const mockResources: Resource[] = [
        {
          id: 1,
          title: "Patient Guide PDF",
          description: "Comprehensive guide for patients on how to use our platform",
          file_url: "/files/patient-guide.pdf",
          type: "PDF",
          created_at: "2024-01-15T10:00:00Z",
          updated_at: "2024-01-15T10:00:00Z",
          file_size: "2.5 MB",
          file_type: "application/pdf"
        },
        {
          id: 2,
          title: "Healthcare Tips Video",
          description: "Video tutorial on best practices for healthcare providers",
          file_url: "/files/healthcare-tips.mp4",
          type: "Video",
          created_at: "2024-01-14T15:30:00Z",
          updated_at: "2024-01-14T15:30:00Z",
          file_size: "45.2 MB",
          file_type: "video/mp4"
        },
        {
          id: 3,
          title: "Medical Forms Template",
          description: "Standard templates for medical documentation",
          file_url: "/files/medical-forms.docx",
          type: "Document",
          created_at: "2024-01-13T09:15:00Z",
          updated_at: "2024-01-13T09:15:00Z",
          file_size: "1.8 MB",
          file_type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        }
      ];
      setResources(mockResources);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching resources:', error);
      setLoading(false);
    }
  };

  const handleDelete = (resource: Resource) => {
    setResourceToDelete(resource);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!resourceToDelete) return;
    
    try {
      // TODO: Replace with actual API call
      setResources(resources.filter(resource => resource.id !== resourceToDelete.id));
      setShowDeleteModal(false);
      setResourceToDelete(null);
    } catch (error) {
      console.error('Error deleting resource:', error);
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

  const getFileTypeColor = (type: string) => {
    switch (type.toLowerCase()) {
      case 'pdf':
        return '#dc2626';
      case 'video':
        return '#7c3aed';
      case 'document':
        return '#2563eb';
      case 'image':
        return '#059669';
      case 'audio':
        return '#ea580c';
      default:
        return '#6b7280';
    }
  };

  const filteredResources = resources.filter(resource => {
    const matchesSearch = resource.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         resource.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || resource.type.toLowerCase() === filterType.toLowerCase();
    
    return matchesSearch && matchesType;
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.loadingSpinner}></div>
        <p>Loading resources...</p>
      </div>
    );
  }

  return (
    <div className={styles.resourcesContainer}>
      <div className={styles.resourcesHeader}>
        <div className={styles.headerContent}>
          <h1>Resource Management</h1>
          <p>Upload, organize, and manage your digital resources</p>
        </div>
        <Link href="/admin/resources/new" className={styles.createButton}>
          <span>📤</span>
          Upload Resource
        </Link>
      </div>

      {/* Filters and Search */}
      <div className={styles.filtersSection}>
        <div className={styles.searchBox}>
          <input
            type="text"
            placeholder="Search resources..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={styles.searchInput}
          />
          <span className={styles.searchIcon}>🔍</span>
        </div>
        
        <div className={styles.typeFilter}>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className={styles.filterSelect}
          >
            <option value="all">All Types</option>
            <option value="pdf">PDF</option>
            <option value="video">Video</option>
            <option value="document">Document</option>
            <option value="image">Image</option>
            <option value="audio">Audio</option>
          </select>
        </div>
      </div>

      {/* Resources Grid */}
      <div className={styles.resourcesGrid}>
        {filteredResources.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>📁</div>
            <h3>No resources found</h3>
            <p>Upload your first resource to get started</p>
            <Link href="/admin/resources/new" className={styles.emptyButton}>
              Upload Resource
            </Link>
          </div>
        ) : (
          filteredResources.map(resource => (
            <div key={resource.id} className={styles.resourceCard}>
              <div className={styles.resourceHeader}>
                <div className={styles.resourceIcon} style={{ backgroundColor: getFileTypeColor(resource.type) + '20' }}>
                  <span style={{ color: getFileTypeColor(resource.type) }}>
                    {getFileIcon(resource.type)}
                  </span>
                </div>
                <div className={styles.resourceMeta}>
                  <span className={styles.resourceType} style={{ color: getFileTypeColor(resource.type) }}>
                    {resource.type}
                  </span>
                  <span className={styles.resourceSize}>
                    {resource.file_size}
                  </span>
                </div>
              </div>
              
              <div className={styles.resourceContent}>
                <h3>{resource.title}</h3>
                <p>{resource.description}</p>
                <div className={styles.resourceInfo}>
                  <span className={styles.resourceDate}>
                    📅 {formatDate(resource.created_at)}
                  </span>
                  <span className={styles.resourceUrl}>
                    🔗 {resource.file_url.split('/').pop()}
                  </span>
                </div>
              </div>
              
              <div className={styles.resourceActions}>
                <a 
                  href={resource.file_url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className={styles.downloadButton}
                >
                  📥 Download
                </a>
                <Link 
                  href={`/admin/resources/${resource.id}/edit`} 
                  className={styles.editButton}
                >
                  ✏️ Edit
                </Link>
                <button
                  onClick={() => handleDelete(resource)}
                  className={styles.deleteButton}
                >
                  🗑️ Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className={styles.modalOverlay} onClick={() => setShowDeleteModal(false)}>
          <div className={styles.modal} onClick={e => e.stopPropagation()}>
            <h3>Confirm Delete</h3>
            <p>Are you sure you want to delete "{resourceToDelete?.title}"? This action cannot be undone.</p>
            <div className={styles.modalActions}>
              <button
                onClick={() => setShowDeleteModal(false)}
                className={styles.cancelButton}
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className={styles.confirmDeleteButton}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
