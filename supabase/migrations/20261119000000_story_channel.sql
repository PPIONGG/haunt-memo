-- Optional YouTube Channel name for a Story (e.g. "The Ghost Radio").
-- Nullable on both Draft and Published Stories so existing rows and oEmbed failures remain valid.

alter table public.stories
  add column if not exists channel text check (channel is null or btrim(channel) <> '');

drop function if exists public.save_story(
  uuid, text, text, text, text, integer, date, text, text, public.story_status, text[], text[]
);

create function public.save_story(
  p_id uuid,
  p_youtube_id text,
  p_youtube_title text,
  p_display_title text,
  p_synopsis text,
  p_scare_level integer,
  p_broadcast_date date,
  p_province text,
  p_place text,
  p_status public.story_status,
  p_tags text[],
  p_storytellers text[],
  p_channel text default null
)
returns uuid
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_id uuid;
  v_channel text := nullif(btrim(p_channel), '');
begin
  perform require_curator();

  if p_id is null then
    insert into stories (
      youtube_id, youtube_title, display_title, synopsis, scare_level, broadcast_date, province, place, status, channel
    ) values (
      p_youtube_id, p_youtube_title, p_display_title, p_synopsis, p_scare_level, p_broadcast_date,
      p_province, p_place, p_status, v_channel
    )
    returning id into v_id;
  else
    update stories set
      youtube_id = p_youtube_id,
      youtube_title = p_youtube_title,
      display_title = p_display_title,
      synopsis = p_synopsis,
      scare_level = p_scare_level,
      broadcast_date = p_broadcast_date,
      province = p_province,
      place = p_place,
      status = p_status,
      channel = v_channel
    where id = p_id
    returning id into v_id;
    if v_id is null then
      raise exception 'Story % not found', p_id using errcode = 'P0002';
    end if;
  end if;

  insert into tags (name)
  select distinct on (lower(btrim(n))) btrim(n) from unnest(p_tags) as n where btrim(n) <> ''
  on conflict ((lower(btrim(name)))) do nothing;

  insert into storytellers (name)
  select distinct on (lower(btrim(n))) btrim(n) from unnest(p_storytellers) as n where btrim(n) <> ''
  on conflict ((lower(btrim(name)))) do nothing;

  delete from story_tags where story_id = v_id;
  insert into story_tags (story_id, tag_id)
  select v_id, t.id from tags t
  where lower(btrim(t.name)) in (select lower(btrim(n)) from unnest(p_tags) as n);

  delete from story_storytellers where story_id = v_id;
  insert into story_storytellers (story_id, storyteller_id)
  select v_id, s.id from storytellers s
  where lower(btrim(s.name)) in (select lower(btrim(n)) from unnest(p_storytellers) as n);

  return v_id;
end;
$$;

revoke execute on function public.save_story(
  uuid, text, text, text, text, integer, date, text, text, public.story_status, text[], text[], text
) from public;

grant execute on function public.save_story(
  uuid, text, text, text, text, integer, date, text, text, public.story_status, text[], text[], text
) to authenticated;
