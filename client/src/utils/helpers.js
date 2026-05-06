export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric'
  });
};

export const formatDateShort = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric'
  });
};

export const truncate = (str, n) =>
  str?.length > n ? str.slice(0, n - 1) + '…' : str;

export const postTypeLabels = {
  'travel-story': 'Travel Story',
  'weather-guide': 'Weather Guide',
  'places-to-chill': 'Places to Chill',
  'places-to-stay': 'Where to Stay',
  'things-to-do': 'Things to Do',
  'food-and-drink': 'Food & Drink',
  'travel-tips': 'Travel Tips',
};

export const postTypeColors = {
  'travel-story': '#C1502E',
  'weather-guide': '#0EA5E9',
  'places-to-chill': '#6B7C5C',
  'places-to-stay': '#8B5CF6',
  'things-to-do': '#F59E0B',
  'food-and-drink': '#EF4444',
  'travel-tips': '#D97706',
};

export const postTypeIcons = {
  'travel-story': '✈️',
  'weather-guide': '🌤️',
  'places-to-chill': '🌿',
  'places-to-stay': '🏨',
  'things-to-do': '🗺️',
  'food-and-drink': '🍜',
  'travel-tips': '💡',
};

export const buildSEO = ({ title, description, image, url, type = 'article' }) => ({
  title: title ? `${title} | traveller-paradise` : 'traveller-paradise — Travel Stories & Guides',
  description: description || 'Authentic travel stories, destination guides, and tips from a soul who roams the world.',
  openGraph: {
    title,
    description,
    image: image || '/og-default.jpg',
    url,
    type,
  }
});
