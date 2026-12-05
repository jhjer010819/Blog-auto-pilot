import { ToolIntroPage, toolIntroMetadata } from "@/components/tool-intro-page";

export const metadata = toolIntroMetadata("fieldtrip");

export default function Page() {
  return <ToolIntroPage toolId="fieldtrip" />;
}
