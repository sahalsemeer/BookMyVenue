export function getVenueGalleryPhotos(photos) {
  return Array.isArray(photos) ? photos.slice(0, 5) : []
}
