export const categories = ["Cordas", "Teclas", "Percussão", "Áudio"];

export const exampleProducts = [
  { id: "exemplo-guitarras", name: "Guitarras", category: "Cordas", label: "Para criar seu som", image: "https://images.unsplash.com/photo-1550985616-10810253b84d?auto=format&fit=crop&w=800&q=85" },
  { id: "exemplo-violoes", name: "Violões", category: "Cordas", label: "Para acompanhar você", image: "https://images.unsplash.com/photo-1510915361894-db8b60106cb1?auto=format&fit=crop&w=800&q=85" },
  { id: "exemplo-teclados", name: "Teclados", category: "Teclas", label: "Novas possibilidades", image: "https://images.unsplash.com/photo-1520523839897-bd0b52f945a0?auto=format&fit=crop&w=800&q=85" },
  { id: "exemplo-baterias", name: "Baterias", category: "Percussão", label: "Sinta o ritmo", image: "https://images.unsplash.com/photo-1519892300165-cb5542fb47c7?auto=format&fit=crop&w=800&q=85" },
  { id: "exemplo-microfones", name: "Microfones", category: "Áudio", label: "Sua voz em destaque", image: "https://images.unsplash.com/photo-1590602847861-f357a9332bbc?auto=format&fit=crop&w=800&q=85" },
  { id: "exemplo-fones", name: "Fones de ouvido", category: "Áudio", label: "Ouça cada detalhe", image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=85" },
];

export function validateProduct(input) {
  if (!input || typeof input !== "object") return null;

  const { name, category, label, image, description = "" } = input;
  if (typeof name !== "string" || typeof label !== "string" || typeof image !== "string" || typeof description !== "string") return null;

  const product = { name: name.trim(), category, label: label.trim(), image: image.trim(), description: description.trim() };
  if (!product.name || product.name.length > 100 || !categories.includes(category) || !product.label || product.label.length > 120 || product.image.length > 2000 || product.description.length > 5000) return null;

  try {
    if (new URL(product.image).protocol !== "https:") return null;
  } catch {
    return null;
  }

  return product;
}