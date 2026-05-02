const API_URL = import.meta.env.VITE_API_URL;

export async function askProductQuestion(productId, question) {
  const res = await fetch(`${API_URL}/api/ai/qa`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ productId, question })
  });
  return res.json();
}

export async function getProductSummary(productId) {
  const res = await fetch(`${API_URL}/api/ai/summary/${productId}`);
  return res.json();
}

export async function smartSearch(query) {
  const res = await fetch(`${API_URL}/api/ai/search`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query })
  });
  return res.json();
}

export function parseGeminiFilters(filters) {
  try {
    let clean = filters.replace(/```json|```/g, '').trim();
    return JSON.parse(clean);
  } catch {
    return null;
  }
}

export async function getRecommendations({ interest, category, brand, priceRange, userId }) {
  const res = await fetch(`${API_URL}/api/ai/recommend`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ interest, category, brand, priceRange, userId })
  });
  return res.json();
}

export async function askChatbot(message, userId, previousProducts = []) {
  const res = await fetch(`${API_URL}/api/ai/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, userId, previousProducts })
  });
  return res.json();
}

export async function getDiscountCategories() {
  const res = await fetch(`${API_URL}/api/ai/discounts`);
  return res.json();
}

export async function getReviewSummary(productId) {
  const res = await fetch(`${API_URL}/api/ai/review-summary/${productId}`);
  return res.json();
}

export async function visionSearch(imageBase64) {
  const res = await fetch(`${API_URL}/api/ai/vision-search`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ imageBase64 })
  });
  const data = await res.json();
  return data.keywords;
}