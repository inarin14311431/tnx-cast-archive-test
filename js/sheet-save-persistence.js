import { supabase } from "./supabase-client.js";
import { withRequestTimeout } from "./async-timeout.js?v=526a0b5a";

const SAVE_RPC = "save_character_bundle_with_ofc";

export async function persistSheetBundle({
  characterId = null,
  character,
  skills,
  outfits
} = {}) {
  const { data, error } = await withRequestTimeout(
    supabase.rpc(SAVE_RPC, {
      p_character_id: characterId,
      p_character: character,
      p_skills: skills,
      p_outfits: Array.isArray(outfits) ? outfits : []
    }),
    "保存がタイムアウトしました。保存できたか不明なため、再読み込みして内容を確認してください。"
  );

  if (error) throw error;
  if (!data?.id || !data?.public_id) throw new Error("保存結果を確認できませんでした。");
  return data;
}
