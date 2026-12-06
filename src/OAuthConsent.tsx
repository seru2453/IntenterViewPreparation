import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

type ConsentDetails = {
  authorization_id: string
  client: { name: string }
  redirect_uri: string
  scope: string
}

export default function OAuthConsent() {
  const authorizationId = new URLSearchParams(window.location.search).get('authorization_id')
  const [email, setEmail] = useState('')
  const [details, setDetails] = useState<ConsentDetails | null>(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let active = true
    async function load() {
      if (!supabase) { setError('アプリのSupabase設定がまだ完了していません。'); setLoading(false); return }
      if (!authorizationId) { setError('認証リクエストが見つかりません。'); setLoading(false); return }
      const { data: { session }, error: sessionError } = await supabase.auth.getSession()
      if (sessionError) { setError(sessionError.message); setLoading(false); return }
      if (!session) { setLoading(false); return }
      if (session.user.email) setEmail(session.user.email)
      const { data, error: detailsError } = await supabase.auth.oauth.getAuthorizationDetails(authorizationId)
      if (!active) return
      if (detailsError) setError(detailsError.message)
      else if (!('authorization_id' in data)) window.location.href = data.redirect_url
      else setDetails(data as ConsentDetails)
      setLoading(false)
    }
    void load().catch((cause: unknown) => { if (active) { setError(cause instanceof Error ? cause.message : '認証情報を読み込めませんでした。'); setLoading(false) } })
    return () => { active = false }
  }, [authorizationId])

  async function sendLink() {
    if (!supabase || !authorizationId || !email.trim()) { setError('メールアドレスを入力してください。'); return }
    setBusy(true)
    setError('')
    const { error: signInError } = await supabase.auth.signInWithOtp({ email: email.trim(), options: { emailRedirectTo: window.location.href, shouldCreateUser: false } })
    if (signInError) setError(signInError.message)
    else setMessage('ログインリンクをメールに送りました。メールを開くと認証の確認へ戻ります。')
    setBusy(false)
  }

  async function decide(approve: boolean) {
    if (!supabase || !authorizationId) return
    setBusy(true)
    setError('')
    const result = approve
      ? await supabase.auth.oauth.approveAuthorization(authorizationId)
      : await supabase.auth.oauth.denyAuthorization(authorizationId)
    if (result.error) { setError(result.error.message); setBusy(false); return }
    window.location.href = result.data.redirect_url
  }

  return <main className="oauth-screen"><section className="oauth-card">
    <span className="section-kicker">INTERVIEW ATLAS</span>
    <h1>ChatGPTとの接続</h1>
    {loading ? <p>認証情報を確認しています…</p> : error ? <p className="oauth-error" role="alert">{error}</p> : details ? <>
      <p><strong>{details.client.name}</strong> がInterview Atlasへのアクセスを求めています。</p>
      <div className="oauth-permissions"><strong>許可する操作</strong><ul><li>Interview Atlasの問題一覧を読む</li><li>あなたのアカウントとして問題を追加する</li></ul></div>
      {details.scope && <p className="oauth-scope">要求された権限: {details.scope}</p>}
      <div className="oauth-actions"><button type="button" onClick={() => void decide(false)} disabled={busy} className="oauth-deny">拒否</button><button type="button" onClick={() => void decide(true)} disabled={busy} className="oauth-approve">{busy ? '処理中…' : '許可して接続'}</button></div>
    </> : <>
      <p>ChatGPTと接続するには、登録済みアカウントでログインしてください。</p>
      <label htmlFor="oauthEmail">メールアドレス</label><input id="oauthEmail" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
      {message && <p className="oauth-success" role="status">{message}</p>}
      {error && <p className="oauth-error" role="alert">{error}</p>}
      <button type="button" onClick={() => void sendLink()} disabled={busy} className="oauth-approve">{busy ? '送信中…' : 'ログインリンクを送信'}</button>
    </>}
  </section></main>
}
