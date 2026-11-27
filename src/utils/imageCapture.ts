/**
 * Resizes and compresses an uploaded image File or video frame into a JPEG Data URL
 * suitable for fast AI Vision grading.
 */
export async function compressImageFileToDataUrl(
  file: File,
  maxDimension = 1400,
  quality = 0.85
): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Vui lòng chọn tệp hình ảnh (PNG, JPG, WEBP).');
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Không thể đọc dữ liệu ảnh.'));
      }
    };
    reader.onerror = () => reject(new Error('Lỗi khi đọc file ảnh.'));
    reader.readAsDataURL(file);
  });

  return await new Promise<string>((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const ratio = Math.min(1, maxDimension / Math.max(img.width, img.height));
      const targetW = Math.max(1, Math.round(img.width * ratio));
      const targetH = Math.max(1, Math.round(img.height * ratio));

      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(rawDataUrl);
        return;
      }
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, targetW, targetH);
      ctx.drawImage(img, 0, 0, targetW, targetH);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => reject(new Error('Ảnh bị lỗi hoặc không được trình duyệt hỗ trợ.'));
    img.src = rawDataUrl;
  });
}

export function captureVideoFrameToDataUrl(
  video: HTMLVideoElement,
  maxDimension = 1400,
  quality = 0.85
): string {
  const vw = video.videoWidth || 1280;
  const vh = video.videoHeight || 720;
  const ratio = Math.min(1, maxDimension / Math.max(vw, vh));
  const targetW = Math.max(1, Math.round(vw * ratio));
  const targetH = Math.max(1, Math.round(vh * ratio));

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Không thể khởi tạo bộ chụp ảnh từ camera.');
  }
  ctx.drawImage(video, 0, 0, targetW, targetH);
  return canvas.toDataURL('image/jpeg', quality);
}

export async function readFileAsDataUrl(file: File): Promise<string> {
  return await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('Không đọc được tệp.'));
    };
    reader.onerror = () => reject(new Error('Lỗi khi đọc tệp.'));
    reader.readAsDataURL(file);
  });
}
