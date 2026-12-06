# Interview Atlas

React・Vite・TypeScriptで作った、技術面接対策の個人用アプリです。問題は難易度ごとに表示し、開くと解説と実務での例を確認できます。UIには無料のshadcn/uiコンポーネントを使っています。

## 起動

```sh
npm install
npm run dev
```

表示されたローカルURLをブラウザで開きます。

## ChatGPTから問題を追加

この公開リポジトリの [問題登録フォーム](https://github.com/seru2453/IntenterViewPreparation/issues/new?template=interview-question.yml) に問題を登録すると、GitHub Actionsが `public/questions.json` に取り込み、アプリを自動更新します。ChatGPTで問題と解説を整理したら、次のように依頼してください。

> この問題を登録用に整理して。難易度、分野、タグ、問題文、解説、実務での例に分けて、GitHub Issueに貼れる形にして。

出力された内容を登録フォームに貼り付けてIssueを作成します。登録はリポジトリ所有者のアカウントで作成したIssueに限ります。Issueと問題データは公開されます。

問題データの例は同梱の `public/questions.json` を参照してください。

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
