import { readFile, writeFile } from 'node:fs/promises'

const issue = JSON.parse(await readFile(process.env.GITHUB_EVENT_PATH, 'utf8')).issue
const body = issue.body || ''

function field(title) {
  const sections = body.split(/^###\s+/m).slice(1)
  const section = sections.find((part) => part.split('\n', 1)[0].trim() === title)
  return (section?.slice(section.indexOf('\n') + 1) || '').replace(/<!--[^]*?-->/g, '').trim()
}

if (issue.user.login !== process.env.REPOSITORY_OWNER) {
  throw new Error('問題登録はリポジトリ所有者が作成したIssueに限られます。')
}

const levelText = field('難易度').toUpperCase()
const levels = [
  { match: 'LEVEL 1', id: 'basic' },
  { match: 'LEVEL 2', id: 'intermediate' },
  { match: 'LEVEL 3', id: 'advanced' },
]
const level = levels.find((item) => levelText.includes(item.match))
const title = field('問題文')
const answer = field('解説')

if (!level || !title || !answer) {
  throw new Error('Issue本文に「難易度」「問題文」「解説」が必要です。Issueテンプレートを使ってください。')
}

const path = 'public/questions.json'
const data = JSON.parse(await readFile(path, 'utf8'))
const id = `github-issue-${issue.number}`
if (data.questions.some((question) => question.id === id)) {
  console.log(`Issue #${issue.number} はすでに問題集に登録されています。`)
  process.exit(0)
}

const tags = field('タグ').split(/[,，、]/).map((tag) => tag.trim()).filter(Boolean)
const question = {
  id,
  level: level.id,
  topic: field('分野') || 'その他',
  title,
  ...(tags.length ? { tags } : {}),
  answer,
  ...(field('実務での例') ? { practice: field('実務での例') } : {}),
}

data.questions.push(question)
await writeFile(path, `${JSON.stringify(data, null, 2)}\n`)
console.log(`Issue #${issue.number} の問題を ${level.id} に追加しました。`)
