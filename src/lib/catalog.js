export const categories = ["Cordas", "Teclas", "Percussão", "Áudio"];

export function validateProduct(input) {
  if (!input || typeof input !== "object") return null;

  const { name, category, label, image } = input;
  if (typeof name !== "string" || typeof label !== "string" || typeof image !== "string") return null;

  const product = { name: name.trim(), category, label: label.trim(), image: image.trim() };
  if (!product.name || product.name.length > 100 || !categories.includes(category) || !product.label || product.label.length > 120 || product.image.length > 2000) return null;

  try {
    if (new URL(product.image).protocol !== "https:") return null;
  } catch {
    return null;
  }

  return product;
}