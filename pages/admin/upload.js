// pages/admin/upload.js
// File Upload — images, bulk ZIP, audio → Cloudinary

import { useState } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import { uploadImage, uploadBulkImages, uploadAudio, deleteUploadedFile } from '../../services/adminService';
// import styles from '../../styles/admin/Upload.module.css';

function UploadCard({ icon, title, desc, accept, onUpload, uploading, result, type }) {
  return (
    <div className={styles.uploadCard}>
      <div className={styles.cardHeader}>
        <span className={styles.cardIcon}>{icon}</span>
        <div>
          <div className={styles.cardTitle}>{title}</div>
          <div className={styles.cardDesc}>{desc}</div>
        </div>
      </div>
      <label className={`${styles.dropZone} ${uploading ? styles.uploading : ''}`}>
        {uploading ? (
          <><span className={styles.spinner} /> Uploading…</>
        ) : (
          <><span>📤 Choose {type} file</span><span className={styles.acceptHint}>{accept}</span></>
        )}
        <input type="file" accept={accept} onChange={e => e.target.files[0] && onUpload(e.target.files[0])} hidden disabled={uploading} />
      </label>
      {result && (
        <div className={styles.result}>
          {type === 'image' && result.imageUrl && (
            <div className={styles.imageResult}>
              <img src={result.imageUrl} alt="uploaded" className={styles.previewImg} />
              <div className={styles.urlBox}>
                <span className={styles.urlLabel}>Cloudinary URL</span>
                <input className={styles.urlInput} value={result.imageUrl} readOnly onClick={e => e.target.select()} />
                <button className={styles.copyBtn} onClick={() => navigator.clipboard.writeText(result.imageUrl)}>📋 Copy</button>
              </div>
            </div>
          )}
          {type === 'audio' && result.audioUrl && (
            <div className={styles.audioResult}>
              <audio controls src={result.audioUrl} className={styles.audioPlayer} />
              <input className={styles.urlInput} value={result.audioUrl} readOnly onClick={e => e.target.select()} />
              <button className={styles.copyBtn} onClick={() => navigator.clipboard.writeText(result.audioUrl)}>📋 Copy</button>
            </div>
          )}
          {type === 'bulk' && (
            <div className={styles.bulkResult}>
              <div className={styles.bulkStats}>
                <span className={styles.bulkOk}>{Object.values(result).filter(v => v !== 'UPLOAD_FAILED').length} uploaded</span>
                <span className={styles.bulkFail}>{Object.values(result).filter(v => v === 'UPLOAD_FAILED').length} failed</span>
              </div>
              <div className={styles.bulkMap}>
                {Object.entries(result).map(([name, url]) => (
                  <div key={name} className={`${styles.bulkRow} ${url === 'UPLOAD_FAILED' ? styles.bulkRowFail : ''}`}>
                    <span className={styles.bulkFileName}>{name}</span>
                    {url !== 'UPLOAD_FAILED' ? (
                      <button className={styles.copyBtn} onClick={() => navigator.clipboard.writeText(url)}>📋 Copy URL</button>
                    ) : (
                      <span className={styles.failTag}>FAILED</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function UploadPage() {
  const [imgUploading, setImgUploading] = useState(false);
  const [imgResult,    setImgResult]    = useState(null);
  const [bulkUploading,setBulkUploading]= useState(false);
  const [bulkResult,   setBulkResult]   = useState(null);
  const [audUploading, setAudUploading] = useState(false);
  const [audResult,    setAudResult]    = useState(null);

  const handleImageUpload = async (file) => {
    setImgUploading(true); setImgResult(null);
    try {
      const res = await uploadImage(file);
      setImgResult(res.data?.data);
    } catch (err) { alert('Upload failed: ' + (err.response?.data?.message || err.message)); }
    finally { setImgUploading(false); }
  };

  const handleBulkUpload = async (file) => {
    setBulkUploading(true); setBulkResult(null);
    try {
      const res = await uploadBulkImages(file);
      setBulkResult(res.data?.data);
    } catch (err) { alert('Bulk upload failed: ' + (err.response?.data?.message || err.message)); }
    finally { setBulkUploading(false); }
  };

  const handleAudioUpload = async (file) => {
    setAudUploading(true); setAudResult(null);
    try {
      const res = await uploadAudio(file);
      setAudResult(res.data?.data);
    } catch (err) { alert('Audio upload failed: ' + (err.response?.data?.message || err.message)); }
    finally { setAudUploading(false); }
  };

  return (
    <AdminLayout title="File Upload">
      <div className={styles.pageHeader}>
        <h2 className={styles.pageTitle}>File Upload</h2>
        <p className={styles.pageSub}>Upload images and audio to Cloudinary for use in questions</p>
      </div>
      <div className={styles.cards}>
        <UploadCard icon="🖼️" title="Single Image" desc="For image questions, MCQ images" accept="image/*" type="image"
          onUpload={handleImageUpload} uploading={imgUploading} result={imgResult} />
        <UploadCard icon="📦" title="Bulk Images (ZIP)" desc="Upload ZIP → get all Cloudinary URLs" accept=".zip" type="bulk"
          onUpload={handleBulkUpload} uploading={bulkUploading} result={bulkResult} />
        <UploadCard icon="🎵" title="Audio File" desc="For listening comprehension questions" accept="audio/*" type="audio"
          onUpload={handleAudioUpload} uploading={audUploading} result={audResult} />
      </div>
    </AdminLayout>
  );
}