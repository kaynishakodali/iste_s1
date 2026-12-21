const unsplashImage = (photoId) =>
  `https://images.unsplash.com/${photoId}?w=1200&q=80`;

export const EVENT_IMAGE_URLS = Object.freeze({
  symposium: unsplashImage('photo-1540575467063-178a50c2df87'),
  workshop: unsplashImage('photo-1524178232363-1fb2b075b655'),
  hackathon: unsplashImage('photo-1519389950473-47ba0277781c'),
  culturalNight: unsplashImage('photo-1492684223066-81342ee5ff30'),
  badminton: unsplashImage('photo-1626224583764-f87db24ac4ea'),
  pitchDay: unsplashImage('photo-1511578314322-379afb476865'),
  cybersecurity: unsplashImage('photo-1516321318423-f06f85e504b3'),
  designLab: unsplashImage('photo-1561070791-2526d30994b5'),
  photographyFest: unsplashImage('photo-1516035069371-29a1b244cc32'),
});

const categoryImageUrls = Object.freeze({
  Technical: EVENT_IMAGE_URLS.cybersecurity,
  Workshop: EVENT_IMAGE_URLS.workshop,
  Hackathon: EVENT_IMAGE_URLS.hackathon,
  Cultural: EVENT_IMAGE_URLS.culturalNight,
  Sports: EVENT_IMAGE_URLS.badminton,
  Entrepreneurship: EVENT_IMAGE_URLS.pitchDay,
});

export function getEventImageSources(event) {
  const primaryImage =
    typeof event?.imageUrl === 'string' && event.imageUrl.trim()
      ? event.imageUrl
      : null;
  const categoryImage = categoryImageUrls[event?.category];
  return [
    ...new Set(
      [primaryImage, categoryImage, EVENT_IMAGE_URLS.symposium].filter(Boolean)
    ),
  ];
}
