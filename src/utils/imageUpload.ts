/**
 * Utility hỗ trợ chọn và nén ảnh từ thiết bị cá nhân (điện thoại, máy tính)
 * Tối ưu hóa kích thước phù hợp làm Avatar và lưu trữ an toàn trong LocalStorage.
 */
export const processDeviceImage = (
  file: File, 
  maxWidth: number = 360, 
  maxHeight: number = 360, 
  quality: number = 0.88
): Promise<string> => {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Tệp đã chọn không phải là hình ảnh hợp lệ (chấp nhận JPG, PNG, WEBP, GIF).'));
      return;
    }

    // Giới hạn dung lượng tệp gốc không vượt quá 20MB
    if (file.size > 20 * 1024 * 1024) {
      reject(new Error('Kích thước ảnh quá lớn (vui lòng chọn ảnh dưới 20MB).'));
      return;
    }

    const reader = new FileReader();

    reader.onload = (event) => {
      const result = event.target?.result as string;
      if (!result) {
        reject(new Error('Không thể đọc dữ liệu tệp hình ảnh.'));
        return;
      }

      const img = new Image();
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        // Tính toán tỉ lệ khung hình vuông (Avatar square crop hoặc fit)
        const minDim = Math.min(width, height);
        const cropX = (width - minDim) / 2;
        const cropY = (height - minDim) / 2;

        const targetDim = Math.min(minDim, maxWidth);

        const canvas = document.createElement('canvas');
        canvas.width = targetDim;
        canvas.height = targetDim;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }

        // Bật làm mịn ảnh
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        // Cắt vuông tâm ảnh (Center square crop) để avatar luôn cân đối
        ctx.drawImage(
          img,
          cropX, cropY, minDim, minDim,
          0, 0, targetDim, targetDim
        );

        // Xuất data URL chuẩn JPEG
        try {
          const compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
          resolve(compressedDataUrl);
        } catch {
          resolve(result);
        }
      };

      img.onerror = () => {
        resolve(result);
      };

      img.src = result;
    };

    reader.onerror = () => {
      reject(new Error('Đã xảy ra lỗi khi đọc tệp từ thiết bị của bạn.'));
    };

    reader.readAsDataURL(file);
  });
};

export interface ProcessedVerificationImage {
  base64: string;
  mimeType: string;
  previewUrl: string;
  fileName: string;
  sizeKB: number;
}

/**
 * Xử lý & nén ảnh tải lên từ máy để gửi AI kiểm chứng (giữ nguyên tỉ lệ gốc, không cắt vuông)
 * Đảm bảo chữ trong ảnh chụp màn hình rõ nét cho OCR và dung lượng tối ưu cho Serverless API.
 */
export const processVerificationImage = (
  file: File,
  maxDimension: number = 1024,
  quality: number = 0.80
): Promise<ProcessedVerificationImage> => {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Tệp đã chọn không phải hình ảnh hợp lệ (hỗ trợ JPG, PNG, WEBP, GIF).'));
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      reject(new Error('Kích thước ảnh quá lớn (vui lòng chọn ảnh dưới 15MB).'));
      return;
    }

    const reader = new FileReader();

    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (!dataUrl) {
        reject(new Error('Không thể đọc dữ liệu ảnh từ thiết bị.'));
        return;
      }

      const img = new Image();
      img.onload = () => {
        let { width, height } = img;

        if (width > maxDimension || height > maxDimension) {
          const ratio = Math.min(maxDimension / width, maxDimension / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          const fallbackBase64 = dataUrl.split(',')[1] || '';
          resolve({
            base64: fallbackBase64,
            mimeType: file.type || 'image/jpeg',
            previewUrl: dataUrl,
            fileName: file.name,
            sizeKB: Math.max(1, Math.round((fallbackBase64.length * 3) / 4 / 1024))
          });
          return;
        }

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, width, height);

        const outputMime = file.type === 'image/png' ? 'image/jpeg' : (file.type === 'image/webp' ? 'image/webp' : 'image/jpeg');
        let compressedDataUrl = dataUrl;
        try {
          compressedDataUrl = canvas.toDataURL(outputMime, quality);
        } catch {
          compressedDataUrl = dataUrl;
        }

        const commaIdx = compressedDataUrl.indexOf(',');
        const base64 = commaIdx !== -1 ? compressedDataUrl.slice(commaIdx + 1) : compressedDataUrl;
        const mimeMatch = compressedDataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,/);
        const resolvedMime = mimeMatch ? mimeMatch[1] : outputMime;
        const sizeKB = Math.max(1, Math.round((base64.length * 3) / 4 / 1024));

        resolve({
          base64,
          mimeType: resolvedMime,
          previewUrl: compressedDataUrl,
          fileName: file.name || 'uploaded-image.jpg',
          sizeKB
        });
      };

      img.onerror = () => {
        reject(new Error('Không thể giải mã hình ảnh này. Vui lòng thử ảnh khác (JPG/PNG/WEBP).'));
      };

      img.src = dataUrl;
    };

    reader.onerror = () => {
      reject(new Error('Đã xảy ra lỗi khi đọc tệp ảnh từ thiết bị của bạn.'));
    };

    reader.readAsDataURL(file);
  });
};
