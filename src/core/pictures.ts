// The picture of a find in the Wanderbook: public/photos/<place path>/<id>.webp. Null if nobody has made one yet.
// `small` is for a stamp: vite.config.ts makes those when the site is built, so `npm run dev` has only the large ones.
export const picture = (path: string, id: string, small = false) => new Promise<string | null>((done) => {
  const img = new Image(), src = `${import.meta.env.BASE_URL}${small && !import.meta.env.DEV ? 'stamps' : 'photos'}/${path}/${id}.webp`
  img.onload = () => done(src)
  img.onerror = () => done(null)
  img.src = src
})
