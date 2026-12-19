// A timed-out save may have reached the DB, so these are shown as is, without the "既存データは変更されていません" prefix.
// A first save may already have created the cast, so it must not suggest a plain retry.
export const NEW_CAST_SAVE_TIMEOUT_MESSAGE = "保存がタイムアウトし、保存できたか不明です。キャスト一覧に作成されていないか確認してから保存し直してください。";
export const EXISTING_CAST_SAVE_TIMEOUT_MESSAGE = "保存がタイムアウトしました。保存できたか不明なため、再読み込みして内容を確認してください。";
const SAVE_TIMEOUT_MESSAGES = new Set([NEW_CAST_SAVE_TIMEOUT_MESSAGE, EXISTING_CAST_SAVE_TIMEOUT_MESSAGE]);

export function formatSheetPersistenceError(message = "", { operation = "save" } = {}) {
  const text = String(message || "");
  const isLoad = operation === "load";

  if (SAVE_TIMEOUT_MESSAGES.has(text)) return text;
  if (!isLoad && /save_character_bundle|PGRST202|Could not find the function/i.test(text)) {
    return "安全保存機能が未設定です。Supabaseで supabase/10_transactional_character_save.sql を実行してください。";
  }
  if (!isLoad && /characters_visibility_check/i.test(text)) {
    return "公開状態を保存できません。Supabaseの公開状態制約を更新してください。";
  }
  if (/row-level security|RLS|42501/i.test(text)) {
    return isLoad ? "読込権限がありません。ログイン状態を確認してください。" : "保存権限がありません。ログイン状態を確認してください。";
  }
  if (/schema cache/i.test(text)) {
    return "データベース項目を確認できません。Supabaseのスキーマを再読み込みしてください。";
  }
  if (/network|fetch/i.test(text)) {
    return isLoad
      ? "通信に失敗しました。ネットワーク接続を確認してください。"
      : "通信に失敗しました。既存データは変更されていません。ネットワーク接続を確認してください。";
  }
  if (isLoad) return text ? `読込に失敗しました：${text}` : "読込に失敗しました。";
  return text ? `保存に失敗しました。既存データは変更されていません：${text}` : "保存に失敗しました。既存データは変更されていません。";
}
