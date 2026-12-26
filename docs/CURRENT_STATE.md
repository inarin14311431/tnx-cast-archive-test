# 現在地 / Current State

最終更新: 2026-12-23

AIや新規担当者が「何が完了済みで、何が途中か」を誤認しないためのスナップショット。時点情報
なので、作業再開時はGitHub上のmain/PR/branchを再確認すること。固定のSHAやPR番号はこの資料にだけ置く。

## 1. Runtime同期基準点

- 検証repo main: `f2184e5`(PR #803 マージ点, 2026-12-26。runtime の最後の変更。その後に資料だけの変更が入ることがある)。画面比較の基準ブランチ `visual-regression-baseline` は
  `5b7880d`(PR #788 マージ点)。豪華版の撮影は6つの画面枠の名前に揃えた4テーマ × 2幅 × 13状態の104枚(PR #606、範囲は
  `docs/ACT_SHOWCASE_LAYERS.md` §4.1)。これに各枠のパターン B の spec と画像(loading・trailer・title・ready・handout-assign・finale)、title のパターン C の spec と画像(4テーマ + 長いアクト名 × 2幅の10枚)と、
  構成の選択欄が増えるたびに撮り直した生成画面(PC幅)の画像を足している。それ以外の基準画像は `d550978`(PR #538 マージ点)のままで、
  Playwright 1.62.1 時代の基準(1.64 への更新は見送り。`docs/TESTING_STRATEGY.md` 第8節)。
- 本番repo main: `5889b25`(同期PR #307 マージ点, 2026-12-26)。検証 #803 までの runtime を同期済み。`js/`・`css-next/`・`config/`・`supabase/`・検証にある全HTML は、検証 `f2184e5` と本番 `5889b25` の同期対象で一致(2026-12-26 に、同期のたびに変わったファイルを確認。本番だけにある `dashboard/index.html` は対象外)。migration `20261223_act_ruler_participation.sql`・`20261223_act_ruler_players.sql` もrepoに入っており、実DBにも適用済み(下記DBの項)。
  直近の同期: #307(`5889b25`、検証 #803 C案のひな形のカメラの修正。AI向けマニュアルとテストは同期していない)、#306(`964cec5`、検証 #801 肖像の位置のエディタ反映とC案フィナーレの改良。テストは同期していない)、#305(検証 #800 C案「映画の予告編」のひな形)、#304(`ef8ee5b`、検証 #795〜#798 カスタム演出の拡張: エディタのUI整理、2段目と割り当て公開、キャスト一覧、起動ログと文章の演出、全6枠のひな形。テストは同期していない)、#303(`fc52d7c`、検証 #792 カスタムレイアウトのカメラワーク・移動・トランジション・文字アニメーション、#793 RL参加の経験点チケットのプレイヤー名とスタンダード版の目次の修正。テストは同期していないが、CIで落ちた KEY STYLE の E2E だけ検証の対策を反映した)、#302(`9fc2f80`、検証 #790 公開済みアクト紹介の編集でキャストのリンクが外れる不具合の修正)、#301(`1075a69`、検証 #787 アクト紹介の「RLとして参加」と経験点チケットPNGの欠けの修正。テストは同期していない)、#300(`68b7a50`、検証 #779〜#785 アクト紹介の「カスタム」パターンと自由配置エディタ `act-editor.html`。前提が変わった本番の既存テストは検証の版に揃え、`tests/e2e/test-suites.json` の triggerPaths にエディタとレイアウトのファイルを足した。新規テスト・E2E は同期していない)、#298(`9015efc5`、検証 #776 編集権限のないキャストの編集ページ(PC・モバイル)を開いたら閲覧ページへ移す)、#294(`01deb53`、検証 #761〜#769 転記まわり: URLの#で渡す転記ボタン、新規転記/更新転記、ペルソナ/キーの印、成長と装備補正の受け渡し、ハンドルの“”。同期で落ちた本番の既存の `audit-js-reachability`・`sheet-ability-calculation` テスト・E2E 2本(`direct-transfer`・`cast-view`)は検証の更新済み版に揃えた)、#293(`7a17ed7`、検証 #759 ライセンス本文の同梱)、#292(`b8753fa`、検証 #756 手動追加キャストのルビ)、#291(`2ce04aa`、検証 #754 公開中のアクト紹介からコピー)、#290(`88c440a`、検証 #752 予告ポスターの RL / WRITER の帯の色)、#289(`9e13058`、検証 #750 倉庫取込のハンドル欄)、#287(`4ca882e`、検証 #745 アクト履歴の参加枠の明示保存)、#286(`051efc5`、検証 #744 予告ポスターのタイトルの縁取り)、#285(`3b094ae`、検証 #743 SKD・OFC補完の初期値)、#284(`fc19515`、検証 #741 生成画面のキャスト行の EDIT/HANDOUT パネル)、#282(`24e2407`、検証 #735 title のパターン C「シネマスコープ」)。
  その前の同期: #281(`fb57b18`、検証 #733 権利表記の確定。コメントと `?v=` だけで挙動は変わらない)、#280(`6537d2d`、検証 #731 予告ポスターの権利表記を最下行の左右に置く)、#277(`d2f99d5`、検証 #728 予告ポスター画像の描画コアと #729 公開完了カードのポスター画面。#729 は #728 の上に作ってあるので2本まとめて同期した)、#276(`b873954`、検証 #727 フィナーレ B が演出中に下へ出る不具合の修正)、#275(`ea77ff1`、検証 #725 スキャン演出のスキップ)、#272(`30c94ff`、検証 #708〜#722: アクト紹介生成画面の作り直し5本と、
  公開結果のカード、ボタンの表記)、#271(`bcea57f`、検証 #703 まで: #692 finale の枠の表、#694 finale B「キービジュアル」、#698 finale B のゲストのカード、#703 loading B「起動ターミナル」)。#688 までは、それより前の同期(#268)で入っていた。
  各同期の前に、本番の対象ファイルが検証の直前の内容と一致することを実ファイルで確かめてからコピーしている(対象と同期元の SHA は
  本番の同期PRの本文に書く)。
- 本番の画面比較は、検証と同じくデスクトップとモバイルの2ジョブに分けた(本番 #269 の内容を #268 に取り込んだ。CI の設定は同期しない決まりの例外として、検証 #681・#682 に合わせた)。
- 本番は資料を持たない(2026-11-09、本番 #273 `aee62aa` で `docs/` を削除)。`docs/` は同期しない。本番の `AGENTS.md`・`CLAUDE.md` は検証repoへの案内だけ。#273 では runtime は変わっていない。
- 未同期のruntime: なし(#701・#702・#704〜#707・#723・#724・#726・#730・#732・#734 と、基準画像の #714・#716〜#720・#736〜#738・#770・#771 は資料と基準画像だけ、#772 は検証のCI設定だけ)。
- DB: migration `20261016_characters_updated_at_ignore_thumbnail.sql` は**適用済み**(2026-10-16、共有DB
  `koprmbkoftuuffslhsvt`)。`characters.updated_at` を、`image_thumbnail_url` だけが変わるUPDATEでは動かさない。
  適用後に、トリガー `characters_set_updated_at` が `characters_touch_updated_at()` を呼ぶ定義になっていること、
  トランザクション内で `image_thumbnail_url` だけを更新しても `updated_at` が変わらないこと(他の更新では変わること)を
  確認し、rollbackした。`supabase_migrations` の履歴テーブルには記録されていない(適用は `apply_migration` が
  タイムアウトしたため、同じDDLを `execute_sql` で個別に実行した。トリガーの付け替えだけは `drop trigger` の代わりに
  `create or replace trigger`。結果の定義は同じ)。ロールバックはmigration先頭のコメント。
- DB: migration `20261017_restore_snapshot_via_ofc_save.sql` は**適用済み**(2026-10-17、共有DB
  `koprmbkoftuuffslhsvt`)。`restore_character_snapshot` が `save_character_bundle_with_ofc` 経由になり、復元で
  `character_sheet_url` と `ofc_details` が戻る(`character_sheet_url` キーのない古いスナップショットは現在のURLを維持)。
  適用後に、関数が `save_character_bundle_with_ofc` を呼ぶ定義であること、`security invoker`・search_path・ACL
  (authenticated / service_role)が変わっていないことを確認した。`supabase_migrations` の履歴テーブルには記録されていない
  (`execute_sql` で同じDDLを実行した)。復元の実データでの動作確認はしていない(ライブのスナップショットを復元すると
  キャラクターを上書きするため)。ロールバックは `supabase/11_character_snapshots.sql` の旧本体を再作成。
- DB: migration `20261017_act_participant_cast_orders.sql` は**適用済み**(2026-10-17、共有DB
  `koprmbkoftuuffslhsvt`、`apply_migration`)。`set_act_participant_cast_orders_for_current_user(text, jsonb)` を追加
  (security definer、作成者本人のアクトの `act_participants.cast_order` だけ更新、anon不可を確認)。既存データは
  `20261017anoyuuhi` の1行(CAST 01→02)だけを個別に修正した。「履歴のみ登録」の過去分は正しい番号が残っていないため
  未修正(再登録で直る)。ロールバックはmigration先頭のコメント。
- DB: migration `20261223_act_ruler_participation.sql`(アクト紹介の「RLとして参加」)は**適用済み**(2026-12-23、共有DB
  `koprmbkoftuuffslhsvt`、`apply_migration`。利用者の許可を得て適用)。`acts` に `ruler_participation`・`ruler_earned_experience` を追加し、
  公開・履歴登録のRPCに `p_as_ruler` を追加した。確認: 5つの関数の本体がローカルの Postgres で動作確認したものと一致、anon は実行不可・
  authenticated は可、`acts` 30件・`act_participants` 15件のまま、RLの記録は0件。実データでの呼び出しは確認していない。
  ロールバックはmigration先頭のコメント。
- DB: migration `20261223_act_ruler_players.sql`(RL参加の経験点チケットのプレイヤー名)は**適用済み**(2026-12-23、共有DB
  `koprmbkoftuuffslhsvt`、`apply_migration`。利用者の許可を得て適用)。`acts` に `ruler_players` を追加し、`set_ruler_players_for_current_user` を
  作った。確認: 列がある、関数は anon が実行不可・authenticated が可、`acts` 30件のまま。実データでの呼び出しは確認していない。
  ロールバックはmigration先頭のコメント。
- DB: migration `20261114_act_participant_roles.sql` は**適用済み**(共有DB `koprmbkoftuuffslhsvt`。適用日と適用者は記録がなく不明。
  2026-11-21 に実DBを読んで、適用済みだと確認した)。`set_act_participant_cast_orders_for_current_user(text, jsonb)` を `create or replace` で広げ、
  項目の任意の `participationRole` を `act_participants.participation_role` に保存する(80文字まで、送らなければ保存済みの枠は変えない)。
  確認したこと: 関数の本体に `left(btrim(item->>'participationRole'), 80)` と `coalesce(r.participation_role, ap.participation_role)` がある、
  `security definer`・`search_path=public, pg_temp`、`has_function_privilege` が anon で false・authenticated で true。
  確認していないこと: 実データでの呼び出し(自分のアクトで枠が保存され、他人のアクトでは `Act not found or owned by another user.` になること。
  本番データを書き換えるため行っていない)と、`supabase_migrations` の履歴テーブルへの記録。
- DB: migration `20261020_unlisted_bundle_troops_public_and_rls_initplan.sql` は**適用済み**(2026-10-20、共有DB
  `koprmbkoftuuffslhsvt`、`apply_migration`。`supabase_migrations` に記録済み)。`get_unlisted_character_bundle` の
  troops を `visibility = 'public'` のものだけにし、advisor `auth_rls_initplan` の35件を `ALTER POLICY` で
  `(select auth.uid())` に書き換えた(条件の意味は不変)。適用後に次を確認した: advisor `auth_rls_initplan` が0件、
  書き換え前の `auth.uid()` が残るポリシーが0件、関数に troops の公開条件が入っていて security definer・anon
  実行権限が変わっていないこと、anon で読めるのは公開キャスト82件のみで非公開キャストの技能は0件、一般ユーザーは
  自分のキャストと公開キャストを読め他人のスナップショットは0件。ロールバックはmigration先頭のコメント。
  本番repoへのmigration・manifestの同期は本番 #218(下記)で済んでいる。
- DB: migration `20261021_drop_migration_backup_schemas.sql` は**適用済み**(2026-10-21、共有DB `koprmbkoftuuffslhsvt`)。
  ロールバック用のバックアップ(`internal_archive` の2表、`migration_backup_20260901` の2表と関数 `parse_legacy_style_detail`)を
  個別に drop し、空を確かめてから両スキーマを drop した。**削除は元に戻せない(ロールバック不可)**。
  - 適用の経緯: 利用者が Supabase SQL Editor で修正後のSQLを実行した。`apply_migration` は破壊的操作の確認に応答できず
    タイムアウト/キャンセルになったため。`supabase_migrations` の履歴テーブルには記録されていない。
  - 1回目は `DO` ブロックの `c.relkind`(`"char"` 型)が `text || "char"` で演算子が一意に決まらず 42725 で失敗し、トランザクション
    ごと取り消された(DBは変化なし)。`c.relkind::text` に直して適用した。repo のファイルは、適用した内容に合わせて直してある
    (検証の修正PRと本番 #227)。
  - 適用後の確認: 両スキーマが消えた。`public` の件数は適用前と同じ(characters 163 / character_skills 4,023 /
    character_outfits 1,351 / character_snapshots 28)。advisor の `no_primary_key` 4件が解消した(消えたバックアップ表の分)。
- 既存サムネイルの作り直し: 全112件を完了(2026-10-16)。最初の実行(migration適用前)で `updated_at` が書き換わったが、
  バックアップから復元済み。再実行は不要。以後 `scripts/regenerate-thumbnails.mjs` を使うときは
  `docs/THUMBNAIL_REGENERATION.md` の手順(`--limit` で少数から)に従う。
- 同期していないツール類: 検証にだけある `scripts/regenerate-thumbnails.mjs`(`npm run thumbnails:regenerate`)と
  その devDependencies(`sharp`・`@supabase/supabase-js`)。
- 同期の履歴(直近):
  - 本番 #203(`f1c1650`): 検証 #545〜#551(閲覧ヘッダーの出力ボタン、スタイル技能・アウトフィットの
    「参照P→解説」と列幅、閲覧の解説欄の2行表示、解説を開いた行の上下中央ほか)
  - 本番 #204(`9acebb2`): 検証 #552(SNS紹介カード右下を ARCHIVE ID にする)・#553(同カードの
    ライト系テーマで右下の文字が背景に溶ける不具合)。変更は `js/cast-sns-card.js` と `cast.html`(`?v=7`)のみ
  - 本番 #205(`ceb322e`): 検証 #555(SNS紹介カード: ライト系テーマのポートレート枠内ラベル)。
    `js/cast-sns-card.js` と `cast.html`(`?v=8`)のみ
  - 本番 #206(`fd10e93`): 検証 #556(閲覧画面: スタイルの◎を同心円にする)。`css-next/pages/cast.css`、
    `cast-entry.css` と `cast.html`
  - 本番 #207(`f6145b6`): 検証 #557(アカウント作成: 同意チェックのずれ)・#558(モバイル: スタイル変更時の
    能力値の扱いをPCに揃え経験点がずれないようにする)
  - 本番 #210(`ff0ef23`): 検証 #559(PC: 読み込み時に基準値を下回る能力値・制御値を基準値まで引き上げる)
  - 本番 #211(`b7d1c42`): 検証 #562(PC: 起動時の読み込みを埋め込みselect 1回にし、各moduleの重複した
    characters取得を `js/sheet-loaded-character.js` の共有に置き換える)・#563(PC: 既存キャストを開く時の
    アーカイブ接続ロード画面)。runtimeは14ファイル(新規3)。本番側の既存テスト4ファイルは前提が変わるため
    検証の更新済み版に揃えた(新規テストは同期していない)
  - 本番 #212(`13c1e0d`): 検証 #573(キャスト画像サムネイルを長辺840px・目標120KBに変更し、仕様値を
    `js/image-thumbnail-config.js` に集約)。runtimeは6ファイル(新規1)。本番側の既存テスト2ファイルは
    検証の更新済み版に揃えた(新規テスト・再生成スクリプト・CI設定は同期していない)
  - (検証のみ)#575: 再生成スクリプトの `updated_at` 問題の修正。migration・`--limit`・資料。runtimeの変更はなく、
    本番へ同期したのは `supabase/` の2ファイルだけ(下の本番 #213)
  - 本番 #213(`37f4861`): 検証 #575 の migration `20261016_characters_updated_at_ignore_thumbnail.sql` と
    `supabase/migrations-manifest.json` の2ファイルだけ(repo上の履歴を揃えた。DBは適用済みで、このPRではDBを触っていない)
  - (検証のみ)#577: スナップショット復元で `character_sheet_url` と `ofc_details` が戻らない不具合の修正。
    migration `20261017_restore_snapshot_via_ofc_save.sql` とテスト。runtimeの変更はなく、#578 は適用済みにした資料更新
  - 本番 #214(`b45ea29`): 検証 #577 の migration と `supabase/migrations-manifest.json` の2ファイルだけ
    (repo上の履歴を揃えた。DBは検証側で適用済みで、このPRではDBを触っていない)
  - 本番 #215(`d75389a`): 検証 #580(アクト紹介生成: CAST No変更・未登録キャストの倉庫URL取込・再編集時の
    キャスト欠落)・#581(アクト履歴のCAST No.を生成画面に合わせる)。runtimeは20ファイル(新規5、migration含む)。
    本番側の既存テスト5ファイルは `?v=` 前提のため検証の更新済み版に揃えた(新規テストは同期していない)
  - 本番 #216(`f3ffb1c`): 検証 #583(ユドナリウム出力のアクトデータにCS欄を追加)。`js/udonarium-export.js` と
    `js/supabase-client.js`(読み込みの `?v=2`)。本番側の既存テスト1ファイルを検証の更新済み版に揃えた
  - (検証のみ)#585: migration `20261020_unlisted_bundle_troops_public_and_rls_initplan.sql`(適用済み。上記)とテスト。
    runtimeの変更はない
  - 本番 #218(`59e4474`): 検証 #585 の migration と `supabase/migrations-manifest.json` の2ファイルだけ
    (repo上の履歴を揃えた。DBは検証側で適用済みで、このPRではDBを触っていない)
  - (検証のみ)#587: 動作を変えないリファクタリング。`experience-ticket.js`・`sheet-mobile-profile.js` の独自エスケープ関数を
    `js/dom-escape.js` に統一し、`experience.js`・`sheet-mobile-profile.js` の詰め込まれた行を展開(構文木は不変)。
    `js/cast-cyberscan.js`(通常スクリプトで `import` 不可)と `js/showcase-output-css.js`(出力のSHA256をテストが固定)は対象外
  - 本番 #219(`e29059a`): 検証 #587 のruntime 7ファイル(`?v=` と modulepreload を含む)。本番側の既存テスト4件を
    検証の更新済み版と同じ差分で直した(検証のテストファイルはコピーしていない)
  - (検証のみ)#588: `showcases/` の古いサンプル4ファイルを削除(URL共有の実績なし)。`showcases/` を読んでいた
    `tests/showcase-name-normalization.test.mjs` は `renderShowcase()` の出力を検証する形に置き換え、
    `tests/e2e/test-suites.json` の `showcases/**` を外し、`docs/ACT_SHOWCASE_LAYERS.md` を直した
  - 本番 #220(`7f2b4f5`): 検証 #588 と同じ削除と同じ3つの参照箇所の修正(本番側の対象テストは検証と同一内容だった)
  - (検証のみ)#592: ハードコード色の `audit:colors`(`scripts/hardcoded-colors-lib.mjs` ほか)とテスト。モバイルの状態色をトークン化
  - 本番 #221(`5749915`): 検証 #592 のruntime(状態色のトークン化)。`audit:colors` のscript・テストは同期していない
  - (検証のみ)#593: 編集・取込画面の色のトークン化(PR5c)。`audit:colors` の基準値の更新とテスト
  - 本番 #222(`38d1044`): 検証 #593 のruntime
  - (検証のみ)#594: ハンドルが空のとき、`@` だけが残らないよう表示を出さず `aria-hidden` にする
    (`formatHandle` は空文字を返す。クイックシート・アーカイブ・アカウント・生成画面のカード)。ハンドル行は
    `min-height: 1lh` で高さを保つ。クイックシートの出力が変わったためSHA256の基準値(`empty`)を差し替えた。
    モバイル閲覧(`js/cast-mobile.js`)はハンドルがなければ要素ごと出さない作りで対応不要
  - 本番 #223(`fadd58c`): 検証 #594 のruntime 19ファイル(JS 7・CSS 8・HTML 4)。本番側の既存テスト9件を検証の更新済み版と
    同じ差分で直した(検証のテストファイルはコピーしていない)
  - (検証のみ)#596: キャスト閲覧(`cast.css`・`cast-mobile.css`・`cast-mobile-combos.css`)の直書き色のトークン化(PR5d)。
    `audit:colors` は 190→161。人物画像ラベルとスマホのコンボ使用回数は、ライト系3テーマで読めなかった(コントラスト比 1.6〜2.1)のが
    4.0 以上になった。残した色(影・コンボの金・押下中のピンク・クイックシート背景の黒との混色・印刷の白)は検証 #596 の本文。
    `audit:colors` の基準値と新規テスト `tests/cast-view-theme-tokens.test.mjs` は本番へ同期しない
  - 本番 #224(`f43339a`): 検証 #596 のruntime 5ファイル(CSS 4・`cast.html`)。本番側の既存テスト3件は `cast-entry.css?v=` の番号だけ更新
  - (検証のみ)#597: `act-showcase-assign-cards.spec.js` の ASSIGN(`flip=fast`)がタイミング誤差で落ちる件の修正。
    反転の予約時刻(CSS transition の `startTime + delay`)で間隔を厳密に検査し、フレームで見た値には最長フレーム間隔を許容に足す。
    runtimeの変更はない。CPU負荷下で、修正前は21回中3回落ち、修正後は100回すべて成功
  - 本番 #225(`a2a0e2c`): 検証 #597 の同じspec(本番の同ファイルは検証の修正前と同一だった)。本番のCI(Act showcase E2E)も通った
  - (検証のみ)#599: 上の migration `20261021_drop_migration_backup_schemas.sql` とテスト。runtimeの変更はない
  - 本番 #226(`790ecab`): 検証 #599 の migration と `supabase/migrations-manifest.json` の2ファイルだけ(repo上の履歴を揃えた)
  - (検証のみ)#600(`6533774`): migration 20261021 の修正: `DO` ブロックの `c.relkind` を `c.relkind::text` に直し、内容テストに検査を足した。
    実DBへ適用した内容にファイルを合わせる修正
  - 本番 #227(`f0d4e97`): 検証の同じ修正(`20261021_drop_migration_backup_schemas.sql` の1ファイル。manifest は変更なし)
  - (検証のみ)#601: キャスト画像・サムネイル(PC `js/sheet-image.js`・モバイル `js/sheet-mobile-image.js`)とアクト紹介のゲスト画像
    (`js/showcase-guests.js`)のアップロード時の `cacheControl` を `"31536000"`(1年)にした(変更前は 86400 / 3600)。保存パスは毎回新しく
    (`Date.now()` / `crypto.randomUUID()`)、5か所の `upload()` はすべて `upsert: false` で、ブラウザのJSに上書きはないため、古い画像が残る
    問題は起きない。**既存の画像は変更されず、これから新しくアップロードする画像にだけ効く**。長い保持の副作用として、削除した画像が、
    キャッシュしているブラウザ・CDN には最大1年間見えることがある(CDN 側の削除の反映は未確認)。`scripts/regenerate-thumbnails.mjs` の
    `"86400"` は対象外で、そのまま。新規テスト `tests/storage-upload-cache-control.test.mjs` は本番へ同期しない
  - 本番 #228(`3007d48`): 検証 #601 のruntime 8ファイル(JS 5・HTML 3)。本番側の既存テスト2件は `?v=` の番号だけ更新
  - (検証)#603(`7fc7dc0`): `?v=` を手作業から自動生成に切り替えた。`npm run version:update` が、`?v=` の付いたローカル参照
    (import / export from / `import()` / `<script src>` / `<link href>` / CSS `@import`)を参照先の内容ハッシュ(sha256 先頭8文字)に
    書き換え、modulepreload も再生成する。`audit:cache` が、ハッシュと一致しない `?v=` を検出して失敗する。テストは
    `tests/helpers/cache-version.mjs` で値を伏せて比べる(番号の正しさは `audit:cache` だけが見る)。手順は `CHANGE_MANAGEMENT.md` 第10節。
    初回の置き換えで全ページのキャッシュが1回更新された。cast.html で `character-sheet-url.js`・`cast-troops-link.js` を別の番号で2回
    読み込んでいたのが1回になった。`?v=` の付いていない参照(145か所)と、コードの中で組み立てるURL(14か所)は対象外で手作業のまま
  - 本番 #229(`ecddb97`): 検証 #603 の runtime 160ファイル(`?v=` のみ)・`scripts/` 4ファイル・`package.json` の `version:update`・資料。
    本番テストの番号固定は、検証と同じ内容だった96件に同じ差分、内容の違う3件と本番だけの1件は同じヘルパーで個別に直した。
    検証の新規テスト `tests/content-versions.test.mjs` は同期していない。同期後、`js/`・`css-next/`・全HTMLは検証と全ファイル一致
  - (検証・資料のみ)#605・#607: アクト紹介を「6つの画面枠 × パターンA/B/C」の組み合わせにする計画の調査と決定事項を
    `docs/ACT_SHOWCASE_SCENES.md` にまとめた(枠ID・進め方・決定事項は同資料の第6節)。#607 は撮影範囲の記述の更新
  - (基準ブランチ)#606: 豪華版の画面比較を枠の名前で撮る形にし、mobile の全テーマ・PC2以降・フィナーレのヒーローを足して104枚にした。
    許容差(0.6%)以内で検出されていなかった旧表示の基準画像7枚(PC1 アサインの desktop 4テーマと mobile nova、ACT READY の intron desktop
    と mobile nova)を現在の表示に更新した(利用者が目視で確認・了承)。ACCESS 画面は 2.9 秒で自動で進むため、撮影の間だけテスト側で
    そのタイマーを止める。画面比較の全体の所要時間は約9分20秒(ジョブの上限15分)
  - (検証)#608(`fc3b921`): `js/act-showcase-scenes.js` を追加(6つの画面枠の定義と、公開データの `scenes` を読む純粋関数。読めないものは
    その枠を `a`)。読み込まれないモジュールは `audit:js-reachability` で落ちるため、`act-showcase-page.js` が結果を `model.scenes` に
    載せる(演出はまだ使わない)。新規テスト `tests/act-showcase-scenes.test.mjs` は本番へ同期しない
  - (検証)#609(`2a3e898`): 導入演出の進行を枠の表 `INTRO_SCENES`(`js/act-showcase-neotokyo.js`)で回すリファクタ。見出しの番号と
    進捗の値は表の各行に移した(値は同じ)。順番を文字列で固定していたテスト5本は、表を読み込む形に直した。画面比較は許容差0で104枚とも差分0
  - 本番 #230(`f3fe8cc`): 検証 #608・#609 の runtime 5ファイル(`act-showcase-scenes.js` 新規・`act-showcase-page.js`・
    `act-showcase-neotokyo.js`・`act-showcase-bootstrap.js`・`act-showcase.html`)。本番テスト5本は検証と同一だったので同じ差分。
    資料 `docs/ACT_SHOWCASE_SCENES.md` は本番にない(資料だけのPRのため未同期)。同期後、`js/`・`css-next/`・全HTMLは検証と全ファイル一致
  - (検証・資料のみ)#610: CURRENT_STATE に #605〜#609・本番 #230 を記録
  - (検証)#611(`0b603c1`): 導入演出の各画面の `section` に、作った時点で `data-scene`(枠ID)と `data-scene-pattern="a"` を付けた
    (`js/act-showcase-neotokyo.js` の `markScene`)。フィナーレは `act-showcase.html` の `#act-showcase-root` に静的に付けた。ヒーローに
    残っていた旧い `data-scene="opening"`(参照なし)は削除(利用者了承)。CSS はまだ使わない。新規 E2E `act-showcase-scene-markers`
    (挿入時点で印があり、`data-scene*` の属性変化が一度も起きない)は本番へ同期しない
  - 本番 #231(`c9679ed`): 検証 #611 の runtime 4ファイル(`act-showcase-neotokyo.js`・`act-showcase.html`・`act-showcase-bootstrap.js`・
    `act-showcase-page.js`)。本番テストの変更なし。同期後、`js/`・`css-next/`・全HTMLは検証と全ファイル一致
  - (検証)#612(`814c9f8`): 1枠だけを対象にしている CSS 層のうち handout-assign(assign-cards・assign-cards-theme)の全セレクタの主語に
    `:where([data-scene="handout-assign"][data-scene-pattern="a"], 同 *)` を付け、パターンAの中に閉じ込めた(特異度・位置は不変。
    `docs/ACT_SHOWCASE_SCENES.md` 第6節 #5a)。新規テスト `tests/act-showcase-scene-css-scope.test.mjs` は本番へ同期しない
  - 本番 #232(`d7d444a`): 検証 #612 の runtime 3ファイル(CSS 2・`act-showcase.html`)。本番テスト `act-showcase-assign-cards-css` は検証と
    同一だったので同じ差分。同期後、`js/`・`css-next/`・全HTMLは検証と全ファイル一致
  - (検証)#613(`5b79bcd`): finale だけを対象にしている6層(poster-v2・cast-selector・ornament・ornament-plus・final-trailer・
    top-background-only)を同じやり方で閉じ込めた。主語が `body` の2規則(`body.showcase-poster-v2-ready` とその `:after`)は
    ページ全体の背景なのでテストに例外として明記。セレクタの文字列で規則を探すテストは `stripSceneScope` で比べる
  - 本番 #233(`1dea517`): 検証 #613 の runtime 3ファイル(CSS 2・`act-showcase.html`)。本番テストのうち検証と同一の4本
    (ornament-plus・followup-contract・top-background-only・helper)は同じ差分。同期後、`js/`・`css-next/`・全HTMLは検証と全ファイル一致
  - (検証)#614(`5361475`): 複数の枠にまたがる層の1本目。cinematic-fit の17規則を title・handout-assign・ready・finale の
    23規則に分け(宣言・位置は不変)、それぞれの枠に閉じ込めた。scene-css-scope テストは `frames: [...]` で複数枠の層を書ける
  - 本番 #234(`3c1cfaa`): 検証 #614 の runtime 2ファイル(`act-showcase-scenes.css`・`act-showcase.html`)。本番テスト
    `showcase-css-js-responsibility` は検証と同一だったので同じ差分。同期後、`js/`・`css-next/`・全HTMLは検証と全ファイル一致
  - (検証)#615(`87dff3c`): 複数枠の層の2本目。visual-trailer-fix を trailer・finale に閉じ込めた。主語がステージ
    `.neotokyo-sequence__stage` の2規則は、各画面の section の外にあってどの枠にも属さないのでテストに例外として明記
  - 本番 #235(`53e3dd4`): 検証 #615 の runtime 2ファイル(`act-showcase-scenes.css`・`act-showcase.html`)。本番テストの変更なし。
    同期後、`js/`・`css-next/`・全HTMLは検証と全ファイル一致
  - (検証)#616(`9bab5a4`): 複数枠の層の3本目。title-cyberpunk の21規則を title・finale に閉じ込めた(例外なし)
  - 本番 #236(`1188dcf`): 検証 #616 の runtime 2ファイル。本番テスト `act-showcase-cyber-title-visual-meta` は検証と同一だったので
    同じ差分。同期後、`js/`・`css-next/`・全HTMLは検証と全ファイル一致
  - (検証)#617(`612d1d4`): 複数枠の層の4本目。presentation-tuning の23規則を title・ready・finale に閉じ込めた(例外なし)。
    ページ本体のゲスト欄は画面比較の撮影範囲外なので、計算済みスタイルの main との一致で確かめた
  - 本番 #237(`6206b0f`): 検証 #617 の runtime 2ファイル。本番テスト `act-showcase-presentation-feedback-contract` は検証と同一
    だったので同じ差分。同期後、`js/`・`css-next/`・全HTMLは検証と全ファイル一致
  - (検証)#618(`eaa9696`): 複数枠の層の5本目。writing-patterns の25規則を title・trailer・handout-assign に閉じ込めた(例外なし)
  - 本番 #238(`206a44e`): 検証 #618 の runtime 2ファイル。本番テストの変更なし。同期後、`js/`・`css-next/`・全HTMLは検証と全ファイル一致
  - (検証)#619(`b787943`): 複数枠の層の6本目。followup-v1 の21規則を handout-assign・finale に閉じ込めた(例外なし、@keyframes は不変)
  - 本番 #239(`6f8695f`): 検証 #619 の runtime 2ファイル。本番テスト `showcase-followup-contract` は検証と同一だったので同じ差分。
    同期後、`js/`・`css-next/`・全HTMLは検証と全ファイル一致
  - (検証)#620(`5826001`): 複数枠の層の7本目。visual-emphasis の25規則のうち14規則を trailer・handout-assign・finale に閉じ込めた。
    主語がどの枠の section にも入らない規則(ACT TRAILER の文書スクロールの body・入れ物、ACT READY の入口ボタンの題字)は閉じ込めない
  - 本番 #240(`0563117`): 検証 #620 の runtime 2ファイル。本番テスト4本は検証と同一だったので同じ差分(2本は本番にないので同期しない)。
    同期後、`js/`・`css-next/`・全HTMLは検証と全ファイル一致。本番の手元チェックアウトは CRLF 展開のため `audit:cache` が main でも
    落ちるので、verify は LF で展開した clone で実行した
  - (検証)#621(`6e4cd13`): 複数枠の層の8本目。handout-live-frame のセレクタを handout-assign(9)・ready(2)・finale(24)に閉じ込めた。
    主語がどの枠の section にも入らない規則(読み上げ中のステージ `__stage.is-handout-scroll`、スマホ幅の `html`・`body`・`.cinematic-intro`・`__shell`)は閉じ込めない
  - 本番 #241(`a573282`): 検証 #621 の runtime 2ファイル。本番テスト `act-showcase-handout-live-frame-stability` は検証と同一だったので同じ差分
    (`act-showcase-scroll-cue-contract` は本番にないので同期しない)。同期後、`js/`・`css-next/`・全HTMLは検証と全ファイル一致
  - (検証)#622: CURRENT_STATE に #621・#241 を記録(資料のみ)
  - (検証)#623(`533b960`): neotokyo-linked の81セレクタすべてを handout-assign に閉じ込めた(ハンドアウトとアサインは同じ section なので1枠。例外なし、@keyframes は不変)
  - 本番 #242(`6967081`): 検証 #623 の runtime 2ファイル。本番テストの変更なし。同期後、`js/`・`css-next/`・全HTMLは検証と全ファイル一致
  - (検証)#624: CURRENT_STATE に #623・#242 を記録(資料のみ)
  - (検証)#625(`570f0e4`): finale の103セレクタのうち101を title(25)・ready(76)に閉じ込めた(`@keyframes` は不変)。
    層の名前は finale だが、当たるのはページ本体ではなく導入のタイトルと ACT READY の2画面。共通フッターの進行ボタン `__advance` とその `:before` は
    ACT READY の section の外にあるので閉じ込めない(資料 §3.1 の表は「共有 0」としていたが、実際はこの2つが共有だった)
  - 本番 #243(`730507a`): 検証 #625 の runtime 2ファイル(`act-showcase-core.css`・`act-showcase.html`)。本番テストの変更なし。
    同期後、438ファイルが検証と全部一致(git の blob で比較)
  - (検証)#627(`77b5d37`): neotokyo-hierarchy の43規則のうち42規則を title(13)・ready(6)・handout-assign(6)・finale(4)・trailer(2)に閉じ込めた。
    ページ自身の状態表示 `.showcase-loading[hidden]` は閉じ込めない。DOM が消えている `__act-overview*`・`__overview-intro*`・`__trailer-definition` は、
    作られていた画面の枠に付けた(消す整理は別の判断)。分類ツールが `#opening-subtitle` を loading と誤判定していたのを finale に直した
  - 本番 #244(`d698534`): 検証 #627 の runtime 2ファイル(`act-showcase-core.css`・`act-showcase.html`)。本番テスト `act-showcase-neotokyo`・
    `act-showcase-live-frame-scenario-writer` は検証と同一だったので同じ差分。同期前に最新の main を取り直し、本番の `js/`・`css-next/`・`config/`・全HTML
    (439ファイル)が検証の直前と一致することを git の blob で確認した。同期後も439ファイルが検証と全部一致
  - (検証)#628(`752b44e`): cinematic-readability を title・ready・handout-assign・finale に閉じ込めた(共通フッター・進行ボタン・アクセスボタンの11セレクタは
    どの枠の外にもあるので閉じ込めず、テストに例外として列挙)
  - 本番 #245(`213adb2`): 検証 #628 の runtime 2ファイル(`act-showcase-core.css`・`act-showcase.html`)。本番テストの変更なし。同期前に本番の対象ファイルが
    検証の直前と一致することを確認した。本番の CI は全部緑(ASSIGN の flip=fast も通過)
  - (検証)#629(`8b03b99`): DOM を作るコードがなく、削除済みであることをテストか資料が確認している旧セレクタ17クラスの規則を削除した
    (45規則を丸ごと、5つのセレクタリストから該当分を除去)。確証が弱い35クラスと `@keyframes showcase-cast-entry-reveal` は、あとの整理まで保留
  - 本番 #246(`e8b88e4`): 検証 #629 の runtime 6ファイル(4つの css と2つの html)。本番に同じテストの差分はなし。同期前に本番の対象6ファイルが
    検証の直前(`752b44e`)と一致することを git の blob で確認した。本番の CI は全部緑
  - (検証)#630(`5fda074`): supporting-cast の56規則を61規則に分け、title・handout-assign・ready・finale に閉じ込めた(閉じ込めない規則はなし)。
    分類ツールが名前の単語で枠を決めて誤った2か所(`.neotokyo-story__title-note` は title、`.poster-v2-tags` の `is-assigned-style` 系は finale)は、
    画面比較で見つけて直した。CI では外部の倉庫に依存するテスト2件が1度タイムアウトし、失敗ジョブの1回の再実行で通った
  - 本番 #247(`7139b67`): 検証 #630 の runtime 2ファイル(`act-showcase-scenes.css`・`act-showcase.html`)と、本番にある同じテスト
    `act-showcase-presentation-feedback-contract` の同じ差分。同期前に最新の main を取り直し、本番の対象3ファイルが検証の直前(`8b03b99`)と一致することを
    git の blob で確認した。本番の CI は全部緑
  - (検証)#631(`4ac06c8`): cinematic-v2 の48規則を title・trailer・handout-assign・finale に閉じ込めた。閉じ込めないのは、ステージの
    `__stage.is-trailer-scroll` の規則だけ。分類ツール(repo の外)は、名前の単語ではなく、要素を作る `js/` の場所(画面の builder の表・
    関数内で名指しされる画面の要素・`#act-showcase-root` の中の ID/クラス)で枠を決めるようにした。根拠が弱いものは一覧にして確かめる
  - 本番 #248(`382ae69`): 検証 #631 の runtime 2ファイルと、本番にある同じ audit スクリプト1つ・テスト4つの同じ差分(スコープを除いて規則を探す)。
    同期前に最新の main を取り直し、本番の対象7ファイルが検証の直前(`5fda074`)と一致することを git の blob で確認した。本番の CI は全部緑
  - (検証)#632(`3c17aa9`): cinematic の40規則を37規則に分け、loading・title・trailer・handout-assign・ready に閉じ込めた。閉じ込めないのは、導入の入れ物
    `__shell`・ステージの `:before`・全画面共通の基本規則 `.neotokyo-sequence__screen`。分類ツールに、画面のクラスを調べる `if` から呼ばれる補助関数の
    枠決め(呼び出し元の条件)を足した
  - 本番 #249(`8c15431`): 検証 #632 の runtime 2ファイル(`act-showcase-core.css`・`act-showcase.html`)。本番にあるテストの差分はなし。同期前に最新の main を
    取り直し、本番の対象2ファイルが検証の直前(`4ac06c8`)と一致することを git の blob で確認した。本番の CI は全部緑
  - (検証)#633(`6204ba5`): story-flow の108規則を title・trailer・handout-assign・ready・finale に閉じ込めた(閉じ込めない規則はなし)。分類ツールに、
    関数から関数への呼び出しの連鎖をたどる処理と、状態クラスのときに祖先の枠を採る処理を足した
  - 本番 #250(`3c412a9`): 検証 #633 の runtime 2ファイル(`act-showcase-scenes.css`・`act-showcase.html`)。本番にあるテストの差分はなし。同期前に最新の main を
    取り直し、本番の対象2ファイルが検証の直前(`3c17aa9`)と一致することを git の blob で確認した。本番の CI は全部緑
  - (検証)#634(`c83de5e`): layout-polish の141規則を title・handout-assign・ready・finale に閉じ込めた。閉じ込めない22規則(重複を除いて13 selector)は、
    ステージ・導入の共通フッター・ACT READY の入口ボタンとそのマーカーの3種類で、テストの一覧に種類ごとに書き、件数を固定した
  - 本番 #251(`655711a`): 検証 #634 の runtime 2ファイルと、本番にある同じテスト `act-showcase-layout-polish` の同じ差分。同期前に最新の main を取り直し、
    本番の対象3ファイルが検証の直前(`6204ba5`)と一致することを git の blob で確認した。CI の画面比較が、標準版のゲストのナビゲーションの表示待ちで
    1回タイムアウトしたが(画像の差分ではない)、失敗ジョブの1回の再実行で通り、CI は全部緑になった
  - (検証)#635(`3ac3689`): neotokyo の157規則を loading・title・trailer・handout-assign・ready に閉じ込めた。閉じ込めない55規則は、種類ごとにテストの一覧へ書き、件数を固定した
  - 本番 #252(`f2284d2`): 検証 #635 の runtime と、本番にある同じテスト `act-showcase-neotokyo` の同じ差分。同期前に最新の main を取り直し、
    本番の対象3ファイルが検証の直前(`c83de5e`)と一致することを git の blob で確認した。CI は全部緑
  - 旧セレクタの整理(2026-10-27、#5a の手前): js/・全HTML・scripts/・supabase/・config/・assets/・属性セレクタ・他のCSS・テスト・資料・git 履歴まで確かめ、確証が弱かった35クラスを含めて削除した。保留はなし。
    (検証)#636(neotokyo の旧セレクタ6件・`title-paused`・`__advance--title-access`・未使用の `@keyframes`)、#637(`scene-*` 見出し)、#638(trailer・handout・cast・data・end 系の58規則)、
    #639(テーマ層ほかの旧セレクタと、属性 `[data-screen="trailer"]` `[data-act-subtitle]`)、#640(`showcase-published-background-restored`。同じ規則の生きているセレクタ側を見るようテストを直した)。
    本番は #253〜#257 で同じ runtime を同期した(いずれも対象ファイルが検証の直前と blob で一致することを確認し、CI は全部緑)
  - (検証)#641(`2f60152`): 基本の層 `act-showcase` の規則を finale の枠に閉じ込めた。標準版のページだけが作る `.cast-card*` `.style` の27規則、`.empty-data` の3規則、未使用の `@keyframes seal` `visual` は削除した
    (豪華版のページは `act-showcase-core.css` を読み、標準版のページは読まない)。閉じ込めない25規則(重複を除いて18 selector)は、ページ全体のリセット・静的な ACCESS 導入・読み込み中の行の3種類で、テストの一覧に書き、件数を固定した。
    これで、`act-showcase-theme-*` と単独の5ファイルを除く、すべての層が枠に閉じ込められた(§6 #5a。残りは #5b の進め方の提案)
  - 本番 #258(`af9dd4e`): 検証 #641 の runtime 2ファイル。同期前に最新の main を取り直し、本番の対象2ファイルが検証の直前(`0e84361`)と git の blob で一致することを確認した。CI は全部緑
  - (検証のみ)#642(`0f7dda9`): CURRENT_STATE に旧セレクタの整理と基本の層の閉じ込めを記録(docs のみ)
  - (検証のみ)#643(`842c6ab`): 豪華版の直書き色の歯止め `audit:showcase-colors`(基準値 `scripts/showcase-hardcoded-colors-baseline.json`。基準値より増えると落ち、基準値にない新しい CSS は直書き0が条件)と、枠ごとの測定 `scripts/report-showcase-colors.mjs`。runtime は変えない
  - (検証)#644(`ebc1f8e`): #5b の試し置き換え。loading と trailer の、効いていない直書き色(区分A)23規則・40色をテーマ変数へ(直書き 1,821→1,804)。置き換え前後の計算後の色は4テーマ × 2幅 × 3状態で一致。title・ready・handout-assign・finale の変数化とテーマ層の閉じ込めは保留(パターン B・C を作る中で必要になったものだけ戻る)。
    区分B(効いていて値がずれるもの)は統一せず固定、白い光沢は原則固定、標準版は触らない
  - 本番 #259(`8072a2d`): 検証 #644 の runtime 3ファイル。同期前に最新の main を取り直し、本番の対象3ファイルが検証の直前(`842c6ab`)と git の blob で一致することを確認した。CI は全部緑
  - (検証)#645(`5c381a2`): #6 の1本目。構成情報 `showcase_data.scenes` の書く側と復元する側の共通処理(`js/act-showcase-scenes.js` の `normalizeSceneSelection` ほか、生成画面の hidden 欄 `#showcase-scenes`)。公開は欄を読み、A以外の枠があるときだけ `scenes` を付ける。復元は欄に書く。DBの変更なし(live の関数定義・`acts` のRLS・公開中4件を読み取りで確認済み)。従来版の再公開でも `scenes` を引き継ぐ。公開の関数に `scenes` の形の検査は足さない
  - 本番 #260(`12e1b8b`): 検証 #645 の runtime 9ファイルと、本番にある同じ E2E(`showcase-editor-restore`)の同じ差分。同期前に最新の main を取り直し、対象が検証の直前(`ebc1f8e`)と git の blob で一致することを確認した。CI は全部緑
  - (検証)#646(`dfb740d`): #6 の2本目。生成画面の構成の選択欄(`js/showcase-scene-selector.js`)。`SCENE_PATTERNS` から枠ごとの選択欄を組み立て、hidden 欄 `#showcase-scenes` と同期する。本番の `SCENE_PATTERNS` は A のままなので、欄は hidden のまま出ない。B を持つ枠を渡して、保存・復元・再公開で保たれることをテストで確かめた(Node の単体テストと、認証付き E2E `showcase-scene-selector`)。DBの変更なし。CI の認証付き E2E で、画面側のセレクタの後からの再マウントがテストの構成を上書く競合が出て、テストだけ直した(runtime は変えていない)
  - 本番 #261(`8183b5d`): 検証 #646 の runtime 3ファイル(`js/showcase-scene-selector.js` 新規、`js/showcase-generator-loader.js`、`showcase-generator.html`)。同期前に最新の main を取り直し、本番の対象2ファイルが検証の直前(`5c381a2`)と git の blob で一致することを確認した。同期後の3ファイルは検証 main と一致。CI は全部緑
  - (検証のみ)#647(`7a76c99`): 直書き色の数え方の食い違い(`rgba(var(--x-rgb), a)` も歯止めは1つと数える)を資料で直し、B・C の新しい CSS は `color-mix()` で書くと明記した(docs のみ)
  - (検証)#648(`3f297e1`): #7 の2本目。打鍵に合わせた追従スクロールの共通部品 `js/act-showcase-caret.js` と、`typeSplitReadout` の省略可能な `onStep`(A は渡さない)。A の画面比較104枚は差分0
  - 本番 #262(`0f4f04b`): 検証 #648 の runtime 5ファイル。同期前に最新の main を取り直し、本番の既存4ファイルが検証の直前(`7a76c99`)と git の blob で一致することを確認した。CI は全部緑
  - (検証のみ)#649(`2530c90`)・#651(`654af43`): 基準ブランチ `visual-regression-baseline` に、trailer の B の撮影 spec(B が無い・`act-showcase-scenes.js` が無いビルドでは skip)と基準画像10枚、更新した生成画面の画像2枚を入れた。基準ブランチ向けの PR は、自身の CI が古い runtime で動くため赤い(手順どおり)。B の10枚は、CI の成果物に出ないため、CI と同じコンテナイメージ(playwright:v1.62.1-noble)で撮った。#650 の比較ジョブを再実行して、CI と画素まで一致することを確認した
  - (検証)#650(`2492644`): #7 の4本目。アクトトレーラーのパターン B「縦組み」(`js/act-showcase-trailer-b.js`、7つ目の CSS `css-next/pages/act-showcase-patterns.css`、`playWithFallback`、`SCENE_PATTERNS.trailer` = `["a","b"]`)。幅 760px 以下・高さ 520px 以下は横組み。B が失敗したら A で再生する。B・A の画面比較は、A の104枚が差分0。生成画面の「演出の構成」の欄が本番で初めて表示される(trailer の選択欄1つ)。本番 #263 で同期済み
  - (検証)#654(`cf12e9d`、基準画像は #653): #650 の B の見た目の調整。見出しを上に横書き1行で置き、本文を全幅・下端近くまで広げた(1341x717 で約3文字ぶん)。縦組みは右端から始まる(`direction: rtl`)。横組み(760px 以下・高さ 520px 以下)は変えず、モバイルの画面比較は画素まで同じ。#650 とあわせて本番 #263 で同期済み
  - 本番 #263(`3d44fa6`): 検証 #650・#654 の runtime(新規 `js/act-showcase-trailer-b.js`・`css-next/pages/act-showcase-patterns.css`、変更11ファイルと `?v=` の連鎖)。検証側の実画面をユーザーが確認してから同期した。同期前に、本番の対象13ファイルが検証の直前(`3f297e1`)と git の blob で一致することを確認した。本番に同一の既存テスト7ファイルだけ、検証と同じ差分を適用した(検証側にだけあるテスト・E2E・基準画像は同期しない)。CI は全部緑
  - (検証)#657(`a444d22`、基準画像は #658): #8 の1つ目。タイトル枠のパターン B「タイトルカード」(`js/act-showcase-title-b.js`、`act-showcase-patterns.css` の2つ目の出典 `act-showcase-pattern-title-b.css`、`SCENE_PATTERNS.title` = `["a","b"]`)。光の縁が走ってアクト名が現れ、現れた瞬間に色ズレが収まる。副題と脚本家は、B ではモデルから描く(モデルに `scenarioWriterName` を追加)。A の画面比較104枚は差分0。既存の問題として、横向き phone(844x390)では、A・B とも NEXT ボタンが画面の外に出る(ステージのクリックでは進める)。本番 #264 で同期済み
  - (検証)#660(`7b9ab1e`): 実画面の確認で見つかった2点の修正。A・B どちらにも効き、本番にも出ている問題。(1) 高さ 560px 未満の画面で、シェルの `min-height:560px` のためにフッターと NEXT ボタンが画面の外に出ていた。`min-height` を外し、高さ 559px 以下はあふれた中身をステージの中でスクロールする(横向き phone 844x390 の NEXT ボタンもこれで画面に入る。前の項目の既存の問題は解消)。(2) Google Fonts が `display=block` で、画面を入れた時点で文字が見えず、その間もアニメーションと打鍵が進んで、途中から見えていた。`swapScreen(…, { waitForFonts: true })` で、画面を隠したままフォントを待ち(上限 2.5 秒)、A の CSS アニメーションは一時停止して、表示と同時に最初から再生する(title・trailer・handout-assign・ready)。詳細は `docs/ACT_SHOWCASE_SCENES.md` の「共通の直し」。新しい E2E `tests/e2e/act-showcase-screen-timing.spec.js`。読み上げの E2E の高さの比較を整数ピクセルにした(1px 未満のずれは行の段差ではない)。CI の `key-style:72` が1回だけ落ち、再実行で通った(flaky)。本番 #264 で同期済み
  - (検証)#662(`b0c5979`): #660 の後も残っていた「フッターの下部が見切れる」現象の修正。シェルの上下の黒い帯(`::before` / `::after`、高さ `clamp(12px, 2.2vh, 26px)`)が、フッターの下の余白(22px、phone 縦は 16px)より高くなる画面(PC は高さ 1000px 超、phone 縦は 727px 超)で、フッターの最後の数ピクセル(NEXT ボタンの下辺の枠)を覆っていた(1040 で約1px、1200 で約4px)。余白を `--neotokyo-pad-top` / `--neotokyo-pad-bottom` にして、帯の高さを `min(clamp(…), 余白)` で頭打ちにした。画面比較は差分なし(基準画像の更新は不要)。E2E は `act-showcase-screen-timing.spec.js`。詳細は `docs/ACT_SHOWCASE_SCENES.md` の「共通の直し」。ステージの内側スクロールバー(Windows の Chrome で右上に見える白い棒)は、別のもので、今回は変えていない。本番 #264 で同期済み
  - 本番 #264(`7338730`): 検証 #657・#660・#662 の runtime(新規 `js/act-showcase-title-b.js`、変更14ファイルと `?v=` の連鎖)。検証側の実画面で、ユーザーがフッターの見切れの解消を確認してから同期した。同期前に、本番の対象14ファイルが検証の直前(`cf12e9d`)と git の blob で一致することを確認し、適用後は検証 `b0c5979` と一致した。本番に同一の既存テスト4ファイルだけ、検証と同じ差分を適用した(検証側にだけあるテスト・E2E・基準画像・資料は同期しない)。本番の `npm run verify` と CI は全部緑
  - (検証)#665(`756a4f9`)・#667(`bd7c146`)・#672(`e01d06f`)・#675(`a61ecbb`): §6 #7 の3つ目、ready(ACT READY)枠のパターン B「ポートレート中央」(`js/act-showcase-ready-b.js`、`act-showcase-patterns.css` の3つ目の出典 `act-showcase-pattern-ready-b.css`、`SCENE_PATTERNS.ready` = `["a","b"]`)。ACT READY を中央に置き、キャストを丸い画像で並べ、ゲストと脚本家は B 自身が model から描く。役割ラベルが無ければ何も出さない。進めるのはフッターの OPEN FULL SHOWCASE だけ(`data-advance-guard`)。#665 は `createCastImage` と `FALLBACK_IMAGE` の export(A の画面比較は差分0)。#672 は丸い切り抜きを画像の上寄り(`object-position: 50% 6%`)に、#675 は1.25倍に拡大した(act-0021 の実画像で比べ、1.5倍は頭が切れるので採らなかった)。詳細は `docs/ACT_SHOWCASE_SCENES.md` §6 #7。生成画面の構成の選択欄は title・trailer・ready の3つになった
  - (検証のみ)基準ブランチ #666(`a28ea81`)・#668(`dbf9f02`)・#669(`1016c2f`)・#670(`970ab24`)・#671(`ad19064`)・#674(`6a8372e`): ready B の撮影 spec(B が無いビルドでは skip、`flip=fast` で歩く)、画像10枚、生成画面の画像2枚、切り抜きと拡大に合わせた撮り直し。比較ジョブは10枚の撮影が増えて15分を超え「取り消し」になったため、#667 で上限を30分に、Act showcase E2E の上限を45分に上げた(検証側の CI 設定だけで、本番には同期しない)。基準画像が新規のときは、成果物の画像ではなく、CI と同じイメージ(`mcr.microsoft.com/playwright:v1.62.1-noble`)で `--update-snapshots=all` により撮る(CI の成果物に新規の画像の実体は入らない)
  - 本番 #265(`466d337`): 検証 #665・#667・#672 の runtime(新規 `js/act-showcase-ready-b.js`、変更13ファイル。本番の対象14ファイルが検証の直前 `b0c5979` と一致することを確認)。検証側の実画面をユーザーが確認してから同期した。CI は全部緑
  - 本番 #266(`97a17ee`): 検証 #675 の runtime(`act-showcase-patterns.css` の1規則と、`act-showcase.html` のハッシュ1行)。本番の `patterns.css` が検証の直前(`b85d855`)と一致することを確認した。Act showcase E2E は、揺らぎの `act-showcase-key-style` が1回落ち、再実行で通った
  - (検証)#673(`b85d855`)・#676(`2ed79f7`): LOADING の改善の1本目と2本目(`docs/ACT_SHOWCASE_SCENES.md` §6.2)。(1)起動の高速化: データ取得(RPC)を head のインラインスクリプトで先に始め、bootstrap の16個の `await import()` を modulepreload で並列に取得する(実行の順番は変えない)。B のパターンのモジュールに `?v=` を付けた。測定(Slow 4G+CPU 4倍): データ取得の開始 7.6秒 → 0.47秒、LOADING の開始 8.8秒 → 5.5秒、title の表示 13.9秒 → 10.6秒。(6)失敗時の復帰: bootstrap の `try/catch`、データ取得の15秒のタイムアウト、6秒の監視(`js/act-showcase-load-error.js`)。画面比較は両方とも差分0。ユーザーが検証側の実画面で「大分改善された」と確認した
  - 本番 #267(`ed749aa`): 検証 #673・#676 の runtime(runtime 15本と、本番にある既存テスト3本)。本番の対象ファイルが検証の直前(`e01d06f`)と一致することを確認した(`act-showcase.html` は #266 のハッシュ1行を足した形と一致)。Act showcase E2E は `act-showcase-key-style` の揺らぎで1回落ち、再実行で通った(手元の本番ブランチでは10回とも通った)
  - (検証)#677(`c6ad8ec`): この記録。
  - (検証)#678(`e2c2a79`): E2E の揺らぎの対策(テストのみ)。アクセスボタンは画面の切り替え直後に出るが、クリックの受付(`advanceResolver`、stage の `is-awaiting-advance`)はフォント待ち(最大2.5秒)のあとに整う。その前のクリックは捨てられていた(`act-showcase-key-style` が CI で3回揺らいだ原因)。`tests/e2e/fixtures/act-showcase-data.js` の `clickAccessWhenReady` で、受付の状態を待ってから押す(8ファイルに適用)。`neotokyo-stability` は、クリック後の枠の消去を属性ではなく「表示されていない」状態で待つ(枠は隠れた850ms後に DOM から消える)。CPU 4倍・3並列の繰り返しで、key-style 120/120、scene-markers・name-quotes 各20回で失敗0、neotokyo-stability 20/20(直す前は9/20 失敗)。規則は `docs/TESTING_STRATEGY.md` §6
  - (検証)#679(`3909d4e`)・#680(`a9158c9`)・#681(`2f88f87`)・#682(`5fa6381`): CI の時間短縮(CI 設定とスクリプトのみ。本番には同期しない)。(#679)変更が全部 `docs/**` か `*.md` のPRでは画面比較を走らせない。(#680)ワークフロー全体の `concurrency` を外し、共有アカウントを渡す Authenticated editor / Mobile の2ジョブにだけ、ジョブごとのグループを付けた(以前は、別の実行が終わるまで、アカウントに触れない約35分のジョブの分まで待たされた)。(#681)Act showcase E2E を3シャードに分けた。集約ジョブ `Act showcase E2E` が、全シャードの成功と「148件がちょうど1回ずつ走った」ことを `scripts/summarize-e2e-shards.mjs` で確かめる。約35分 → 約16.6分。(#682)画面比較をデスクトップ・モバイルの2ジョブに分けた。集約ジョブ `Compare reference screenshots` が、テスト(64+65件)と基準画像(106+89枚。デスクトップの `cast-spectrum-neon` 1枚は従来から意図して除外)が全部1回ずつ比べられたことを `scripts/summarize-visual-shards.mjs` で確かめる。約14分 → 約8分40秒。必須チェックの名前はどれも変わらない。詳細は `docs/TESTING_STRATEGY.md` §6・§8
  - 本番 #208・#209 は同期PRではなく、Dependabot の依存更新PR(未マージ。第2節)
  - #215 以外は共有Supabase/DBの変更を含まない(#215 のDB関数は同期前に適用済み)
- 同期するときの注意: 検証と本番は同じオリジン(`https://inarin14311431.github.io`)なので、ブラウザの
  localStorage を共有する。閲覧のスタイル技能表の列幅の保存キーは `…styleSkillColumnWidths.v2` で、
  旧キー v1 からは移行する(v1 は消さない)。同期後も v1 を残してあり、消すかは別の判断にする。
- 資料だけのPR・基準ブランチだけのPR(#538 など)は本番へ同期するruntimeがない。

**runtime/applicationの同期基準**であり、設計資料やREADMEだけのcommitで各repoのmain SHAは
その後進む。固定値を最新mainと解釈しないこと。テスト・CI構成の同期は別で、意図的に同期しない
(`AGENTS.md`参照)。

## 2. 開いているPRとbranch

- 開いているPR・branchの最新は、この資料ではなく GitHub で確かめる。一覧はすぐ古くなるので、資料には置かない。
- 常に残すbranch:
  - 検証 `visual-regression-baseline`: 画面比較の基準画像。削除しない。
  - 本番 `dashboard-data`: bot が更新する本番専用の記録。削除しない。
- Dependabot の扱い:
  - CI設定だけの更新(GitHub Actions の版)は、CIが green ならマージしてよい。例: 2026-11-26 検証 #747(`actions/download-artifact` v8)。
    v8 の download が v7 の upload を読めることを確認済み。
  - `@playwright/test`・`@fontsource/noto-sans-jp` は単独でマージしない(`docs/TESTING_STRATEGY.md`「フォント固定用の依存」)。
  - `@supabase/supabase-js` は、`package.json` だけ上げても実際に使う `js/vendor/supabase-js.js` が変わらないので、単独ではマージしない。
    上げるときは、vendor の作り直しと `THIRD_PARTY_LICENSES.md` の更新を合わせる。
- 2026-11-26 に、不要なDependabot PR(検証 #749・#760、本番 #288)を閉じ、古いbranchを両repoで削除した。
- 他の未PR branchは本資料で維持しない。再開前に必ず最新mainとのdiffを確認し、branch名だけで
  「変更済み/不要」と判断しないこと。

## 3. 現時点で統合しないもの

`sheet-save-coordinator.js`(PC)と`sheet-mobile-save-coordinator.js`(Mobile)は名前が似ているが
責務が異なる(PCはsave state machine、Mobileは保存ボタンDOMと`tnx:mobile-before-save`の
task aggregationが中心)。無理に統合するとUI依存がshared coreへ入るため統合しない。

## 4. 次の共通化候補: js/cast-ui.js

`js/cast-ui.js`には`js/sheet-navigation-core.js`と同種の重複ロジック(`PARENT_RETURN_PAGES`、
`parseReturnDestination`、`parentReturnHref`相当)が存在する。他の責務(スタイル/能力値/技能/
アウトフィット等のDOM描画)との切り分けは未調査。詳細・推奨手順は
`docs/archive/CURRENT_STATE_20260925.md`第10節。

act-showcaseの「本体が作ったものを削除して作り直す」重複(`js/act-showcase-board-layout.js`等)も
未着手。現状は`docs/ACT_SHOWCASE_LAYERS.md`、経緯は`docs/archive/CURRENT_STATE_20260925.md`第11節。

## 5. 既知の制限

- **アクト紹介のパターン(2026-11-10)。** B は loading・title・trailer・handout-assign・ready・finale まで済み(検証・本番とも。loading の B は検証 #703、本番 #271)。**title の C「シネマスコープ」が済み**(検証 #735、本番 #282。映画のオープニングの見立て: 上下の黒帯、中央の1本の光の線から開くスコープ枠、アクト名の字間が詰まりながらピントが合う。`js/act-showcase-title-c.js`、`docs/ACT_SHOWCASE_SCENES.md` §6 #7 の7つ目)。基準画像は、#736(spec)→ #737(10枚)→ #738(長いアクト名の2枚を、比較が出した actual に差し替え)の順に入れた。残りは trailer・loading・ready・handout-assign・finale の C、プリセット(`docs/ACT_SHOWCASE_SCENES.md` §6)。
  学び: (1) C のモジュールは B から import せず独立させる。title C が B から `meaningfulSubtitle` を import していたため、B の「再生に失敗したら A で再生」の E2E(B のモジュールを壊す)で C まで読み込めず、導入演出が止まって赤になった。(2) 基準画像は、保持中の動き(寄り)が終わった状態、つまり画面比較が撮る状態で作る。失敗時の `test-failed-1.png` は動きの途中なので、差が出た画像は `*-actual.png` に差し替える。
- **アクト紹介生成画面の作り直し(2026-11-09、検証の実装は完了、本番へ同期済み: 本番 #272)。** 5本(公開の流れ・骨組み・キャスト・見せ方・手動キャストの画像)が検証でマージ済み。保存データ(`showcase_data`)の形は変わっていない。詳細と結果は `docs/SHOWCASE_GENERATOR_REDESIGN.md`。本番へは、ユーザーが検証の実画面を確認してから同期した(本番 #272、`30c94ff`。検証 #708〜#722 の runtime 30ファイルと、本番に同一の既存テスト7ファイルの差分。検証にだけあるテスト・E2E・基準画像・資料は同期していない)。
- **アクト紹介のX投稿用画像(予告ポスター、2026-11-09)。** 公開完了カードの「投稿用画像を作る」から、論理 1200×675(2400×1350、PNG。5MB超は JPEG)の予告ポスターを生成し、保存・コピー・共有(スマホ)できる。描画コアは #728(`js/act-poster-layout.js`・`js/act-poster-render.js`)、画面は `js/showcase-poster-panel.js`(文面は `js/act-poster-text.js`)。仕様は `docs/ACT_POSTER_SPEC.md`。
  日付(最大24文字)とキャッチ(最大40文字、初期値はトレーラー本文の最後の行)はタブの sessionStorage にアクトごとに覚えるだけで、DB・Storage は変えない。「X に投稿」の文面も、RL・ライター・HO一覧つきになった。生成画面に Dela Gothic One / Noto Sans JP 700・900 / Orbitron 700・900 の `<link>` を足した。
  **権利表記**(`POSTER_RIGHTS_NOTICE` + 著作権表記を最下行の左右に置く、検証 #731)の文言は、作者が現行のもので確定した(2026-11-10)。本番へも同期済み(本番 #280、`6537d2d`。確定にあたるコメントの変更は検証 #733 / 本番 #281)。
- **保留中の作業(2026-11-04、LOADING の残り)。** ユーザーが「大分改善された」ので一旦これでよしとし、保留にした(`docs/ACT_SHOWCASE_SCENES.md` §6.2):
  - (2) 最初の黒を短くする: 描画をブロックする CSS 7本と Google Fonts の CSS を待つ約5.4秒(Slow 4G+CPU 4倍)が残っている。Google Fonts の CSS を描画をブロックしない形にし、LOADING の文字に使う最小限のフォント(英数字)だけを先に読む。
  - (3〜5) 先読み・進捗・時間切れ: LOADING で先に読む素材(`showcase_data` と `scenes` から決める。必須はデータと、使う文字だけのフォント。先読みはキャスト画像最大6枚・ゲスト画像・背景)、進捗は `bootlog` に素材ごとの行(`DATA`・`FONT`・`CAST IMAGES 2/3`・`GUEST 0/2`、件数ベース)、時間切れは画像6秒(代替表示 `scan-failed.webp` で先に進み、届いたら差し替える)・全体8秒・フォント2.5秒(#660)。データ15秒は(6)で済んだ。
  - ゲスト画像のサムネイル化: ゲストの画像が原寸 PNG(約1MB × 2)で、Slow 4G では21秒台まで帯域を取る。Supabase の画像変換(Pro機能)には頼らず、アップロード時に小さい版も作る方式を、別の変更として提案する。
- 生成画面(PC幅)の基準画像は、title の B を入れた時(#657)に「TITLE の欄」が増えたのに、TRAILER の1つだけの状態のまま、比較が通っていた(ready の B で3つになった時に気づいて #670 で更新した)。理由は特定できていない(撮影の時に、選択欄の描画が間に合っていなかった可能性もある)。生成画面の比較が不安定に落ちたら、まずこれを疑う。
- `act-showcase-key-style`(KEY STYLE)の CI での揺らぎは**対応済み**(検証 #678、2026-11-05)。アクセスボタンが先に出て、クリックの受付が後から整う競合だったので、受付の状態を待つ形に直した。

- **擬似要素のあとに `:where()` を置いた不正な CSS(2026-11-05、handout-assign B の実装中に見つけ、全 CSS を調べた)。** `.a:after:where(…)` はブラウザが規則ごと(宣言も、セレクタ一覧の他のセレクタも)警告なしに捨てる(`CSS.supports("selector(.a:after:where(.b))")` は false。正しくは `.a:where(.b):after`)。`css-next/` の142ファイル・6499規則・5848セレクタを、Chromium の `CSS.supports("selector(…)")` で全部調べた結果、捨てられる規則は6つ。(1)**不正なのは2つだけ**: `css-next/pages/act-showcase-patterns.css` の trailer B の読み上げのキャレット(`.neotokyo-trailer-b__copy[data-typing="true"] .neotokyo-sequence__readout-read:after:where(…)` とその reduced-motion 版)。打鍵中の点滅するキャレットが出ていない。画面比較は打鍵のあとの状態なので気づかなかった。(2)残り4つは、ブラウザ固有の擬似要素で不正ではない(Chromium が知らないだけ): `css-next/editor/editor.css` の `::-moz-range-track`・`::-moz-range-thumb` ×2(Firefox 用)、`css-next/pages/act-showcase-standard.css` の `::-webkit-details-marker`(Safari 用)。A・title B・ready B・handout-assign B・テーマ層には無い。handout-assign B は正しい順で書き、`tests/act-showcase-assign-b-css.test.mjs` で禁止している。全 CSS を対象にした禁止は `tests/css-pseudo-element-order.test.mjs`(既存の2規則は、直すまで例外として明記。直すと例外のリストから外す必要があり、外し忘れると落ちる)。trailer B の2規則は、別の小さな PR(2026-11-05)で正しい順に直した(キャレットが打鍵中に出る。打鍵のあとの画面比較は変わらない)。`KNOWN_INVALID` は空。
- **CI の残りの課題(2026-11-07 見直し)。**
  - (済)Act showcase E2E のシャードの割り方(2026-11-26)。#681 の3シャードは Playwright の `--shard` が件数で割るため時間が揃わず(2026-11-25 の実測で 23分40秒 / 14分55秒 / 5分27秒。重い spec の `scene-ready-b`・`contrast`・`mobile-overflow`・`assign-cards` が前のほうに集まる)、
    spec ファイルごとの所要時間の表(`tests/e2e/shard-weights.json`)をもとに自分で割り振る4シャードにした(`scripts/e2e-shard-plan.mjs`)。各シャードは約11分の見込み。実行ごとの時間はジョブのサマリ(planned / time)で見る。表の更新の手順は `docs/TESTING_STRATEGY.md` 第6節。
  - `act-showcase-contrast` の intron が、CPU 4倍・3並列の負荷をかけると落ちる(20回とも。CI では起きていない)。タイトル画面の RULER クレジット(`.neotokyo-sequence__ruler-credit`)が、点灯の途中の色で測られる(コントラスト 1.06:1 など)。`settle` を「有限の CSS アニメーションの完了待ち」に変えても直らなかったので、取り消した。原因は未確定(点灯がアニメーションではなく別の仕組みで進んでいる可能性)。直すなら、まず再現条件(負荷)で、点灯が何で進むかを調べる。
  - (済)docs だけのPRでは画面比較が skipped になり、必須チェックは成功扱いで通る。#683 の CI で確かめた(約13分 → 約3分40秒)。
  - CI の再試行(`retries: 1`)で通ったテストは、シャードの集約サマリの「flaky」欄に出る(0 でなければ、揺らぎとして調べる)。

- 豪華版の共有ヘッダ「MUNICIPAL DATABASE」(`.neotokyo-sequence__brand span`)は、幅 390px の intron(ライトテーマ)でコントラスト比 2.73:1 で、基準の 4.5:1 に届かない(2026-10-28、B の調査で確認)。
  パターン A でも同じように出る既存の問題で、B では直していない。既存のコントラスト E2E(`act-showcase-contrast`)は幅 1440px しか測らないので、これまで見つからなかった。直すなら、
  テーマ層のヘッダの文字色(intron)と、スマホ幅のコントラスト測定の追加をまとめて扱う(未着手)。

- E2E ASSIGN の `flip=fast` は、手元の Docker で `ci-act-showcase` を全部まとめて回すと、負荷で落ちることがある(2026-10-26、検証 #628 で確認。
  そのファイルだけで回すと通り、CI でも通る)。手元でこれだけ落ちたら、まずそのファイルだけで再実行する。

- E2E `act-showcase-trailer-readout`(PC・長文)は、手元の Docker(Playwright 1.62.1 イメージ)では main でも落ちる(高さ 1579.9→1626.1)が、
  GitHub の CI では通る。環境差によるもので、手元でこれだけ落ちても変更のせいとはみなさない(2026-10-23 確認)。

- `tests/e2e/act-showcase-assign-cards.spec.js` の ASSIGN は、カード反転の間隔の検査が CI の負荷で落ちることがあった(検証 #592・
  本番 #223)が、検証 #597・本番 #225 で直した。再び落ちたら、予約時刻(`log.scheduled`)の検査と、フレームで見た値(`log.maxFrame`
  を許容に足している)のどちらが落ちたかを見分ける。前者なら演出の遅れ、後者なら計測の粗さ。
- statistics-bureau テーマの `--color-warning` / `--color-success` は淡い色のまま(ライト背景でのコントラスト比 約1.8 / 1.6)。
  `css-next/themes/base-ui.css` の `:root:not([data-theme=...])` の列挙に statistics-bureau が含まれず、テーマ側の定義が
  上書きされているため。統計局テーマの改善は保留中で、直していない。
- `js/cast-cyberscan.js` は独自の `escapeHtml` を持ったまま(`cast.html` が `type="module"` なしの通常スクリプトで読むため
  `js/dom-escape.js` を `import` できない。モジュール化すると実行が遅延し strict mode になり、スキャン演出のタイミングが変わりうる)。
- `js/showcase-guests.js`は対象外(別テーブル`act_showcase_guests`、`image_thumbnail_url`列なし)。
- 閲覧のスタイル技能表は、1200px未満(タブレット等)では従来どおり枠内で横スクロールする(#548 は1200px以上が対象)。
  アウトフィットのように、タブレットでは解説を項目の下の行へ移す方式が使える(未着手)。
- 閲覧の列幅を保存済みの人は、保存した固定幅が優先される。#548 の枠幅への追従は「列幅を初期化」を押すまで効かない。
- 解説の2行表示(#550)は閲覧画面の表だけが対象。簡易表示・モバイル表示・編集画面・troop.html は別の仕組みのまま。
