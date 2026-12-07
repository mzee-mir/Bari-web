
type SEOProps = {
  title: string;
  description: string;
  path: string;
};

const SITE_URL = "https://www.bariweb.site";

export default function SEO({
  title,
  description,
  path,
}: SEOProps) {
  const canonicalUrl = `${SITE_URL}${path}`;

  return (
    <>
      <title>{title}</title>

      <meta name="description" content={description} />

      <link rel="canonical" href={canonicalUrl} />

      {/* Open Graph */}
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="Bari Web" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonicalUrl} />

      {/* Twitter / X */}
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
    </>
  );
}
