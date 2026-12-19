import { useQuery } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";

export type SiteContentRow<TContent = unknown> = {
  id: string;
  section_name: string;
  is_visible: boolean;
  content: TContent;
};

type SiteContentMap = Record<string, SiteContentRow>;

async function fetchAllSiteContent(): Promise<SiteContentMap> {
  const { data, error } = await supabase
    .from("site_content")
    .select("id, section_name, is_visible, content");

  if (error) throw error;

  const map: SiteContentMap = {};
  for (const row of data ?? []) {
    map[row.id] = row as SiteContentRow;
  }
  return map;
}

/**
 * Loads all rows from `site_content` in a single cached query.
 */
export function useAllContent() {
  return useQuery({
    queryKey: ["site_content_all"],
    queryFn: fetchAllSiteContent,
    staleTime: 60_000,
  });
}

/**
 * Public content reader for sections stored in `site_content`.
 * Shares the single `site_content_all` query cache across the app.
 */
export function useContent<TContent = Record<string, unknown>>(id: string) {
  return useQuery({
    queryKey: ["site_content_all"],
    queryFn: fetchAllSiteContent,
    select: (map) => (map[id] ?? null) as SiteContentRow<TContent> | null,
    staleTime: 60_000,
  });
}
