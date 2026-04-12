export type PresignedUploadResponse = {
  uploadUrl: string;
  fileUrl?: string;
  key: string;
  expiresIn?: number;
};

export type PresignedDownloadResponse = {
  downloadUrl: string;
  key: string;
  expiresIn?: number;
};

const API_BASE_URL = 'http://10.0.2.2:3000';

export async function getPresignedUploadUrl(params: {
  fileName: string;
  contentType: string;
  userId: string;
}): Promise<PresignedUploadResponse> {
  const response = await fetch(`${API_BASE_URL}/generate-upload-url`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(params),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Failed to get upload URL: ${text}`);
  }

  return response.json();
}

export async function getPresignedDownloadUrl(
  key: string
): Promise<PresignedDownloadResponse> {
  const response = await fetch(`${API_BASE_URL}/generate-download-url`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ key }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Failed to get download URL: ${text}`);
  }

  return response.json();
}

export async function uploadFileToS3(
  uploadUrl: string,
  localUri: string,
  contentType: string
): Promise<void> {
  const localResponse = await fetch(localUri);
  const blob = await localResponse.blob();

  const uploadResponse = await fetch(uploadUrl, {
    method: 'PUT',
    headers: {
      'Content-Type': contentType,
    },
    body: blob,
  });

  if (!uploadResponse.ok) {
    const text = await uploadResponse.text();
    throw new Error(`S3 upload failed: ${text}`);
  }
}