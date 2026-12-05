import type { Metadata } from "next";
import Link from "next/link";
import { pageUrl } from "@/lib/paths";

/** 옮겨 간 페이지의 예전 주소에 남기는 안내 페이지 메타데이터. 검색엔진에는 새 주소를 대표 주소로 알려 준다. */
export function redirectMetadata(title: string, to: string): Metadata {
  return {
    title,
    alternates: { canonical: pageUrl(to) },
    robots: { index: false, follow: true },
  };
}

/** 정적 사이트라 서버 리디렉트를 못 쓰므로, meta refresh와 스크립트로 바로 새 주소로 보낸다. */
export function RedirectStub({ to, label }: { to: string; label: string }) {
  return (
    <main className="flex-1 bg-[#f4f7fb]">
      <meta httpEquiv="refresh" content={`0; url=${to}`} />
      <script dangerouslySetInnerHTML={{ __html: `location.replace(${JSON.stringify(to)} + location.search + location.hash);` }} />
      <div className="mx-auto w-full max-w-[640px] px-4 py-16 text-center">
        <p className="text-[15px] leading-7 text-[#5c6675]">이 페이지는 새 주소로 옮겼어요.</p>
        <Link href={to} className="mt-3 inline-block text-[16px] font-extrabold text-[#0b8ec8] underline-offset-2 hover:underline">
          {label}로 가기 →
        </Link>
      </div>
    </main>
  );
}
