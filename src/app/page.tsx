import type { Metadata } from "next";
import { HomeSections } from "@/components/home-sections";
import { getPosts } from "@/lib/posts";
import { HOME_TITLE, pageOpenGraph, pageTwitter, serializeJsonLd, SITE_ALTERNATE_NAME, SITE_DESCRIPTION, SITE_NAME, SITE_URL, publisherOrganization } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: HOME_TITLE },
  description: SITE_DESCRIPTION,
  alternates: { canonical: `${SITE_URL}/` },
  openGraph: pageOpenGraph({ title: HOME_TITLE, description: SITE_DESCRIPTION, url: `${SITE_URL}/` }),
  twitter: pageTwitter({ title: HOME_TITLE, description: SITE_DESCRIPTION }),
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE_NAME,
  alternateName: SITE_ALTERNATE_NAME,
  url: `${SITE_URL}/`,
  description: SITE_DESCRIPTION,
  inLanguage: "ko-KR",
  publisher: publisherOrganization(),
};

export default function HomePage() {
  const posts = getPosts();

  return (
    <main className="flex-1 bg-[#f4f7fb]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(websiteJsonLd) }}
      />
      <HomeSections posts={posts} />
    </main>
  );
}
