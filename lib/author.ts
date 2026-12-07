/**
 * The person behind UntilFire, for bylines and the founder page.
 *
 * Only facts John has given go here; nothing is filled in from elsewhere.
 * Until name and bio are set, the byline and /about/founder show a clearly
 * marked placeholder on preview and local builds and nothing in production,
 * so a merge before the bio arrives cannot publish a stand-in.
 */
export const AUTHOR = {
  name: null as string | null,
  role: 'Founder, UntilFire',
  bio: null as string | null,
  /** Profile URLs John confirms are his, for schema.org sameAs. */
  links: [] as string[],
}

export const AUTHOR_PAGE = '/about/founder'

export const AUTHOR_NAME_PLACEHOLDER = '[Founder name: waiting on John]'
export const AUTHOR_BIO_PLACEHOLDER = '[Short bio: waiting on John. Only the details he gives go here.]'

export function authorReady() {
  return Boolean(AUTHOR.name && AUTHOR.bio)
}

/** Preview and local builds show the placeholder so the layout can be checked. */
export function showAuthorPlaceholder() {
  return process.env.VERCEL_ENV === 'preview' || process.env.NODE_ENV === 'development'
}

/** What a byline says until the founder's name is set: honest, not invented. */
export const AUTHOR_FALLBACK_LABEL = 'the UntilFire founder'

/**
 * schema.org author for Article / WebPage / SoftwareApplication JSON-LD.
 * A Person linking to the founder page once the name is set; until then the
 * organisation, because a nameless Person is not valid markup.
 */
export function authorSchema(siteUrl: string) {
  return authorReady()
    ? { '@type': 'Person', name: AUTHOR.name, jobTitle: 'Founder', url: `${siteUrl}${AUTHOR_PAGE}` }
    : { '@type': 'Organization', name: 'UntilFire', url: siteUrl }
}
