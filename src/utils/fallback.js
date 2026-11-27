const EMOJI = { Cakes: '🍰', Cupcakes: '🧁', Cookies: '🍪', Donuts: '🍩', Brownies: '🍫', Pastries: '🥐' }

export const imageFallback = (category) =>
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600"><rect width="100%" height="100%" fill="#FDA2AC"/><text x="50%" y="52%" font-size="200" text-anchor="middle" dominant-baseline="middle">${EMOJI[category] || '🧁'}</text></svg>`,
  )
