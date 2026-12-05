import { ToolIntroPage, toolIntroMetadata } from "@/components/tool-intro-page";

export const metadata = toolIntroMetadata("timetable");

export default function Page() {
  return <ToolIntroPage toolId="timetable" />;
}
