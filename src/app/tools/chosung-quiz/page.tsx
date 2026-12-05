import { RedirectStub, redirectMetadata } from "@/components/redirect-stub";
import { CHOSUNG_HUB_PATH } from "@/lib/chosung-words";

export const metadata = redirectMetadata("초등 어휘력 초성 퀴즈 (새 주소로 이동)", CHOSUNG_HUB_PATH);

export default function LegacyChosungHubPage() {
  return <RedirectStub to={CHOSUNG_HUB_PATH} label="초등 어휘력 초성 퀴즈" />;
}
