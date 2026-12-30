// Canonical origin for sitemap, canonical, and og:url.
// GitHub Pages CNAME stays blog.mymallow.cloud until the domain is moved.
export const SITE_URL = "https://mymallow.cloud";
export const SITE_NAME = "마이멜로";
export const SITE_ALTERNATE_NAME = "MyMallow";
export const SITE_DESCRIPTION =
  "체험학습 신청서·보고서 문장, 초등 시간표, 영단어·넌센스 퀴즈, 닌텐도 게임 추천, 입학·예방접종 계산기를 무료로 바로 써요. 부모를 위한 육아·교육 정보도 함께 모았습니다.";
/** 첫 화면 제목. ‘마이멜로’만으로는 검색에서 다른 이름과 겹쳐서, 무엇을 하는 곳인지 앞에 붙인다. */
export const HOME_TITLE = "초등 체험학습 보고서·시간표·퀴즈 무료 도구 · 마이멜로";
export const DEFAULT_OG_IMAGE = "/og-mymallow.png";
export const DEFAULT_OG_WIDTH = 1200;
export const DEFAULT_OG_HEIGHT = 630;
export const LOGO_IMAGE = "/logo.png";
export const LOGO_SIZE = 512;
export const AUTHOR = {
  name: "김제리",
  role: "15년 차 게임 기획자, 초등학생 아들을 키우는 워킹맘",
  path: "/about/",
};
export const ADSENSE_ACCOUNT = "ca-pub-5854572232694460";

export const defaultOgImage = {
  url: DEFAULT_OG_IMAGE,
  width: DEFAULT_OG_WIDTH,
  height: DEFAULT_OG_HEIGHT,
  alt: SITE_NAME,
};

export type OgImage = { url: string; width: number; height: number; alt: string };

/**
 * 페이지별 openGraph. 페이지에서 openGraph를 주면 레이아웃 값이 통째로 바뀌어
 * 이미지와 사이트 이름이 빠지므로, 늘 이 함수로 기본값을 채운다.
 */
export function pageOpenGraph({ image, ...og }: { title?: string; description?: string; url: string; image?: OgImage }) {
  return { type: "website" as const, locale: "ko_KR", siteName: SITE_NAME, images: [image ?? defaultOgImage], ...og };
}

/** 대표 이미지가 따로 있는 페이지의 트위터(엑스) 카드. */
export function pageTwitter({ title, description, image }: { title?: string; description?: string; image?: OgImage }) {
  const picked = image ?? defaultOgImage;
  return { card: "summary_large_image" as const, title, description, images: [{ url: picked.url, alt: picked.alt }] };
}

export function absoluteUrl(pathOrUrl: string) {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const path = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return `${SITE_URL}${path}`;
}

export function serializeJsonLd(data: unknown) {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

export function publisherOrganization() {
  return {
    "@type": "Organization",
    name: SITE_NAME,
    alternateName: SITE_ALTERNATE_NAME,
    url: `${SITE_URL}/`,
    logo: {
      "@type": "ImageObject",
      url: absoluteUrl(LOGO_IMAGE),
      width: LOGO_SIZE,
      height: LOGO_SIZE,
    },
  };
}
