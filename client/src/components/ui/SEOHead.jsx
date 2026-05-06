import { Helmet } from 'react-helmet-async';

const SEOHead = ({
  title,
  description,
  image,
  url,
  type = 'website',
  publishedAt,
  author,
  tags = [],
  noIndex = false,
}) => {
  const siteUrl = import.meta.env.VITE_SITE_URL || 'https://traveller-paradise.blog';
  const fullTitle = title ? `${title} | traveller-paradise` : 'traveller-paradise — Travel Stories & Guides';
  const fullDescription = description || 'Authentic travel stories, destination guides, weather tips, and places to discover from a soul who roams the world.';
  const fullImage = image || `${siteUrl}/og-default.jpg`;
  const fullUrl = url ? `${siteUrl}${url}` : siteUrl;

  return (
    <Helmet>
      {/* Primary */}
      <title>{fullTitle}</title>
      <meta name="description" content={fullDescription} />
      <link rel="canonical" href={fullUrl} />
      {noIndex && <meta name="robots" content="noindex, nofollow" />}
      {tags.length > 0 && <meta name="keywords" content={tags.join(', ')} />}

      {/* Open Graph */}
      <meta property="og:site_name" content="traveller-paradise" />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={fullDescription} />
      <meta property="og:image" content={fullImage} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:url" content={fullUrl} />
      <meta property="og:type" content={type} />
      {publishedAt && <meta property="article:published_time" content={publishedAt} />}
      {author && <meta property="article:author" content={author} />}

      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={fullDescription} />
      <meta name="twitter:image" content={fullImage} />

      {/* JSON-LD Structured Data */}
      {type === 'article' && (
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BlogPosting',
            headline: title,
            description: fullDescription,
            image: fullImage,
            url: fullUrl,
            datePublished: publishedAt,
            author: { '@type': 'Person', name: author },
            publisher: {
              '@type': 'Organization',
              name: 'traveller-paradise',
              logo: { '@type': 'ImageObject', url: `${siteUrl}/logo.png` }
            }
          })}
        </script>
      )}
    </Helmet>
  );
};

export default SEOHead;
