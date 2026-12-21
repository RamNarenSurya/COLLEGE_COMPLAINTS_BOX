const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { run, isPostgres } = require('../db');

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'application/pdf'
]);

const uploadDir = path.resolve(__dirname, '../uploads');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    if (ALLOWED_MIME_TYPES.has(file.mimetype)) {
      cb(null, true);
    } else {
      const err = new Error('Only JPG, PNG, WEBP, and PDF files are allowed.');
      err.statusCode = 400;
      cb(err);
    }
  }
});

function getSupabaseConfig() {
  const url = (process.env.SUPABASE_URL || '').trim().replace(/\/$/, '');
  const key = (process.env.SUPABASE_KEY || '').trim();
  const bucket = (process.env.SUPABASE_BUCKET || 'complaint-attachments').trim();

  const isPlaceholder =
    !url ||
    !key ||
    url.includes('your-project-id') ||
    key.includes('your-supabase') ||
    !/^https?:\/\//i.test(url);

  if (isPlaceholder) return null;
  return { url, key, bucket };
}

async function ensureSupabaseBucket(config) {
  try {
    await fetch(`${config.url}/storage/v1/bucket`, {
      method: 'POST',
      headers: {
        apikey: config.key,
        Authorization: `Bearer ${config.key}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        id: config.bucket,
        name: config.bucket,
        public: true
      })
    });
  } catch {
    // Ignore if bucket already exists or key lacks bucket-creation privilege
  }
}

async function uploadToSupabase(file, objectPath, config) {
  const endpoint = `${config.url}/storage/v1/object/${config.bucket}/${objectPath}`;
  const headers = {
    apikey: config.key,
    Authorization: `Bearer ${config.key}`,
    'Content-Type': file.mimetype,
    'x-upsert': 'true'
  };

  let response = await fetch(endpoint, {
    method: 'POST',
    headers,
    body: file.buffer
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    if (response.status === 404 || errText.toLowerCase().includes('bucket')) {
      await ensureSupabaseBucket(config);
      response = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: file.buffer
      });
    } else {
      throw new Error(`Supabase Storage HTTP ${response.status}: ${errText || response.statusText}`);
    }
  }

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`Supabase Storage HTTP ${response.status}: ${errText || response.statusText}`);
  }

  return `${config.url}/storage/v1/object/public/${config.bucket}/${objectPath}`;
}

/**
 * Persist an uploaded file permanently:
 * 1) Supabase Storage when real SUPABASE_URL & SUPABASE_KEY are configured
 * 2) PostgreSQL stored_files table when running on PostgreSQL without Supabase
 * 3) Local server/uploads/ disk in local SQLite dev
 */
async function saveUploadedFile(file, folder = 'complaints') {
  if (!file || !file.buffer) {
    throw new Error('No file buffer provided.');
  }

  const ext = path.extname(file.originalname || '') || '.bin';
  const uniqueName = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
  const safeFolder = String(folder || 'complaints').replace(/[^a-z0-9_-]/gi, '');
  const objectPath = `${safeFolder}/${uniqueName}`;

  const supabaseConfig = getSupabaseConfig();
  if (supabaseConfig) {
    try {
      const publicUrl = await uploadToSupabase(file, objectPath, supabaseConfig);
      return {
        fileUrl: publicUrl,
        storageProvider: 'supabase'
      };
    } catch (err) {
      console.warn('⚠️ [Supabase Storage] Upload failed, using durable fallback:', err.message);
    }
  }

  if (isPostgres()) {
    const storageKey = `${safeFolder}-${uniqueName}`;
    await run(
      `INSERT INTO stored_files (storage_key, file_name, mime_type, file_size, content_base64)
       VALUES (?, ?, ?, ?, ?)`,
      [
        storageKey,
        file.originalname || uniqueName,
        file.mimetype || 'application/octet-stream',
        file.size || file.buffer.length,
        file.buffer.toString('base64')
      ]
    );
    return {
      fileUrl: `/api/uploads/${storageKey}`,
      storageProvider: 'postgres'
    };
  }

  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }
  const localFilename = `${safeFolder}-${uniqueName}`;
  await fs.promises.writeFile(path.join(uploadDir, localFilename), file.buffer);

  return {
    fileUrl: `/uploads/${localFilename}`,
    storageProvider: 'local'
  };
}

module.exports = {
  upload,
  saveUploadedFile,
  getSupabaseConfig,
  ALLOWED_MIME_TYPES
};
