# Interview Atlas

React・Vite・TypeScriptで作った、技術面接対策の個人用アプリです。GitHub Pagesで公開し、Supabaseに問題を保存します。サイトからの登録と、ChatGPTからの直接登録に対応します。

## 開発

```sh
npm install
npm run dev
```

Supabaseを未設定の場合は、`public/questions.json` のサンプル問題を表示します。ローカルでSupabaseを使う場合は `.env.local` を作成します。

```sh
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
```

## Supabaseの初期設定

1. Supabaseでプロジェクトを作成します。
2. SQL Editorで `supabase/migrations/20261206000000_create_questions.sql` を実行し、次に `supabase/seed.sql` を実行します。現在の18問が登録されます。
3. Supabase Authenticationで自分のメールアドレスのユーザーを招待し、一般ユーザーのサインアップを無効にします。アプリはメールのログインリンクで認証します。
4. AuthenticationのURL設定でSite URLを `https://seru2453.github.io/IntenterViewPreparation` にし、Redirect URLに `https://seru2453.github.io/IntenterViewPreparation/**` を追加します。
5. Supabase DashboardのOAuth Serverを有効にし、Dynamic Client Registrationを有効にします。JWT署名方式はES256またはRS256を使います。
6. GitHubリポジトリの **Settings → Secrets and variables → Actions** に以下のRepository secretsを登録します。
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`（SupabaseのPublishable key）
7. GitHub Actionsの再実行または新しいpushで公開サイトを更新します。

問題本文はアプリから誰でも読める公開設定です。登録には招待したアカウントでのログインが必要です。テーブルのRow Level Securityにより、書き込みはログインユーザーに限定されます。

## ChatGPTから問題を登録

Supabase CLI 2.117.0以降を用意し、プロジェクトをリンクして設定と関数を反映します。

```sh
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase config push
supabase functions deploy mcp
```

MCPサーバーURLは `https://YOUR_PROJECT_REF.supabase.co/functions/v1/mcp` です。ChatGPTの **Settings → Connectors** でDeveloper modeを有効にし、Custom connectorとしてこのURLを登録します。初回接続時にSupabaseの認証・許可画面が出ます。接続後、ChatGPTの会話で「この問題をInterview Atlasに登録して」と依頼できます。登録操作はChatGPT側で確認が求められます。

## GitHub Pages

デフォルトブランチへpushするとGitHub Actionsがビルドして自動公開します。Viteは `VITE_SUPABASE_URL` と `VITE_SUPABASE_ANON_KEY` をビルド時に読み込みます。サービスロールキーなどの秘密鍵はブラウザ用の環境変数に設定しないでください。
