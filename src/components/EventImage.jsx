import { useState } from 'react';
import { Image } from 'lucide-react';
import { getEventImageSources } from '../data/eventImages';

function EventImage({
  event,
  alt,
  className = '',
  loading = 'lazy',
}) {
  const [sourceIndex, setSourceIndex] = useState(0);
  const imageSources = getEventImageSources(event);

  if (sourceIndex >= imageSources.length) {
    return (
      <div className={`${className} event-image-fallback`} role="img" aria-label={alt}>
        <Image size={34} aria-hidden="true" />
      </div>
    );
  }

  return (
    <img
      className={className}
      src={imageSources[sourceIndex]}
      alt={alt}
      loading={loading}
      onError={() => setSourceIndex((currentIndex) => currentIndex + 1)}
    />
  );
}

export default EventImage;
