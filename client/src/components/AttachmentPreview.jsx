import React, { useState, useEffect } from 'react';
import { FileText, Download, Maximize2, X, ExternalLink, Image as ImageIcon } from 'lucide-react';

function isImageAttachment(fileUrl = '', fileName = '', fileType = '') {
  if (fileType && fileType.toLowerCase().startsWith('image/')) return true;
  const target = `${fileName} ${fileUrl}`.toLowerCase();
  return /\.(jpg|jpeg|png|webp|gif)(\?|#|$)/i.test(target);
}

function formatFileSize(bytes) {
  if (!bytes || Number.isNaN(Number(bytes))) return '';
  const size = Number(bytes);
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(2)} MB`;
}

export default function AttachmentPreview({
  fileUrl,
  fileName = 'Attachment',
  fileType = '',
  fileSize = null,
  label = null
}) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setLightboxOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen]);

  if (!fileUrl) return null;

  const isImage = !imgError && isImageAttachment(fileUrl, fileName, fileType);
  const sizeText = formatFileSize(fileSize);

  return (
    <>
      <div className="attachment-card">
        {label && <div className="attachment-label">{label}</div>}

        {isImage ? (
          <div className="attachment-image-wrap">
            <div
              className="attachment-thumb-box"
              onClick={() => setLightboxOpen(true)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setLightboxOpen(true);
                }
              }}
              title="Click to zoom image"
            >
              <img
                src={fileUrl}
                alt={fileName}
                className="attachment-thumb-img"
                onError={() => setImgError(true)}
              />
              <div className="attachment-thumb-overlay">
                <Maximize2 size={16} /> Click to Zoom
              </div>
            </div>

            <div className="attachment-meta-row">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', minWidth: 0 }}>
                <ImageIcon size={16} color="var(--primary-500)" style={{ flexShrink: 0 }} />
                <span className="attachment-filename" title={fileName}>{fileName}</span>
                {sizeText && <span className="attachment-size">({sizeText})</span>}
              </div>

              <div style={{ display: 'flex', gap: '0.4rem', flexShrink: 0 }}>
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  className="btn btn-secondary btn-sm"
                >
                  <Maximize2 size={14} /> Zoom
                </button>
                <a
                  href={fileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-secondary btn-sm"
                >
                  <Download size={14} /> Open
                </a>
              </div>
            </div>
          </div>
        ) : (
          <div className="attachment-file-row">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', minWidth: 0 }}>
              <FileText size={18} color="var(--primary-500)" style={{ flexShrink: 0 }} />
              <span className="attachment-filename" title={fileName}>{fileName}</span>
              {sizeText && <span className="attachment-size">({sizeText})</span>}
            </div>
            <a href={fileUrl} target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm">
              <ExternalLink size={14} /> Open File
            </a>
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox Modal */}
      {lightboxOpen && isImage && (
        <div
          className="lightbox-backdrop"
          onClick={() => setLightboxOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={fileName}
        >
          <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
            <div className="lightbox-header">
              <span style={{ fontWeight: 700, fontSize: '0.92rem', color: '#f8fafc', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {fileName}
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <a
                  href={fileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-secondary btn-sm"
                >
                  <ExternalLink size={14} /> Open Original
                </a>
                <button
                  type="button"
                  onClick={() => setLightboxOpen(false)}
                  className="lightbox-close-btn"
                  aria-label="Close preview"
                >
                  <X size={18} />
                </button>
              </div>
            </div>
            <div className="lightbox-img-stage">
              <img src={fileUrl} alt={fileName} className="lightbox-img" />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
