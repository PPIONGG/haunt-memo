// Per-request: the page depends on the signed-in Curator.
export const instant = false;

import { CuratorStoryList, type CuratorStatusFilter } from "@/components/admin/story-list";
import { requireCurator } from "@/lib/curator";

export default async function AdminStoriesPage(props: PageProps<"/admin">) {
  const { supabase } = await requireCurator();
  const { status: rawStatus } = await props.searchParams;
  const initialStatus: CuratorStatusFilter =
    rawStatus === "draft" || rawStatus === "published" ? rawStatus : "all";

  const { data: stories, error } = await supabase
    .from("stories")
    .select("id, display_title, youtube_title, channel, status, added_at, broadcast_date, scare_level, storytellers(name)")
    .order("added_at", { ascending: false });
  if (error) throw error;

  return <CuratorStoryList stories={stories} initialStatus={initialStatus} />;
}
