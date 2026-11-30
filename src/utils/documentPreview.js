const MIME_EXT = {
  'application/pdf': 'pdf',
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/gif': 'gif',
  'image/webp': 'webp',
  'text/plain': 'txt',
  'text/csv': 'csv',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx',
  'application/vnd.ms-excel': 'xls',
};

export const dataUriToBlob = (dataUri, mimeType) => {
  // Accept "data:<mime>;base64,<data>" or plain base64
  const base64 = dataUri.includes(',') ? dataUri.split(',')[1] : dataUri;
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);

  // Prefer the type stored in the DB over the one in the data URI prefix
  const type =
    mimeType || dataUri.match(/^data:([^;,]+)/)?.[1] || 'application/octet-stream';
  return new Blob([bytes], { type });
};

export const buildFileName = (baseName, mimeType) => {
  const ext = MIME_EXT[mimeType];
  return ext ? `${baseName}.${ext}` : baseName;
};

export const downloadBlob = (blob, fileName = 'document') => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
};

export const getPreviewKind = (mimeType = '', fileName = '') => {
  const mime = mimeType.toLowerCase();
  const ext = fileName.split('.').pop()?.toLowerCase();

  if (mime === 'application/pdf' || ext === 'pdf') return 'pdf';
  if (mime.startsWith('image/')) return 'image';
  if (mime.includes('wordprocessingml') || ext === 'docx') return 'docx';
  if (
    mime.includes('spreadsheetml') ||
    mime === 'application/vnd.ms-excel' ||
    mime === 'text/csv' ||
    ['xlsx', 'xls', 'csv'].includes(ext)
  )
    return 'sheet';
  if (mime.startsWith('text/') || ['txt', 'log', 'json', 'md'].includes(ext)) return 'text';
  return 'download';
};