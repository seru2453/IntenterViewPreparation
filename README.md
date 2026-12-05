# Interview Atlas

React・Vite・TypeScriptで作った、技術面接対策の個人用アプリです。問題は難易度ごとに表示し、開くと解説と実務での例を確認できます。UIには無料のshadcn/uiコンポーネントを使っています。

## 起動

```sh
npm install
npm run dev
```

表示されたローカルURLをブラウザで開きます。

## GitHubの問題集を接続

1. `questions.json` を自分のGitHubリポジトリにコピーして問題を追加します。
2. GitHub上でJSONファイルを開き、**Raw** を選んでRaw URLをコピーします。
3. アプリ左下の「GitHubと接続」からURLを登録します。

URLはブラウザに保存され、次回起動時に再読み込みします。リポジトリは公開状態にしてください。問題データの例は同梱の `questions.json` を参照してください。

```json
{
  "levels": [
    { "id": "basic", "label": "基礎", "color": "mint" },
    { "id": "intermediate", "label": "中級", "color": "blue" },
    { "id": "advanced", "label": "応用", "color": "orange" }
  ],
  "questions": [
    {
      "id": "unique-question-id",
      "level": "basic",
      "topic": "ネットワーク",
      "title": "問題文をここに書く",
      "tags": ["HTTP", "Web"],
      "answer": "解説を書く",
      "practice": "実務での例を書く"
    }
  ]
}
```

各問題には `id`, `level`, `title`, `answer` が必要です。`practice`, `topic`, `tags` は任意項目です。学習済み状態は問題IDをキーにブラウザ内に保存されます。

## GitHub Pages

このリポジトリをGitHubにpushすると、GitHub Actionsが自動でビルドし、デフォルトブランチへのpush時にGitHub Pagesへ公開します。初回だけ、GitHubリポジトリの **Settings → Pages** で公開元に **GitHub Actions** を選択してください。
