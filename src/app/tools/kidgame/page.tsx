import { ToolIntroPage, toolIntroMetadata } from "@/components/tool-intro-page";

export const metadata = toolIntroMetadata("kidgame");

export default function Page() {
  return <ToolIntroPage toolId="kidgame" />;
}
