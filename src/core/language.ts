// Countries go by the name they have at home, in their own script. Whoever points at one gets it in the language they read.
import own from './countries.json'

/** The language the visitor reads. All texts are in English so far. With a choice of languages this is what has to change; the names of the countries come along by themselves. */
export const language = 'en'

/** An ISO 3166 code: 'NO'. */
export type Country = keyof typeof own
const regions = new Intl.DisplayNames([language], { type: 'region' })
/** The name of a country in the language of the visitor, also of one that is not in countries.json. */
export const countryName = (code: string) => regions.of(code) ?? code
/** What a place calls itself: a country in its own words, and in all of them if it has more official languages. `lang` is there if it is only one. Every other place has one name. */
export function ownName({ name, code }: { name: string; code?: Country }): { text: string; lang?: string } {
  if (!code) return { text: name }
  const all = Object.entries(own[code])
  return { text: all.map(([, text]) => text).join(' · '), lang: all.length === 1 ? all[0][0] : undefined }
}
/** What some words in another language mean, in the language the visitor reads. Nothing if that is the language they are in. English helps those out who have no translation yet. */
export const meaning = (spoken: string, says: Record<string, string>): string | undefined => says[language] ?? (spoken === language ? undefined : says.en)
