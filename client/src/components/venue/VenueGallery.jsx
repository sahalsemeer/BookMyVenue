import { useState } from 'react'
import { getVenueGalleryPhotos } from './venueGalleryUtils.js'

function GalleryPhoto({ photo, venueName, index }) {
  const [imageFailed, setImageFailed] = useState(false)

  return (
    <div className={`venue-gallery__photo${index === 0 ? ' venue-gallery__photo--main' : ''}`}>
      {photo && !imageFailed ? (
        <img
          src={photo}
          alt={`${venueName} photo ${index + 1}`}
          onError={() => setImageFailed(true)}
        />
      ) : (
        <div className="venue-gallery__fallback" role="img" aria-label="Venue photo unavailable">
          <span aria-hidden="true">BMV</span>
        </div>
      )}
    </div>
  )
}

function VenueGallery({ photos = [], venueName }) {
  const galleryPhotos = getVenueGalleryPhotos(photos)
  const photosToRender = galleryPhotos.length > 0 ? galleryPhotos : [null]
  const layoutCount = Math.max(galleryPhotos.length, 1)

  return (
    <div
      className={`venue-gallery venue-gallery--count-${layoutCount}`}
      role="group"
      aria-label={`${venueName} photos`}
    >
      {photosToRender.map((photo, index) => (
        <GalleryPhoto
          key={`${venueName}-${index}`}
          photo={photo}
          venueName={venueName}
          index={index}
        />
      ))}
    </div>
  )
}

export default VenueGallery
