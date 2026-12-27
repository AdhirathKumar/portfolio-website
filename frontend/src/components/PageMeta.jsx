import { Helmet } from "react-helmet-async";

const SITE_NAME = "Adhirath Kumar Dasgupta";
const BASE_URL = "https://akdasgupta.in";
const DEFAULT_IMAGE = `${BASE_URL}/og-image.png`; // 1200×630, source in og/og-image.html
const DEFAULT_DESCRIPTION =
  "AI Systems Engineer specialising in LLM integrations, AI agents, and scalable backend systems. Based in Hyderabad, India.";

export default function PageMeta({
  title,
  description = DEFAULT_DESCRIPTION,
  path = "",
  type = "website",
  jsonLd = null,
  image = DEFAULT_IMAGE,
  noindex = false,
}) {
  const fullTitle = title ? `${title} — ${SITE_NAME}` : `${SITE_NAME} — AI Systems Engineer`;
  const url = `${BASE_URL}${path}`;

  return (
    <Helmet>
      {/* Primary */}
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta name="robots" content={noindex ? "noindex" : "index, follow, max-image-preview:large"} />
      {!noindex && <link rel="canonical" href={url} />}

      {/* Open Graph */}
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:type" content={type} />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:image" content={image} />

      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />

      {/* JSON-LD structured data */}
      {jsonLd && (
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      )}
    </Helmet>
  );
}
