import { useEffect, useMemo, useState } from 'react'
import { Check, ChevronRight, CircleHelp, ExternalLink, Github, Plus } from 'lucide-react'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'

type Level = { id: string; label: string; color?: string }
type Question = {
  id: string
  level: string
  topic?: string
  title: string
  tags?: string[]
  answer: string
  practice?: string
}
type QuestionData = { levels: Level[]; questions: Question[] }

const sourceStorageKey = 'interview-atlas-source'
const completedStorageKey = 'interview-atlas-completed'
const defaultLevels: Level[] = [
  { id: 'basic', label: '基礎', color: 'mint' },
  { id: 'intermediate', label: '中級', color: 'blue' },
  { id: 'advanced', label: '応用', color: 'orange' },
]

function validateData(value: unknown): QuestionData {
  if (!value || typeof value !== 'object' || !Array.isArray((value as QuestionData).questions)) {
    throw new Error('JSONに questions 配列がありません。')
  }
  const candidate = value as QuestionData
  if (!candidate.questions.every((question) => question.id && question.title && question.level && question.answer)) {
    throw new Error('各問題に id / title / level / answer が必要です。')
  }
  return {
    levels: Array.isArray(candidate.levels) && candidate.levels.length ? candidate.levels : defaultLevels,
    questions: candidate.questions,
  }
}

function readCompleted(): Set<string> {
  try {
    const saved = JSON.parse(localStorage.getItem(completedStorageKey) || '[]')
    return new Set(Array.isArray(saved) ? saved : [])
  } catch {
    return new Set()
  }
}

function Sidebar({ levels, questions, source, onLoad }: {
  levels: Level[]
  questions: Question[]
  source: 'sample' | 'github'
  onLoad: (url: string) => Promise<void>
}) {
  const [url, setUrl] = useState(() => localStorage.getItem(sourceStorageKey) || '')
  const [error, setError] = useState('')
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  async function connect() {
    if (!url.trim()) { setError('Raw URLを入力してください。'); return }
    setLoading(true)
    setError('')
    try {
      await onLoad(url.trim())
      localStorage.setItem(sourceStorageKey, url.trim())
      setOpen(false)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : '読み込みに失敗しました。')
    } finally {
      setLoading(false)
    }
  }

  return <aside className="sidebar">
    <a className="brand" href="#" aria-label="Interview Atlas ホーム"><span className="brand-mark">i<span>.</span></span><span className="brand-name">interview<span>atlas</span></span></a>
    <div className="side-label level-label">難易度</div>
    <nav className="level-nav" aria-label="難易度">
      {levels.map((level, index) => <div className="side-link level-link" key={level.id}>
        <span className={`level-dot ${level.color || 'blue'}`} />LEVEL {index + 1}
        <span className="side-count">{questions.filter((question) => question.level === level.id).length}</span>
      </div>)}
    </nav>
    <div className="sidebar-bottom">
      <div className="source-card">
        <div className="source-top"><span className="source-dot" />問題集の同期</div>
        <p>{source === 'github' ? 'GitHubと同期済み' : 'サンプル問題を表示中'}</p>
        <Dialog open={open} onOpenChange={(next) => { setOpen(next); if (next) setError('') }}>
          <DialogTrigger asChild>
            <Button variant="ghost" className="source-action"><Github /> GitHubと接続 <ExternalLink /></Button>
          </DialogTrigger>
          <DialogContent className="source-dialog-content">
            <DialogHeader>
              <span className="section-kicker">CONNECT YOUR LIBRARY</span>
              <DialogTitle>GitHubの問題集を読み込む</DialogTitle>
              <DialogDescription>GitHubに置いた <code>questions.json</code> のRaw URLを入力してください。登録後は次回から自動で読み込みます。</DialogDescription>
            </DialogHeader>
            <label className="url-label" htmlFor="repoUrl">Raw URL</label>
            <Input id="repoUrl" type="url" value={url} onChange={(event) => setUrl(event.target.value)} placeholder="https://raw.githubusercontent.com/.../questions.json" className="url-input" />
            {error && <p className="dialog-error" role="alert">{error}</p>}
            <DialogFooter className="dialog-actions">
              <DialogClose asChild><Button variant="outline" className="cancel-button">キャンセル</Button></DialogClose>
              <Button onClick={connect} disabled={loading} className="connect-button">{loading ? '読み込み中…' : <>読み込む <ChevronRight /></>}</Button>
            </DialogFooter>
            <div className="format-hint"><CircleHelp /><span>JSONの形式はリポジトリ内の <code>questions.json</code> を参照してください。</span></div>
          </DialogContent>
        </Dialog>
      </div>
      <div className="profile"><div className="avatar">Y</div><div><strong>My workspace</strong><small>Personal library</small></div><span className="profile-dots">···</span></div>
    </div>
  </aside>
}

function QuestionCard({ question, number, done, onToggleDone }: {
  question: Question
  number: number
  done: boolean
  onToggleDone: (id: string) => void
}) {
  return <Accordion type="single" collapsible className={`question-card ${done ? 'is-done' : ''}`}>
    <AccordionItem value={question.id} className="question-accordion-item">
      <AccordionTrigger className="question-toggle">
        <span className="question-number">{String(number).padStart(2, '0')}</span>
        <span className="question-main">
          <span className="question-title">{question.title}</span>
          <span className="question-meta">
            {question.topic && <span>{question.topic}</span>}
            {question.tags?.map((tag) => <Badge variant="secondary" className="tag" key={tag}>{tag}</Badge>)}
          </span>
        </span>
      </AccordionTrigger>
      <AccordionContent className="answer-inner">
        <div className="answer-section"><span className="answer-label"><i />解説</span><p>{question.answer}</p></div>
        {question.practice && <div className="practice-box"><span className="practice-label"><span>✳</span>実務での例</span><p>{question.practice}</p></div>}
        <Button variant="ghost" className="mark-done" onClick={() => onToggleDone(question.id)}>
          {done ? <><Check /> 学習済み</> : <><Plus /> 学習済みにする</>}
        </Button>
      </AccordionContent>
    </AccordionItem>
  </Accordion>
}

export default function App() {
  const [data, setData] = useState<QuestionData>({ levels: defaultLevels, questions: [] })
  const [source, setSource] = useState<'sample' | 'github'>('sample')
  const [done, setDone] = useState<Set<string>>(() => readCompleted())
  const [loadError, setLoadError] = useState('')
  const levels = useMemo(() => data.levels, [data.levels])

  async function loadUrl(url: string) {
    const response = await fetch(url, { cache: 'no-store' })
    if (!response.ok) throw new Error(`読み込みに失敗しました（HTTP ${response.status}）。URLと公開設定を確認してください。`)
    const nextData = validateData(await response.json())
    setData(nextData)
    setSource(url.includes('raw.githubusercontent.com') ? 'github' : 'sample')
    setLoadError('')
  }

  useEffect(() => {
    const savedUrl = localStorage.getItem(sourceStorageKey)
    const initialUrl = savedUrl || `${import.meta.env.BASE_URL}questions.json`
    loadUrl(initialUrl).catch((cause: unknown) => {
      setLoadError(cause instanceof Error ? cause.message : '問題データを読み込めませんでした。')
    })
  }, [])

  function toggleDone(id: string) {
    setDone((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      localStorage.setItem(completedStorageKey, JSON.stringify([...next]))
      return next
    })
  }

  return <div className="app-shell">
    <Sidebar levels={levels} questions={data.questions} source={source} onLoad={loadUrl} />
    <main className="main-content question-content">
      {loadError && <div className="load-error" role="alert">{loadError}</div>}
      {!data.questions.length && !loadError && <div className="loading-state">問題を読み込み中…</div>}
      {levels.map((level) => {
        const items = data.questions.filter((question) => question.level === level.id)
        if (!items.length) return null
        return <section className="level-section" key={level.id}>
          <div className="level-heading">
            <span className={`level-pill ${level.color || 'blue'}`}><i />{level.label}</span>
            <span className="level-rule" />
            <span className="level-total">{items.length} QUESTIONS</span>
          </div>
          <div className="question-cards">
            {items.map((question, index) => <QuestionCard key={question.id} question={question} number={index + 1} done={done.has(question.id)} onToggleDone={toggleDone} />)}
          </div>
        </section>
      })}
      {!!data.questions.length && !levels.some((level) => data.questions.some((question) => question.level === level.id)) && <div className="empty-state">問題の難易度設定が levels と一致しません。</div>}
    </main>
  </div>
}
