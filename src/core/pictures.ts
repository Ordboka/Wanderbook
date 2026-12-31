// The picture of a find in the Wanderbook: public/photos/<place path>/<id>.webp. Null if nobody has made one yet.
export const picture = (path: string, id: string) => new Promise<string | null>((done) => {
  const img = new Image(), src = `${import.meta.env.BASE_URL}photos/${path}/${id}.webp`
  img.onload = () => done(src)
  img.onerror = () => done(null)
  img.src = src
})
