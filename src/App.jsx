import { useEffect, useMemo, useState } from 'react'
import {
  ArrowUpRight,
  BarChart3,
  Bell,
  Check,
  ChevronDown,
  CircleHelp,
  Command,
  LayoutDashboard,
  ListTodo,
  Plus,
  Search,
  Settings2,
  Sparkles,
} from 'lucide-react'
import SystemBanner from './components/SystemBanner.jsx'
import TaskCard from './components/TaskCard.jsx'
import TaskForm from './components/TaskForm.jsx'
import AnalyticsView from './components/workspace/AnalyticsView.jsx'
import SettingsView from './components/workspace/SettingsView.jsx'
import Navbar from './components/ui/Navbar.jsx'
import About from '../pages/About.jsx'
import Contact from '../pages/Contact.jsx'
import Home from '../pages/Home.jsx'
import Products from '../pages/Products.jsx'
import Service from '../pages/Service.jsx'
import { pageLinks } from '../lib/pageLinks.js'
import './App.css'
import '../pages/pages.css'

const initialTasks = [
  {
    id: 1,
    title: 'Finalize Q4 product roadmap',
    description: 'Align the launch milestones with the product and engineering teams.',
    priority: 'High',
    dueDate: 'Today',
    assignee: 'Alex Morgan',
    initials: 'AM',
    color: 'violet',
    completed: false,
  },
  {
    id: 2,
    title: 'Review customer interview notes',
    description: 'Pull out the recurring themes from this week’s discovery calls.',
    priority: 'Medium',
    dueDate: 'Today',
    assignee: 'You',
    initials: 'SJ',
    color: 'blue',
    completed: false,
  },
  {
    id: 3,
    title: 'Update onboarding flow',
    description: 'Share the latest screens with design for a quick accessibility pass.',
    priority: 'Low',
    dueDate: 'Tomorrow',
    assignee: 'Jamie Chen',
    initials: 'JC',
    color: 'orange',
    completed: false,
  },
  {
    id: 4,
    title: 'Send weekly team update',
    description: 'Summarize this week’s wins and the priorities for next week.',
    priority: 'Low',
    dueDate: 'Nov 25',
    assignee: 'You',
    initials: 'SJ',
    color: 'blue',
    completed: true,
  },
]

const navigation = [
  { label: 'Overview', path: '/', icon: LayoutDashboard },
  { label: 'Tasks', path: '/tasks', icon: ListTodo },
  { label: 'Analytics', path: '/analytics', icon: BarChart3 },
  { label: 'Settings', path: '/settings', icon: Settings2 },
]

const workspaceTitles = {
  '/': 'Overview',
  '/tasks': 'Tasks',
  '/analytics': 'Analytics',
  '/settings': 'Settings',
}

const publicPages = {
  '/home': { title: 'Home', component: Home },
  '/products': { title: 'Products', component: Products },
  '/service': { title: 'Service', component: Service },
  '/about': { title: 'About', component: About },
  '/contact': { title: 'Contact', component: Contact },
}

function Sidebar({ activePath, onNavigate, workspaceName, taskCount }) {
  return (
    <aside className="sidebar">
      <a className="brand" href="/" onClick={(e) => onNavigate(e, '/')} aria-label="PulseWorks home">
        <span className="brand-mark"><span /></span>
        <span>pulseworks<span className="brand-ai">.ai</span></span>
      </a>

      <button className="workspace-switcher" type="button">
        <span className="workspace-avatar">{workspaceName.charAt(0).toUpperCase()}</span>
        <span className="workspace-name"><strong>{workspaceName}</strong><small>Free workspace</small></span>
        <ChevronDown size={16} />
      </button>

      <div className="side-label">WORKSPACE</div>
      <nav className="side-nav" aria-label="Main navigation">
        {navigation.map(({ label, path: navPath, icon: Icon }) => (
          <a
            className={`side-link ${activePath === navPath ? 'active' : ''}`}
            href={navPath}
            key={label}
            onClick={(e) => onNavigate(e, navPath)}
          >
            <Icon size={18} strokeWidth={1.8} />
            <span>{label}</span>
            {navPath === '/tasks' && <span className="nav-count">{taskCount}</span>}
          </a>
        ))}
      </nav>

      <div className="side-label projects-label">YOUR PROJECTS <button type="button" aria-label="Add project"><Plus size={15} /></button></div>
      <a href="/tasks" onClick={(e) => onNavigate(e, '/tasks')} className="project-link"><span className="project-dot dot-purple" /> Website refresh</a>
      <a href="/tasks" onClick={(e) => onNavigate(e, '/tasks')} className="project-link"><span className="project-dot dot-green" /> Mobile app</a>
      <a href="/tasks" onClick={(e) => onNavigate(e, '/tasks')} className="project-link"><span className="project-dot dot-orange" /> Brand identity</a>

      <div className="sidebar-bottom">
        <button className="help-link" type="button"><CircleHelp size={18} /> Help &amp; support</button>
        <button className="help-link" type="button" onClick={(e) => onNavigate(e, '/settings')}><Settings2 size={18} /> Settings</button>
        <div className="profile">
          <span className="profile-avatar">SJ</span>
          <span className="profile-copy"><strong>Shamil John</strong><small>shamil@studionorth.co</small></span>
          <button className="profile-menu" type="button" aria-label="Profile menu"><ChevronDown size={16} /></button>
        </div>
      </div>
    </aside>
  )
}

function Topbar({ query, onQueryChange, pageTitle }) {
  return (
    <header className="topbar">
      <div className="breadcrumb"><span>Workspace</span><span className="crumb-slash">/</span><strong>{pageTitle}</strong></div>
      <div className="topbar-actions">
        <label className="search-box">
          <Search size={16} />
          <input value={query} onChange={(event) => onQueryChange(event.target.value)} placeholder="Search anything..." aria-label="Search tasks" />
          <kbd><Command size={11} /> K</kbd>
        </label>
        <button className="icon-button notification-button" type="button" aria-label="Notifications"><Bell size={18} /><i /></button>
        <button className="top-avatar" type="button" aria-label="Account">SJ</button>
      </div>
    </header>
  )
}

function dateHeading() {
  return new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date())
}

function App() {
  const [tasks, setTasks] = useState(initialTasks)
  const [activeFilter, setActiveFilter] = useState('All tasks')
  const [query, setQuery] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [workspaceName, setWorkspaceName] = useState('Studio North')
  const [aiModel, setAiModel] = useState('openai/gpt-oss-20b')
  const [path, setPath] = useState(() => window.location.pathname.replace(/\/+$/, '') || '/')

  useEffect(() => {
    const handlePopState = () => setPath(window.location.pathname.replace(/\/+$/, '') || '/')
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const visibleTasks = useMemo(() => tasks.filter((task) => {
    const matchesFilter = activeFilter === 'All tasks'
      || (activeFilter === 'In progress' && !task.completed)
      || (activeFilter === 'Completed' && task.completed)
    const matchesQuery = `${task.title} ${task.description} ${task.assignee}`.toLowerCase().includes(query.toLowerCase())
    return matchesFilter && matchesQuery
  }), [activeFilter, query, tasks])
  const completeCount = tasks.filter((task) => task.completed).length
  const openCount = tasks.length - completeCount

  function addTask(task) {
    setTasks((currentTasks) => [{ ...task, id: Date.now(), initials: task.assignee === 'You' ? 'SJ' : 'AM', color: task.assignee === 'You' ? 'blue' : 'violet', completed: false }, ...currentTasks])
    setActiveFilter('All tasks')
    setFormOpen(false)
  }

  function toggleTask(id) {
    setTasks((currentTasks) => currentTasks.map((task) => task.id === id ? { ...task, completed: !task.completed } : task))
  }

  function navigate(event, nextPath) {
    event.preventDefault()
    window.history.pushState({}, '', nextPath)
    setPath(nextPath)
    window.scrollTo(0, 0)
  }

  const page = publicPages[path]
  if (page) {
    const Page = page.component
    return (
      <div className="public-app">
        <Navbar title={page.title} activePath={path} onNavigate={navigate} />
        <Page />
      </div>
    )
  }

  const pageTitle = workspaceTitles[path] || 'Overview'

  return (
    <div className="app-shell">
      <Sidebar activePath={path} onNavigate={navigate} workspaceName={workspaceName} taskCount={openCount} />
      <main className="main-panel">
        <Topbar query={query} onQueryChange={setQuery} pageTitle={pageTitle} />
        <nav className="dashboard-page-nav" aria-label="Pages">
          {pageLinks.map(({ label, href }) => (
            <a href={href} key={href} onClick={(event) => navigate(event, href)}>{label}</a>
          ))}
        </nav>
        <SystemBanner />
        <div className="dashboard-content">
          {path === '/analytics' ? (
            <AnalyticsView tasks={tasks} aiModel={aiModel} />
          ) : path === '/settings' ? (
            <SettingsView
              workspaceName={workspaceName}
              onWorkspaceNameChange={setWorkspaceName}
              aiModel={aiModel}
              onAiModelChange={setAiModel}
            />
          ) : path === '/tasks' ? (
            <section className="tasks-section">
              <div className="section-heading">
                <div><h2>All tasks</h2><p>Manage, filter, and track every task in your workspace.</p></div>
                <button className="primary-button" onClick={() => setFormOpen(true)}><Plus size={16} /> Create task</button>
              </div>
              <div className="task-toolbar">
                <div className="filter-tabs" role="tablist" aria-label="Filter tasks">
                  {['All tasks', 'In progress', 'Completed'].map((filter) => (
                    <button
                      className={`filter-tab ${activeFilter === filter ? 'selected' : ''}`}
                      key={filter}
                      onClick={() => setActiveFilter(filter)}
                      role="tab"
                      aria-selected={activeFilter === filter}
                    >
                      {filter}{filter === 'All tasks' && <span className="tab-count">{tasks.length}</span>}
                    </button>
                  ))}
                </div>
                <button className="sort-button"><span className="sort-dot" /> My tasks <ChevronDown size={14} /></button>
              </div>
              <div className="task-list">
                {visibleTasks.length > 0 ? visibleTasks.map((task) => (
                  <TaskCard task={task} key={task.id} onToggle={() => toggleTask(task.id)} />
                )) : (
                  <div className="empty-state"><span className="empty-icon"><Search size={20} /></span><strong>No tasks found</strong><span>Try another search or create a new task.</span><button className="text-button" onClick={() => { setQuery(''); setActiveFilter('All tasks') }}>Clear filters</button></div>
                )}
              </div>
              <button className="add-task-row" onClick={() => setFormOpen(true)}><span><Plus size={16} /> Add a task</span><kbd>N</kbd></button>
            </section>
          ) : (
            <>
              <div className="welcome-row">
                <div>
                  <p className="eyebrow">{dateHeading()}</p>
                  <h1>Good morning, Shamil <span className="wave">✦</span></h1>
                  <p className="welcome-subtitle">Here’s what’s happening with your workspace today.</p>
                </div>
                <button className="primary-button" onClick={() => setFormOpen(true)}><Plus size={17} /> Create task</button>
              </div>

              <section className="stats-grid" aria-label="Workspace summary">
                <article className="stat-card">
                  <div className="stat-top"><span className="stat-icon lavender"><ListTodo size={18} /></span><span className="stat-trend">+2 this week</span></div>
                  <strong className="stat-number">{tasks.length.toString().padStart(2, '0')}</strong>
                  <span className="stat-label">Total tasks</span>
                  <div className="stat-progress"><span style={{ width: `${tasks.length ? (completeCount / tasks.length) * 100 : 0}%` }} /></div>
                  <small>{completeCount} completed · {openCount} in progress</small>
                </article>
                <article className="stat-card">
                  <div className="stat-top"><span className="stat-icon mint"><Check size={18} /></span><span className="stat-trend">On track</span></div>
                  <strong className="stat-number">{completeCount.toString().padStart(2, '0')}</strong>
                  <span className="stat-label">Tasks completed</span>
                  <div className="stat-progress green-progress"><span style={{ width: `${tasks.length ? (completeCount / tasks.length) * 100 : 0}%` }} /></div>
                  <small>Keep up the great work</small>
                </article>
                <article className="stat-card focus-card">
                  <div className="focus-decoration"><Sparkles size={48} /></div>
                  <div className="stat-top"><span className="stat-icon peach"><Sparkles size={17} /></span><span className="focus-caption">AI WORKSPACE</span></div>
                  <strong className="focus-title">Make space for<br />your best work.</strong>
                  <span className="focus-subtitle">Your team’s knowledge, all in one place.</span>
                  <button className="text-button" onClick={(e) => navigate(e, '/analytics')}>Explore Pulse AI <ArrowUpRight size={14} /></button>
                </article>
              </section>

              <section className="tasks-section">
                <div className="section-heading">
                  <div><h2>Your tasks</h2><p>A little progress each day adds up.</p></div>
                  <button className="secondary-button" onClick={() => setFormOpen(true)}><Plus size={16} /> New task</button>
                </div>
                <div className="task-toolbar">
                  <div className="filter-tabs" role="tablist" aria-label="Filter tasks">
                    {['All tasks', 'In progress', 'Completed'].map((filter) => (
                      <button
                        className={`filter-tab ${activeFilter === filter ? 'selected' : ''}`}
                        key={filter}
                        onClick={() => setActiveFilter(filter)}
                        role="tab"
                        aria-selected={activeFilter === filter}
                      >
                        {filter}{filter === 'All tasks' && <span className="tab-count">{tasks.length}</span>}
                      </button>
                    ))}
                  </div>
                  <button className="sort-button"><span className="sort-dot" /> My tasks <ChevronDown size={14} /></button>
                </div>
                <div className="task-list">
                  {visibleTasks.length > 0 ? visibleTasks.map((task) => (
                    <TaskCard task={task} key={task.id} onToggle={() => toggleTask(task.id)} />
                  )) : (
                    <div className="empty-state"><span className="empty-icon"><Search size={20} /></span><strong>No tasks found</strong><span>Try another search or create a new task.</span><button className="text-button" onClick={() => { setQuery(''); setActiveFilter('All tasks') }}>Clear filters</button></div>
                  )}
                </div>
                <button className="add-task-row" onClick={() => setFormOpen(true)}><span><Plus size={16} /> Add a task</span><kbd>N</kbd></button>
              </section>
            </>
          )}
          <footer className="dashboard-footer"><span>Made for teams that do great things.</span><span><span className="footer-status" /> All changes saved</span></footer>
        </div>
      </main>
      {formOpen && <TaskForm onClose={() => setFormOpen(false)} onSubmit={addTask} />}
    </div>
  )
}

export default App
