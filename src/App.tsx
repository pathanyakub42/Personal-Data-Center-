import { useEffect, useMemo, useState } from 'react'
import {
  ArrowDownLeft, ArrowUpRight, Banknote, Bell, CalendarDays, ChartNoAxesCombined,
  ChevronRight, CircleHelp, Cloud, Eye, EyeOff, FileText, HandCoins, Home,
  LockKeyhole, LogOut, Menu, Plus, Search, Settings, ShieldCheck, Smartphone,
  Wallet, X
} from 'lucide-react'
import { isCloudConfigured, supabase } from './lib/supabase'
import { addEntry, loadEntries, saveEntries } from './lib/store'
import type { Entry, EntryType, Tab } from './types'

const money = (n: number) => new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', maximumFractionDigits: 0
}).format(n)

const today = () => new Date().toISOString().slice(0, 10)

export default function App() {
  const [entries, setEntries] = useState<Entry[]>(loadEntries)
  const [tab, setTab] = useState<Tab>('overview')
  const [showBalances, setShowBalances] = useState(true)
  const [modal, setModal] = useState<EntryType | null>(null)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [form, setForm] = useState({ amount: '', category: 'Other', party: '', note: '' })
  const [toast, setToast] = useState('')

  useEffect(() => { saveEntries(entries) }, [entries])
  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => setUserEmail(data.session?.user.email ?? null))
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setUserEmail(session?.user.email ?? null))
    return () => data.subscription.unsubscribe()
  }, [])

  const totals = useMemo(() => {
    const income = entries.filter(e => e.type === 'income').reduce((s, e) => s + e.amount, 0)
    const expense = entries.filter(e => e.type === 'expense').reduce((s, e) => s + e.amount, 0)
    const dayEntries = entries.filter(e => e.date === today())
    const todayIncome = dayEntries.filter(e => e.type === 'income').reduce((s, e) => s + e.amount, 0)
    const todayExpense = dayEntries.filter(e => e.type === 'expense').reduce((s, e) => s + e.amount, 0)
    return { income, expense, balance: income - expense, todayIncome, todayExpense }
  }, [entries])

  const masked = (n: number) => showBalances ? money(n) : '₹ ••••••'

  async function googleLogin() {
    if (!supabase) { setToast('Cloud login setup pending. Local mode is ready.'); return }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin }
    })
    if (error) setToast(error.message)
  }

  async function signOut() {
    await supabase?.auth.signOut()
    setUserEmail(null)
    setSettingsOpen(false)
  }

  function submitEntry() {
    const amount = Number(form.amount)
    if (!Number.isFinite(amount) || amount <= 0) { setToast('Enter a valid amount'); return }
    const entry: Entry = {
      id: crypto.randomUUID(), type: modal!, amount, category: form.category || 'Other',
      party: form.party.trim(), note: form.note.trim(), date: today(),
      createdAt: new Date().toISOString(), synced: false
    }
    setEntries(addEntry(entry))
    setForm({ amount: '', category: 'Other', party: '', note: '' })
    setModal(null)
    setToast(`${modal === 'income' ? 'Income' : 'Expense'} saved on this device`)
  }

  const filtered = entries.filter(e => {
    const q = search.toLowerCase()
    return `${e.category} ${e.party} ${e.note}`.toLowerCase().includes(q)
  })

  const nav = [
    { id: 'overview' as Tab, label: 'Home', icon: Home },
    { id: 'cashbook' as Tab, label: 'Cashbook', icon: FileText },
    { id: 'udhaar' as Tab, label: 'Udhaar', icon: HandCoins },
    { id: 'attendance' as Tab, label: 'Attendance', icon: CalendarDays },
    { id: 'reports' as Tab, label: 'Reports', icon: ChartNoAxesCombined }
  ]

  return <div className="app-shell">
    <header className="topbar">
      <div className="brand">
        <div className="brand-mark"><span>₹</span></div>
        <div><div className="brand-name">PakkaKhata</div><div className="brand-sub">YOUR MONEY. YOUR RECORD.</div></div>
      </div>
      <div className="top-actions">
        <span className="sync-state"><span className="online-dot" /> Device storage</span>
        <button className="icon-btn" onClick={() => setShowBalances(v => !v)} aria-label="Toggle balances">
          {showBalances ? <Eye size={18}/> : <EyeOff size={18}/>}
        </button>
        <button className="icon-btn" onClick={() => setSettingsOpen(true)} aria-label="Settings"><Settings size={18}/></button>
      </div>
    </header>

    <main className="main-content">
      <div className="welcome-row">
        <div><p className="eyebrow">PERSONAL WORKSPACE</p><h1>{tab === 'overview' ? 'Overview' : nav.find(n => n.id === tab)?.label}</h1>
          <p className="muted">{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}</p>
        </div>
        <button className="primary-btn desktop-add" onClick={() => setModal('income')}><Plus size={18}/> Add entry</button>
      </div>

      {tab === 'overview' && <>
        <section className="wallet-card">
          <div className="wallet-top"><span className="wallet-label"><Wallet size={15}/> TOTAL NET BALANCE</span><span className="wallet-chip">PERSONAL KHATA</span></div>
          <div className="wallet-amount">{masked(totals.balance)}</div>
          <div className="wallet-bottom">
            <div><span className="wallet-small">Income recorded</span><strong>{masked(totals.income)}</strong></div>
            <div><span className="wallet-small">Expenses recorded</span><strong>{masked(totals.expense)}</strong></div>
          </div>
          <div className="wallet-orb orb-one"/><div className="wallet-orb orb-two"/>
        </section>

        <section className="quick-actions">
          <button className="quick-btn income" onClick={() => setModal('income')}><span><ArrowDownLeft/></span><b>Income</b><small>Money received</small></button>
          <button className="quick-btn expense" onClick={() => setModal('expense')}><span><ArrowUpRight/></span><b>Expense</b><small>Money spent</small></button>
          <button className="quick-btn transfer" onClick={() => setToast('Bank accounts and transfers are coming in the next module')}><span><Banknote/></span><b>Transfer</b><small>Move your money</small></button>
          <button className="quick-btn udhaar" onClick={() => setTab('udhaar')}><span><HandCoins/></span><b>Udhaar</b><small>Track lent / taken</small></button>
        </section>

        <section className="section-heading"><div><h2>Cashflow snapshot</h2><p className="muted">All entries saved on this device</p></div><span className="period-pill">ALL TIME</span></section>
        <div className="stats-grid">
          <Stat title="Total income" value={masked(totals.income)} icon={<ArrowDownLeft/>} tone="green"/>
          <Stat title="Total expense" value={masked(totals.expense)} icon={<ArrowUpRight/>} tone="red"/>
          <Stat title="Today's income" value={masked(totals.todayIncome)} icon={<CalendarDays/>} tone="green"/>
          <Stat title="Today's expense" value={masked(totals.todayExpense)} icon={<CalendarDays/>} tone="red"/>
        </div>
        <section className="panel">
          <div className="panel-head"><div><h2>Recent activity</h2><p className="muted">Your latest cashbook entries</p></div><button className="text-btn" onClick={() => setTab('cashbook')}>View all <ChevronRight size={15}/></button></div>
          {entries.length === 0 ? <EmptyState/> : entries.slice(0, 5).map(e => <EntryRow key={e.id} entry={e} masked={!showBalances}/>)}
        </section>
      </>}

      {tab === 'cashbook' && <section className="panel page-panel">
        <div className="panel-head"><div><h2>Cashbook</h2><p className="muted">{entries.length} entries on this device</p></div><button className="primary-btn" onClick={() => setModal('income')}><Plus size={17}/> Add</button></div>
        <div className="search-box"><Search size={17}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search category, party or note"/></div>
        {filtered.length ? filtered.map(e => <EntryRow key={e.id} entry={e} masked={!showBalances}/>) : <EmptyState/>}
      </section>}

      {tab === 'udhaar' && <ComingSoon icon={<HandCoins/>} title="Udhaar ledger" desc="Track money lent and borrowed, partial payments, due dates and reminders."/>}
      {tab === 'attendance' && <ComingSoon icon={<CalendarDays/>} title="Showroom attendance" desc="Check-in, check-out, monthly calendar, payable days and salary estimator."/>}
      {tab === 'reports' && <ComingSoon icon={<ChartNoAxesCombined/>} title="Monthly reports" desc="Income vs expense, category breakdown, account ledger and CSV exports."/>}
    </main>

    <nav className="bottom-nav">{nav.map(n => <button key={n.id} className={tab === n.id ? 'nav-item active' : 'nav-item'} onClick={() => setTab(n.id)}><n.icon size={19}/><span>{n.label}</span></button>)}</nav>

    {modal && <div className="modal-backdrop" onClick={() => setModal(null)}>
      <div className="entry-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-head"><div><p className="eyebrow">NEW CASHBOOK ENTRY</p><h2>{modal === 'income' ? 'Add income' : 'Add expense'}</h2></div><button className="icon-btn" onClick={() => setModal(null)}><X/></button></div>
        <label className="field-label">Amount (₹)</label>
        <input className="amount-input" inputMode="decimal" autoFocus placeholder="0" value={form.amount} onChange={e => setForm({...form, amount: e.target.value})}/>
        <label className="field-label">Category</label>
        <select className="field" value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
          {(modal === 'income' ? ['Salary','Advance Salary','Incentive / Bonus','Commission','Side Income','Family / Gift','Refund / Cashback','Other Income'] : ['Food & Tea','Petrol / Travel','Groceries & Home','Mobile & Recharge','Rent & Bills','Shopping','Medical / Health','Family Expense','EMI / Loan','Other Expense']).map(c => <option key={c}>{c}</option>)}
        </select>
        <label className="field-label">Party / Person (optional)</label><input className="field" placeholder="Person or business name" value={form.party} onChange={e => setForm({...form, party: e.target.value})}/>
        <label className="field-label">Note (optional)</label><textarea className="field note-field" placeholder="Add a short note..." value={form.note} onChange={e => setForm({...form, note: e.target.value})}/>
        <button className="primary-btn submit-btn" onClick={submitEntry}>Save {modal === 'income' ? 'income' : 'expense'} <ChevronRight size={17}/></button>
        <p className="modal-footnote"><ShieldCheck size={14}/> Saved locally on this device. Cloud sync setup comes next.</p>
      </div>
    </div>}

    {settingsOpen && <div className="modal-backdrop" onClick={() => setSettingsOpen(false)}><div className="settings-modal" onClick={e => e.stopPropagation()}>
      <div className="modal-head"><div><p className="eyebrow">PREFERENCES</p><h2>Settings</h2></div><button className="icon-btn" onClick={() => setSettingsOpen(false)}><X/></button></div>
      <div className="setting-line"><div className="setting-icon"><Cloud/></div><div className="setting-copy"><b>Cloud account</b><small>{userEmail || (isCloudConfigured ? 'Not signed in' : 'Not configured yet')}</small></div>{userEmail ? <button className="outline-btn" onClick={signOut}><LogOut size={15}/> Sign out</button> : <button className="outline-btn" onClick={googleLogin}>Google sign-in</button>}</div>
      <div className="setting-line"><div className="setting-icon"><LockKeyhole/></div><div className="setting-copy"><b>App lock</b><small>4-digit PIN setup will be added in the security module</small></div></div>
      <div className="setting-line"><div className="setting-icon"><Bell/></div><div className="setting-copy"><b>Reminders</b><small>Attendance and udhaar notifications coming next</small></div></div>
      <div className="setting-line"><div className="setting-icon"><CircleHelp/></div><div className="setting-copy"><b>Version</b><small>PakkaKhata 1.0.0 · Android-first</small></div></div>
      <p className="settings-note">Never share your Supabase service-role key. The mobile app must only use the publishable/anon key with Row Level Security enabled.</p>
    </div></div>}

    {toast && <div className="toast" onClick={() => setToast('')}>{toast} <X size={14}/></div>}
  </div>
}

function Stat({title, value, icon, tone}:{title:string,value:string,icon:React.ReactNode,tone:string}) {
  return <div className="stat-card"><div className={`stat-icon ${tone}`}>{icon}</div><span>{title}</span><strong>{value}</strong></div>
}
function EntryRow({entry, masked}:{entry:Entry,masked:boolean}) {
  const income = entry.type === 'income'
  return <div className="entry-row"><div className={`entry-icon ${income?'income':'expense'}`}>{income?<ArrowDownLeft size={18}/>:<ArrowUpRight size={18}/>}</div><div className="entry-main"><b>{entry.category}</b><small>{entry.party || entry.note || entry.date} · {entry.date}</small></div><strong className={income?'amount-positive':'amount-negative'}>{masked?'₹ ••••':`${income?'+':'−'}${money(entry.amount)}`}</strong></div>
}
function EmptyState() {
  return <div className="empty-state"><div className="empty-icon"><FileText/></div><b>No entries yet</b><p>Your income and expenses will appear here.</p></div>
}
function ComingSoon({icon,title,desc}:{icon:React.ReactNode,title:string,desc:string}) {
  return <div className="coming-card"><div className="coming-icon">{icon}</div><p className="eyebrow">NEXT MODULE</p><h2>{title}</h2><p>{desc}</p><span className="coming-badge"><Smartphone size={14}/> Module planned</span></div>
}
