import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Check, ChevronRight, LogIn, LogOut, Plus } from 'lucide-react'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { supabase } from '@/lib/supabase'

type Level = { id: string; label: string; color?: string }
type Question = { id: string; level: string; topic?: string; title: string; tags?: string[]; answer: string; practice?: string }
type QuestionData = { levels: Level[]; questions: Question[] }

const completedStorageKey = 'interview-atlas-completed'
const defaultLevels: Level[] = [
  { id: 'basic', label: '基礎', color: 'mint' },
  { id: 'intermediate', label: '中級', color: 'blue' },
  { id: 'advanced', label: '応用', color: 'orange' },
]

function readCompleted(): Set<string> {
  try {
    const saved = JSON.parse(localStorage.getItem(completedStorageKey) || '[]')
    return new Set(Array.isArray(saved) ? saved : [])
  } catch { return new Set() }
}

function Sidebar({ levels, questions, selectedLevel, onSelectLevel, signedIn, email, onEmailChange, onSignIn, onSignOut }: {
  levels: Level[]
  questions: Question[]
  selectedLevel: string | null
  onSelectLevel: (level: string | null) => void
  signedIn: boolean
  email: string
  onEmailChange: (email: string) => void
  onSignIn: (email: string) => Promise<void>
  onSignOut: () => Promise<void>
}) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  async function sendLoginLink() {
    if (!email.trim()) { setMessage('メールアドレスを入力してください。'); return }
    setLoading(true)
    setMessage('')
    try {
      await onSignIn(email.trim())
      setMessage('ログインリンクをメールに送りました。メールを開いてログインしてください。')
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : 'ログインメールを送信できませんでした。')
    } finally { setLoading(false) }
  }

  return <aside className="sidebar">
    <a className="brand" href="#" aria-label="Interview Atlas ホーム"><span className="brand-mark">i<span>.</span></span><span className="brand-name">interview<span>atlas</span></span></a>
    <div className="side-label level-label">難易度</div>
    <nav className="level-nav" aria-label="難易度">
      {levels.map((level, index) => <button
        type="button"
        className={`side-link level-link${selectedLevel === level.id ? ' active' : ''}`}
        key={level.id}
        aria-pressed={selectedLevel === level.id}
        onClick={() => onSelectLevel(selectedLevel === level.id ? null : level.id)}
      ><span className={`level-dot ${level.color || 'blue'}`} />LEVEL {index + 1}<span className="side-count">{questions.filter((question) => question.level === level.id).length}</span></button>)}
    </nav>
    <div className="sidebar-bottom">
      <div className="source-card">
        <div className="source-top"><span className="source-dot" />問題集</div>
        <p>{supabase ? signedIn ? `${email}でログイン中` : 'ログインして問題を登録' : 'サンプル問題を表示中'}</p>
        {supabase && (signedIn
          ? <Button variant="ghost" className="source-action" onClick={() => void onSignOut()}><LogOut /> ログアウト</Button>
          : <Dialog open={open} onOpenChange={(next) => { setOpen(next); if (next) setMessage('') }}>
            <DialogTrigger asChild><Button variant="ghost" className="source-action"><LogIn /> ログイン <ChevronRight /></Button></DialogTrigger>
            <DialogContent className="source-dialog-content">
              <DialogHeader><span className="section-kicker">PERSONAL LIBRARY</span><DialogTitle>ログイン</DialogTitle><DialogDescription>登録済みのメールアドレスにログインリンクを送ります。</DialogDescription></DialogHeader>
              <label className="url-label" htmlFor="loginEmail">メールアドレス</label>
              <Input id="loginEmail" type="email" value={email} onChange={(event) => onEmailChange(event.target.value)} placeholder="you@example.com" className="url-input" />
              {message && <p className="dialog-error" role="status">{message}</p>}
              <DialogFooter className="dialog-actions"><Button variant="outline" className="cancel-button" onClick={() => setOpen(false)}>閉じる</Button><Button onClick={() => void sendLoginLink()} disabled={loading} className="connect-button">{loading ? '送信中…' : <>リンクを送信 <ChevronRight /></>}</Button></DialogFooter>
            </DialogContent>
          </Dialog>)}
      </div>
      <div className="profile"><div className="avatar">I</div><div><strong>My workspace</strong><small>Personal library</small></div><span className="profile-dots">···</span></div>
    </div>
  </aside>
}

function QuestionCard({ question, number, done, onToggleDone }: { question: Question; number: number; done: boolean; onToggleDone: (id: string) => void }) {
  return <Accordion type="single" collapsible className={`question-card ${done ? 'is-done' : ''}`}>
    <AccordionItem value={question.id} className="question-accordion-item">
      <AccordionTrigger className="question-toggle">
        <span className="question-number">{String(number).padStart(2, '0')}</span>
        <span className="question-main"><span className="question-title">{question.title}</span><span className="question-meta">{question.topic && <span>{question.topic}</span>}{question.tags?.map((tag) => <Badge variant="secondary" className="tag" key={tag}>{tag}</Badge>)}</span></span>
      </AccordionTrigger>
      <AccordionContent className="answer-inner">
        <div className="answer-section"><span className="answer-label"><i />解説</span><p>{question.answer}</p></div>
        {question.practice && <div className="practice-box"><span className="practice-label"><span>✳</span>実務での例</span><p>{question.practice}</p></div>}
        <Button variant="ghost" className="mark-done" onClick={() => onToggleDone(question.id)}>{done ? <><Check /> 学習済み</> : <><Plus /> 学習済みにする</>}</Button>
      </AccordionContent>
    </AccordionItem>
  </Accordion>
}

export default function App() {
  const [data, setData] = useState<QuestionData>({ levels: defaultLevels, questions: [] })
  const [selectedLevel, setSelectedLevel] = useState<string | null>(null)
  const [email, setEmail] = useState('')
  const [signedIn, setSignedIn] = useState(false)
  const [adding, setAdding] = useState(false)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [loadError, setLoadError] = useState('')
  const [done, setDone] = useState<Set<string>>(() => readCompleted())
  const [form, setForm] = useState({ level: 'basic', topic: '', title: '', tags: '', answer: '', practice: '' })
  const levels = useMemo(() => data.levels, [data.levels])

  async function loadQuestions() {
    if (!supabase) {
      const response = await fetch(`${import.meta.env.BASE_URL}questions.json`, { cache: 'no-store' })
      if (!response.ok) throw new Error(`問題データを読み込めませんでした（HTTP ${response.status}）。`)
      setData(await response.json() as QuestionData)
      return
    }
    const { data: questions, error } = await supabase.from('questions').select('id, level, topic, title, tags, answer, practice').order('created_at', { ascending: true })
    if (error) throw error
    setData({ levels: defaultLevels, questions: questions as Question[] })
    setLoadError('')
  }

  useEffect(() => {
    if (!supabase) {
      loadQuestions().catch((cause: unknown) => setLoadError(cause instanceof Error ? cause.message : '問題データを読み込めませんでした。'))
      return
    }
    let active = true
    supabase.auth.getSession().then(async ({ data: { session }, error }) => {
      if (error) throw error
      if (!active) return
      setSignedIn(Boolean(session))
      if (session?.user.email) setEmail(session.user.email)
      await loadQuestions()
    }).catch((cause: unknown) => setLoadError(cause instanceof Error ? cause.message : 'Supabaseに接続できませんでした。'))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSignedIn(Boolean(session))
      if (session?.user.email) setEmail(session.user.email)
      window.setTimeout(() => { void loadQuestions().catch((cause: unknown) => setLoadError(cause instanceof Error ? cause.message : '問題を読み込めませんでした。')) }, 0)
    })
    return () => { active = false; subscription.unsubscribe() }
  }, [])

  async function signIn(userEmail: string) {
    if (!supabase) return
    const { error } = await supabase.auth.signInWithOtp({ email: userEmail, options: { emailRedirectTo: window.location.origin + import.meta.env.BASE_URL, shouldCreateUser: false } })
    if (error) throw error
  }

  async function signOut() {
    if (!supabase) return
    const { error } = await supabase.auth.signOut()
    if (error) throw error
  }

  async function addQuestion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || !signedIn) return
    setSaving(true)
    setFormError('')
    const question: Question = {
      id: crypto.randomUUID(), level: form.level, topic: form.topic.trim() || 'その他', title: form.title.trim(),
      tags: form.tags.split(/[,，、]/).map((tag) => tag.trim()).filter(Boolean), answer: form.answer.trim(), practice: form.practice.trim(),
    }
    const { error } = await supabase.from('questions').insert(question)
    if (error) setFormError(error.message)
    else {
      setForm({ level: 'basic', topic: '', title: '', tags: '', answer: '', practice: '' })
      setAdding(false)
      await loadQuestions()
    }
    setSaving(false)
  }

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
    <Sidebar levels={levels} questions={data.questions} selectedLevel={selectedLevel} onSelectLevel={setSelectedLevel} signedIn={signedIn} email={email} onEmailChange={setEmail} onSignIn={signIn} onSignOut={signOut} />
    <main className="main-content question-content">
      {loadError && <div className="load-error" role="alert">{loadError}</div>}
      {!data.questions.length && !loadError && <div className="loading-state">問題を読み込み中…</div>}
      {supabase && signedIn && <div className="library-toolbar"><span>登録済みの問題 {data.questions.length} 件</span><Dialog open={adding} onOpenChange={(open) => { setAdding(open); if (!open) setFormError('') }}>
        <DialogTrigger asChild><Button className="add-question-button"><Plus /> 問題を追加</Button></DialogTrigger>
        <DialogContent className="question-dialog-content">
          <DialogHeader><span className="section-kicker">ADD A QUESTION</span><DialogTitle>問題を登録</DialogTitle><DialogDescription>問題と解説はこの問題集に保存されます。</DialogDescription></DialogHeader>
          <form className="question-form" onSubmit={(event) => void addQuestion(event)}>
            <label htmlFor="questionLevel">難易度</label><select id="questionLevel" value={form.level} onChange={(event) => setForm({ ...form, level: event.target.value })}>{levels.map((level, index) => <option value={level.id} key={level.id}>LEVEL {index + 1} · {level.label}</option>)}</select>
            <label htmlFor="questionTopic">分野</label><Input id="questionTopic" value={form.topic} onChange={(event) => setForm({ ...form, topic: event.target.value })} placeholder="データベース" />
            <label htmlFor="questionTags">タグ</label><Input id="questionTags" value={form.tags} onChange={(event) => setForm({ ...form, tags: event.target.value })} placeholder="SQL, パフォーマンス" />
            <label htmlFor="questionTitle">問題文</label><textarea id="questionTitle" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="面接で聞かれる質問" required rows={3} />
            <label htmlFor="questionAnswer">解説</label><textarea id="questionAnswer" value={form.answer} onChange={(event) => setForm({ ...form, answer: event.target.value })} placeholder="回答の要点や考え方" required rows={5} />
            <label htmlFor="questionPractice">実務での例</label><textarea id="questionPractice" value={form.practice} onChange={(event) => setForm({ ...form, practice: event.target.value })} placeholder="実際の開発現場での例" rows={4} />
            {formError && <p className="dialog-error" role="alert">{formError}</p>}
            <DialogFooter className="dialog-actions"><Button type="button" variant="outline" className="cancel-button" onClick={() => setAdding(false)}>キャンセル</Button><Button type="submit" disabled={saving} className="connect-button">{saving ? '保存中…' : '登録する'}</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog></div>}
      {levels.map((level) => {
        if (selectedLevel && selectedLevel !== level.id) return null
        const items = data.questions.filter((question) => question.level === level.id)
        if (!items.length) return null
        return <section className="level-section" key={level.id}>
          <div className="level-heading"><span className={`level-pill ${level.color || 'blue'}`}><i />{level.label}</span><span className="level-rule" /><span className="level-total">{items.length} QUESTIONS</span></div>
          <div className="question-cards">{items.map((question, index) => <QuestionCard key={question.id} question={question} number={index + 1} done={done.has(question.id)} onToggleDone={toggleDone} />)}</div>
        </section>
      })}
    </main>
  </div>
}
