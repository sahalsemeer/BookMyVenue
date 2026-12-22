import assert from 'node:assert/strict'
import test from 'node:test'
import { getVenueGalleryPhotos } from './venueGalleryUtils.js'

test('keeps zero through five photos in their original order', () => {
  for (let count = 0; count <= 5; count += 1) {
    const photos = Array.from({ length: count }, (_, index) => `photo-${index + 1}`)
    assert.deepEqual(getVenueGalleryPhotos(photos), photos)
  }
})

test('limits the gallery to the first five photos', () => {
  const photos = Array.from({ length: 7 }, (_, index) => `photo-${index + 1}`)
  assert.deepEqual(getVenueGalleryPhotos(photos), photos.slice(0, 5))
})

test('returns an empty gallery for a non-array photos value', () => {
  assert.deepEqual(getVenueGalleryPhotos(null), [])
})
