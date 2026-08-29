export interface ImgBBUploadResponse {
  success: boolean;
  url?: string;
  thumbnailUrl?: string;
  deleteUrl?: string;
  error?: string;
}

export async function uploadImageToImgBB(file: File): Promise<ImgBBUploadResponse> {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
  if (!allowedTypes.includes(file.type)) {
    return {
      success: false,
      error: 'অনুগ্রহ করে JPG, JPEG, PNG অথবা WEBP ফরম্যাটের ছবি আপলোড করুন।',
    };
  }

  const maxSizeInBytes = 10 * 1024 * 1024; // 10MB
  if (file.size > maxSizeInBytes) {
    return {
      success: false,
      error: 'ছবির সাইজ সর্বোচ্চ 10MB হতে পারে।',
    };
  }

  // 1. First try secure server backend proxy
  try {
    const formData = new FormData();
    formData.append('image', file);

    const response = await fetch('/api/upload/imgbb', {
      method: 'POST',
      body: formData,
    });

    if (response.ok) {
      const data = await response.json();
      if (data.success && data.url) {
        return {
          success: true,
          url: data.url,
          thumbnailUrl: data.thumbnailUrl || data.url,
        };
      }
    }
  } catch (err) {
    console.warn('Backend ImgBB upload proxy skipped/fallback:', err);
  }

  // 2. Client-side fallback if server was not reachable or configured locally with direct data url
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      resolve({
        success: true,
        url: dataUrl,
        thumbnailUrl: dataUrl,
      });
    };
    reader.onerror = () => {
      resolve({
        success: false,
        error: 'ছবিটি প্রসেস করতে ব্যর্থ হয়েছে। পুনরায় চেষ্টা করুন।',
      });
    };
    reader.readAsDataURL(file);
  });
}
