import "server-only";
import type { VocabularyEntry } from "@/domain/gemini-draft";
import { requireCurator } from "@/lib/curator";

export async function getCuratorVocabulary(): Promise<{
  tags: VocabularyEntry[];
  storytellers: VocabularyEntry[];
  channels: string[];
}> {
  const { supabase } = await requireCurator();
  const [tags, storytellers, channels] = await Promise.all([
    supabase.from("tags").select("id, name").order("name"),
    supabase.from("storytellers").select("id, name").order("name"),
    supabase.from("stories").select("channel").not("channel", "is", null),
  ]);
  if (tags.error) throw tags.error;
  if (storytellers.error) throw storytellers.error;
  if (channels.error) throw channels.error;

  const uniqueChannels = [...new Set(channels.data.map((r) => r.channel).filter((c): c is string => Boolean(c)))].sort(
    (a, b) => a.localeCompare(b, "th"),
  );
  return { tags: tags.data, storytellers: storytellers.data, channels: uniqueChannels };
}
