// Image upload: validation, Base64 data URL via FileReader, preview data.
export const ACCEPTED = ['image/png', 'image/jpeg'];
export const MAX_BYTES = 5_000_000; // keeps the Base64 string under the backend's 7,000,000-character limit

const readAsDataURL = file => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(new Error('The file could not be read.')); r.readAsDataURL(file); });
const decode = url => new Promise((res, rej) => { const i = new Image(); i.onload = () => res({ w: i.naturalWidth, h: i.naturalHeight }); i.onerror = () => rej(new Error('This file is not a valid image.')); i.src = url; });

export async function loadImage(file) {
  if (!file) throw new Error('No file selected.');
  if (!ACCEPTED.includes(file.type)) throw new Error('Unsupported file type. Please choose a PNG or JPEG image.');
  if (file.size > MAX_BYTES) throw new Error('This image is larger than 5 MB. Please choose a smaller file.');
  const dataUrl = await readAsDataURL(file);
  const { w, h } = await decode(dataUrl);
  return { name: file.name, type: file.type, size: file.size, w, h, dataUrl };
}
