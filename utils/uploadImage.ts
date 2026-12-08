const MAX_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

export function validateImage(file: File) {
  if (!ALLOWED.includes(file.type)) throw new Error("Please choose a JPG, PNG, or WebP image.");
  if (file.size > MAX_SIZE) throw new Error("Image must be 5 MB or smaller.");
}

export async function uploadImage(file: File): Promise<string> {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const preset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

  if (!cloudName || !preset) throw new Error("Image uploads are not configured.");
  validateImage(file);

  const form = new FormData();
  form.append("file", file);
  form.append("upload_preset", preset);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, { method: "POST", body: form });
  if (!res.ok) throw new Error("Upload failed. Please try again.");

  const data = await res.json();
  return (data.secure_url as string).replace("/upload/", "/upload/f_auto,q_auto/");
}
