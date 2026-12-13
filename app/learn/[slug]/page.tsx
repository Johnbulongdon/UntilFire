import Link from 'next/link'
import { notFound } from 'next/navigation'
import { cityLandingPages } from '@/lib/city-pages'
import styles from './Article.module.css'
import FireNumberQuick from './FireNumberQuick'
import { SITE_URL } from '@/lib/site'
import Byline, { Sources } from '@/app/components/Byline'
import { authorSchema } from '@/lib/author'
import { FOUR_PERCENT_RULE_SOURCES } from '@/lib/sources'
import {
  getLearnArticle,
  getLearnArticleMeta,
  getLearnStage,
  getRelatedArticles,
  learnArticles,
  learnStages,
} from '@/lib/learn'

type Props = {
  params: Promise<{ slug: string }>
}

// "2026-09-25" -> "September 25, 2026". A bare date is a calendar day, so read it in UTC.
function longDate(iso: string) {
  const d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(iso) ? `${iso}T00:00:00Z` : iso)
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString('en-US', { timeZone: 'UTC', month: 'long', day: 'numeric', year: 'numeric' })
}

export async function generateStaticParams() {
  return learnArticles.map((article) => ({ slug: article.slug }))
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params
  const article = getLearnArticle(slug)

  if (!article) {
    return {}
  }

  return {
    title: `${article.title} | UntilFire`,
    description: article.description,
    keywords: article.category + ', financial independence, FIRE, retire early',
    alternates: {
      canonical: `https://www.untilfire.com/learn/${article.slug}`,
    },
    openGraph: {
      title: article.title,
      description: article.description,
      type: 'article',
      publishedTime: article.publishedAt,
      ...(article.updatedAt ? { modifiedTime: article.updatedAt } : {}),
      url: `https://www.untilfire.com/learn/${article.slug}`,
      siteName: 'UntilFire',
      images: [{ url: `${SITE_URL}/opengraph-image`, width: 1200, height: 630 }],
    },
    twitter: {
      card: 'summary_large_image',
      title: article.title,
      description: article.description,
      images: [`${SITE_URL}/opengraph-image`],
    },
  }
}

/**
 * Three of the curated city guides under each article. Every article used to
 * show the first three (Austin, London, Singapore), so Shanghai and Dubai got
 * no links from Learn at all; Dubai ranks around position 10 with only three
 * internal links. Rotate by the article's place in the list, so each guide is
 * linked from a share of the articles and a given article always shows the
 * same three.
 */
function articleCityPages(slug: string) {
  const n = cityLandingPages.length
  const start = Math.max(0, learnArticles.findIndex((a) => a.slug === slug))
  return Array.from({ length: Math.min(3, n) }, (_, i) => cityLandingPages[(start + i) % n])
}

export default async function LearnArticlePage({ params }: Props) {
  const { slug } = await params
  const article = getLearnArticle(slug)

  if (!article) {
    notFound()
  }

  const articleMeta = getLearnArticleMeta(article)
  const primaryStage = getLearnStage(articleMeta.primaryStage)
  const relatedArticles = getRelatedArticles(article.slug, 3)
  const articleUrl = `${SITE_URL}/learn/${article.slug}`
  // Cite the research behind the 4% rule when the article leans on it.
  const usesFourPercentRule = article.body.some((node) => 'text' in node && /4% rule|Trinity|Bengen/i.test(node.text))
  const breadcrumbs = [
    { name: 'Home', href: '/' },
    { name: 'Learn', href: '/learn' },
    { name: primaryStage.label, href: `/learn/stages/${primaryStage.id}` },
    { name: article.title, href: `/learn/${article.slug}` },
  ]


  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@graph': [
              {
                '@type': 'Article',
                '@id': `${articleUrl}#article`,
                headline: article.title,
                description: article.description,
                datePublished: article.publishedAt,
                dateModified: article.updatedAt ?? article.publishedAt,
                author: authorSchema(SITE_URL),
                publisher: { '@type': 'Organization', name: 'UntilFire', url: SITE_URL },
                url: articleUrl,
                mainEntityOfPage: { '@id': articleUrl },
                image: `${SITE_URL}/opengraph-image`,
              },
              {
                '@type': 'WebPage',
                '@id': articleUrl,
                url: articleUrl,
                name: article.title,
                dateModified: article.updatedAt ?? article.publishedAt,
                breadcrumb: { '@id': `${articleUrl}#breadcrumb` },
                mainEntity: { '@id': `${articleUrl}#article` },
              },
              {
                '@type': 'BreadcrumbList',
                '@id': `${articleUrl}#breadcrumb`,
                itemListElement: breadcrumbs.map((crumb, index) => ({
                  '@type': 'ListItem', position: index + 1,
                  name: crumb.name, item: `${SITE_URL}${crumb.href}`,
                })),
              },
              // The visible FAQ at the end of the article and this share one list.
              ...(article.faqs?.length ? [{
                '@type': 'FAQPage',
                '@id': `${articleUrl}#faq`,
                mainEntity: article.faqs.map(({ question, answer }) => ({
                  '@type': 'Question', name: question,
                  acceptedAnswer: { '@type': 'Answer', text: answer },
                })),
              }] : []),
            ],
          }),
        }}
      />
    <main className={`uf-article-page ${styles.page}`}>
      <article className="uf-article-shell">
        <nav aria-label="Breadcrumb" className={styles.breadcrumbs}>
          <ol>
            {breadcrumbs.map((crumb, index) => (
              <li key={crumb.href}>
                {index > 0 && <span aria-hidden="true">/</span>}
                {index === breadcrumbs.length - 1
                  ? <span aria-current="page">{crumb.name}</span>
                  : <Link href={crumb.href}>{crumb.name}</Link>}
              </li>
            ))}
          </ol>
        </nav>
        <div className="uf-article-meta">
          <span>{primaryStage.label}</span>
          <span>{article.category}</span>
          <span>{article.readTime}</span>
          {/* updatedAt is set by hand when the article itself is revised, so
              this date only moves when the content does. */}
          <span>
            {article.updatedAt
              ? <>Last updated <time dateTime={article.updatedAt}>{longDate(article.updatedAt)}</time></>
              : <>Published <time dateTime={article.publishedAt}>{longDate(article.publishedAt)}</time></>}
          </span>
        </div>
        <h1>{article.title}</h1>
        <p className="uf-article-dek">{article.description}</p>
        <Byline />
        <div style={{ display: 'grid', gap: 16, marginBottom: 26 }}>
          <div
            style={{
              background: 'var(--uf-surface)',
              border: '1px solid var(--uf-border)',
              borderRadius: 18,
              padding: '18px 20px',
            }}
          >
            <div style={{ fontSize: 12, color: 'var(--uf-green)', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>
              Best for
            </div>
            <div style={{ fontSize: 16, color: 'var(--uf-ink)', fontWeight: 800, marginBottom: 8 }}>
              {primaryStage.label}
            </div>
            <div style={{ fontSize: 14, lineHeight: 1.75, color: 'var(--uf-ink-2)' }}>
              {primaryStage.whatMattersNow}
            </div>
          </div>
        </div>
        <div className="uf-article-body">
          {article.body.map((node, i) => {
            if (node.type === 'h2') return <h2 key={i}>{node.text}</h2>
            if (node.type === 'h3') return <h3 key={i} style={{ fontSize: 19, color: 'var(--uf-ink)', margin: '18px 0 8px', letterSpacing: '-0.01em' }}>{node.text}</h3>
            if (node.type === 'ul') return (
              <ul key={i} style={{ paddingLeft: 22, margin: '4px 0 16px', lineHeight: 1.75, color: 'var(--uf-ink-2)' }}>
                {node.items.map((item, j) => <li key={j} style={{ marginBottom: 6 }}>{item}</li>)}
              </ul>
            )
            if (node.type === 'ol') return (
              <ol key={i} style={{ paddingLeft: 22, margin: '4px 0 16px', lineHeight: 1.75, color: 'var(--uf-ink-2)' }}>
                {node.items.map((item, j) => <li key={j} style={{ marginBottom: 6 }}>{item}</li>)}
              </ol>
            )
            if (node.type === 'fire-number') return <FireNumberQuick key={i} />
            return <p key={i}>{node.text}</p>
          })}
          {article.sources && article.sources.length > 0 && (
            <div>
              <h2>Sources</h2>
              <ul>
                {article.sources.map((source) => <li key={source.href}><a href={source.href}>{source.title}</a></li>)}
              </ul>
            </div>
          )}
          {article.faqs && article.faqs.length > 0 && (
            <>
              <h2>Common questions</h2>
              {article.faqs.map(({ question, answer }) => (
                <div key={question}>
                  <h3 style={{ fontSize: 19, color: 'var(--uf-ink)', margin: '18px 0 8px', letterSpacing: '-0.01em' }}>{question}</h3>
                  <p>{answer}</p>
                </div>
              ))}
            </>
          )}
        </div>
        <div style={{ marginTop: 40, paddingTop: 32, borderTop: '1px solid var(--uf-border)', display: 'grid', gap: 18 }}>
          <div>
            <div style={{ fontSize: 12, color: 'var(--uf-green)', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 12 }}>
              Related calculators
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(220px, 100%), 1fr))', gap: 12 }}>
              {articleMeta.relatedCalculators.map((calculator) => (
                <Link
                  key={calculator.href}
                  href={calculator.href}
                  style={{
                    textDecoration: 'none',
                    background: 'var(--uf-surface)',
                    border: '1px solid var(--uf-border)',
                    borderRadius: 16,
                    padding: '16px 18px',
                    fontWeight: 700,
                    color: 'var(--uf-green-900)',
                  }}
                >
                  {calculator.label}
                </Link>
              ))}
            </div>
          </div>

          {relatedArticles.length > 0 && (
            <div>
              <div style={{ fontSize: 12, color: 'var(--uf-green)', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 12 }}>
                Keep reading in this stage
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(220px, 100%), 1fr))', gap: 12 }}>
                {relatedArticles.map((related) => (
                  <Link
                    key={related.slug}
                    href={`/learn/${related.slug}`}
                    style={{
                      textDecoration: 'none',
                      background: 'var(--uf-card)',
                      border: '1px solid var(--uf-border)',
                      borderRadius: 16,
                      padding: '16px 18px',
                    }}
                  >
                    <div style={{ fontSize: 12, color: 'var(--uf-ink-2)', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>
                      {related.category}
                    </div>
                    <div style={{ fontSize: 17, color: 'var(--uf-ink)', fontWeight: 800, marginBottom: 6, letterSpacing: '-0.02em' }}>
                      {related.title}
                    </div>
                    <div style={{ fontSize: 14, lineHeight: 1.7, color: 'var(--uf-ink-2)' }}>
                      {related.description}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div>
            <div style={{ fontSize: 12, color: 'var(--uf-green)', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 12 }}>
              Switch stages
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {learnStages.map((stage) => (
                <Link
                  key={stage.id}
                  href={`/learn/stages/${stage.id}`}
                  style={{
                    textDecoration: 'none',
                    padding: '10px 14px',
                    borderRadius: 999,
                    border: stage.id === primaryStage.id ? '1px solid var(--uf-green)' : '1px solid var(--uf-border)',
                    background: stage.id === primaryStage.id ? 'var(--uf-green-50)' : 'var(--uf-card)',
                    color: stage.id === primaryStage.id ? 'var(--uf-ink)' : 'var(--uf-ink-2)',
                    fontSize: 13,
                    fontWeight: 700,
                  }}
                >
                  {stage.label}
                </Link>
              ))}
            </div>
          </div>

          <div>
          <p style={{ fontSize: 14, color: 'var(--uf-ink-2)', marginBottom: 16 }}>
            Ready to calculate your own FIRE number?
          </p>
          <Link
            href="/?source=learn-article"
            className={styles.primaryLink}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              padding: '12px 24px',
              background: 'var(--uf-green)',
              borderRadius: 12,
              textDecoration: 'none',
              fontWeight: 700,
              fontSize: 14,
            }}
          >
            Run the FIRE Calculator →
          </Link>
          </div>
        </div>
        <div style={{ marginTop: 28, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(220px, 100%), 1fr))', gap: 14 }}>
          {articleCityPages(slug).map((page) => (
            <Link
              key={page.slug}
              href={`/fire-number/${page.slug}`}
              style={{
                textDecoration: 'none',
                background: 'var(--uf-surface)',
                border: '1px solid var(--uf-border)',
                borderRadius: 16,
                padding: '18px 16px',
              }}
            >
              <div style={{ fontSize: 11, color: 'var(--uf-ink-2)', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>
                {page.keyword}
              </div>
              <div style={{ fontSize: 18, color: 'var(--uf-ink)', fontWeight: 800, marginBottom: 6 }}>
                {page.city.name}
              </div>
              <div style={{ fontSize: 14, lineHeight: 1.7, color: 'var(--uf-ink-2)' }}>
                Compare this article with a location-specific FIRE target page.
              </div>
            </Link>
          ))}
        </div>
        {usesFourPercentRule && <Sources keys={FOUR_PERCENT_RULE_SOURCES} />}
      </article>
    </main>
    </>
  )
}
