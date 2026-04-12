require('dotenv').config();

const express = require('express');
const cors = require('cors');
const {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
} = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');

const app = express();

app.use(cors());
app.use(express.json());

const PORT = Number(process.env.PORT || 3000);
const REGION = process.env.AWS_REGION;
const BUCKET_NAME = process.env.S3_BUCKET_NAME;
const ACCESS_KEY_ID = process.env.AWS_ACCESS_KEY_ID;
const SECRET_ACCESS_KEY = process.env.AWS_SECRET_ACCESS_KEY;

if (!REGION || !BUCKET_NAME || !ACCESS_KEY_ID || !SECRET_ACCESS_KEY) {
  throw new Error('Missing required environment variables in .env');
}

const s3 = new S3Client({
  region: REGION,
  credentials: {
    accessKeyId: ACCESS_KEY_ID,
    secretAccessKey: SECRET_ACCESS_KEY,
  },
});

function sanitizeFileName(fileName) {
  return fileName.replace(/[^a-zA-Z0-9._-]/g, '_');
}

function validateImageContentType(contentType) {
  const allowed = ['image/jpeg', 'image/png', 'image/webp'];
  return allowed.includes(contentType);
}

app.get('/health', (req, res) => {
  res.status(200).json({
    ok: true,
    message: 'Backend is running',
    region: REGION,
    bucket: BUCKET_NAME,
  });
});

app.post('/generate-upload-url', async (req, res) => {
  try {
    const { fileName, contentType, userId } = req.body;

    if (!fileName || !contentType || !userId) {
      return res.status(400).json({
        error: 'fileName, contentType, and userId are required',
      });
    }

    if (!validateImageContentType(contentType)) {
      return res.status(400).json({
        error: 'Only image/jpeg, image/png, and image/webp are allowed',
      });
    }

    const safeFileName = sanitizeFileName(fileName);
    const key = `profilePhotos/${userId}/${Date.now()}-${safeFileName}`;

    const command = new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
      ContentType: contentType,
    });

    const uploadUrl = await getSignedUrl(s3, command, {
      expiresIn: 300,
    });

    return res.status(200).json({
      uploadUrl,
      key,
      expiresIn: 300,
    });
  } catch (error) {
    console.error('generate-upload-url error:', error);
    return res.status(500).json({
      error: 'Failed to generate upload URL',
    });
  }
});

app.post('/generate-download-url', async (req, res) => {
  try {
    const { key } = req.body;

    if (!key) {
      return res.status(400).json({
        error: 'key is required',
      });
    }

    const command = new GetObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
    });

    const downloadUrl = await getSignedUrl(s3, command, {
      expiresIn: 300,
    });

    return res.status(200).json({
      downloadUrl,
      key,
      expiresIn: 300,
    });
  } catch (error) {
    console.error('generate-download-url error:', error);
    return res.status(500).json({
      error: 'Failed to generate download URL',
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});