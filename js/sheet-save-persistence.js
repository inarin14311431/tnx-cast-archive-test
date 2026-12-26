import { supabase } from "./supabase-client.js";
import { withRequestTimeout } from "./async-timeout.js?v=526a0b5a";
import { EXISTING_CAST_SAVE_TIMEOUT_MESSAGE, NEW_CAST_SAVE_TIMEOUT_MESSAGE } from "./sheet-error-message.js?v=4a9bf2bd";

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
    characterId ? EXISTING_CAST_SAVE_TIMEOUT_MESSAGE : NEW_CAST_SAVE_TIMEOUT_MESSAGE
  );

  if (error) throw error;
  if (!data?.id || !data?.public_id) throw new Error("保存結果を確認できませんでした。");
  return data;
}
