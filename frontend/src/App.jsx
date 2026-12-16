import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity, CalendarDays, Check, CheckCircle2, Circle, Clock3,
  LayoutDashboard, ListTodo, LogOut, Menu, Pencil, Plus, Search,
  Settings, ShieldCheck, SlidersHorizontal, Sparkles, Trash2,
  UserRound, X, AlertCircle, ArrowUpRight, LockKeyhole, Zap, Target} from "lucide-react";
import api from "./services/api";
import "./App.css";

const emptyTask = {
  title: "", description: "", priority: "Medium", dueDate: ""
};

function dateInput(value) {
  if (!value) return "";
  const d = new Date(value);
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}

function formatDate(value) {
  if (!value) return "No due date";
  return new Date(value).toLocaleString([], {
    month: "short", day: "numeric", hour: "numeric", minute: "2-digit"
  });
}

function isOverdue(task) {
  return !task.completed && task.dueDate && new Date(task.dueDate) < new Date();
}

function AuthScreen({ onAuth }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { data } = await api.post(`/auth/${mode === "login" ? "login" : "register"}`, form);
      localStorage.setItem("getfly_token", data.token);
      localStorage.setItem("getfly_user", JSON.stringify(data.user));
      onAuth(data.user);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to connect. Check that the backend is running.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-visual">
        <div className="brand brand-light"><span className="brand-mark"><Check size={21}/></span> getfly<span className="brand-dot">.</span></div>
        <div className="visual-copy">
          <span className="eyebrow"><Sparkles size={14}/> MAKE EVERY DAY COUNT</span>
          <h1>Less chaos.<br/>More <span>done.</span></h1>
          <p>A calmer way to organize your work, focus on what matters, and make progress every day.</p>
          <div className="visual-checks">
            <div><CheckCircle2 size={17}/> Your tasks, all in one place</div>
            <div><ShieldCheck size={17}/> Private and secure by design</div>
            <div><Clock3 size={17}/> Stay ahead of every deadline</div>
          </div>
        </div>
        <div className="visual-footer">A little progress each day adds up to big results.</div>
      </section>
      <section className="auth-panel">
        <div className="auth-form-wrap">
          <div className="mobile-brand brand"><span className="brand-mark"><Check size={20}/></span> getfly<span className="brand-dot">.</span></div>
          <span className="eyebrow">{mode === "login" ? "WELCOME BACK" : "GET STARTED"}</span>
          <h2>{mode === "login" ? "Sign in to your space" : "Create your account"}</h2>
          <p className="muted">{mode === "login" ? "Pick up where you left off." : "Build better habits, one task at a time."}</p>
          <form onSubmit={submit} className="auth-form">
            {mode === "register" && <label>Full name<input name="name" value={form.name} onChange={update} placeholder="Your name" required minLength="2"/></label>}
            <label>Email address<input name="email" type="email" value={form.email} onChange={update} placeholder="you@example.com" required/></label>
            <label>Password<input name="password" type="password" value={form.password} onChange={update} placeholder="At least 8 characters" required minLength="8"/></label>
            {error && <div className="error-note"><AlertCircle size={16}/>{error}</div>}
            <button className="primary-btn full-btn" disabled={busy}>{busy ? "Please wait..." : mode === "login" ? "Sign in" : "Create account"} <ArrowUpRight size={17}/></button>
          </form>
          <p className="auth-switch">{mode === "login" ? "New to GetFly?" : "Already have an account?"} <button onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}>{mode === "login" ? "Create an account" : "Sign in"}</button></p>
          <p className="auth-privacy"><LockKeyhole size={13}/> Your tasks are private to your account.</p>
        </div>
      </section>
    </main>
  );
}

function TaskModal({ task, onClose, onSave }) {
  const [form, setForm] = useState(task ? {
    title: task.title || "",
    description: task.description || "",
    priority: task.priority || "Medium",
    dueDate: dateInput(task.dueDate)
  } : emptyTask);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await onSave({ ...form, dueDate: new Date(form.dueDate).toISOString() });
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Could not save this task.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="modal" onSubmit={submit}>
        <div className="modal-head"><div><span className="eyebrow">{task ? "UPDATE TASK" : "NEW TASK"}</span><h2>{task ? "Edit your task" : "Create a task"}</h2></div><button type="button" className="icon-btn" onClick={onClose}><X/></button></div>
        <label>Task title<input autoFocus value={form.title} onChange={e => setForm({...form, title:e.target.value})} placeholder="What needs to get done?" required maxLength="120"/></label>
        <label>Description <span className="optional">Optional</span><textarea rows="3" value={form.description} onChange={e => setForm({...form, description:e.target.value})} placeholder="Add a few details..."/></label>
        <div className="form-two">
          <label>Priority<select value={form.priority} onChange={e => setForm({...form, priority:e.target.value})}><option>Low</option><option>Medium</option><option>High</option></select></label>
          <label>Due date & time<input type="datetime-local" value={form.dueDate} onChange={e => setForm({...form, dueDate:e.target.value})} required/></label>
        </div>
        {error && <div className="error-note"><AlertCircle size={16}/>{error}</div>}
        <div className="modal-actions"><button type="button" className="secondary-btn" onClick={onClose}>Cancel</button><button className="primary-btn" disabled={busy}>{busy ? "Saving..." : task ? "Save changes" : "Add task"} <ArrowUpRight size={16}/></button></div>
      </form>
    </div>
  );
}

function Profile({ user, onUserUpdate }) {
  const [profile, setProfile] = useState({ name: user?.name || "", email: user?.email || "" });
  const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function saveProfile(e) {
    e.preventDefault(); setBusy(true); setMessage(""); setError("");
    try {
      const { data } = await api.patch("/auth/profile", profile);
      const updated = { id: data.id || user.id, name: data.name, email: data.email };
      localStorage.setItem("getfly_user", JSON.stringify(updated));
      onUserUpdate(updated); setMessage("Profile updated successfully.");
    } catch (err) { setError(err.response?.data?.message || "Profile update failed."); }
    finally { setBusy(false); }
  }

  async function changePassword(e) {
    e.preventDefault(); setBusy(true); setMessage(""); setError("");
    try {
      const { data } = await api.patch("/auth/change-password", passwords);
      setMessage(data.message || "Password updated. Please sign in again.");
      setPasswords({ currentPassword: "", newPassword: "" });
      localStorage.removeItem("getfly_token");
      setTimeout(() => window.location.reload(), 1200);
    } catch (err) { setError(err.response?.data?.message || "Password update failed."); }
    finally { setBusy(false); }
  }

  return <div className="profile-page">
    <div className="page-heading"><div><span className="eyebrow">YOUR ACCOUNT</span><h1>Profile & settings</h1><p>Manage your personal details and account security.</p></div></div>
    {message && <div className="success-note"><CheckCircle2 size={16}/>{message}</div>}
    {error && <div className="error-note"><AlertCircle size={16}/>{error}</div>}
    <form className="settings-card" onSubmit={saveProfile}>
      <div className="settings-title"><div className="settings-icon"><UserRound/></div><div><h3>Personal information</h3><p>Update the details associated with your account.</p></div></div>
      <label>Full name<input value={profile.name} onChange={e=>setProfile({...profile,name:e.target.value})} required/></label>
      <label>Email address<input type="email" value={profile.email} onChange={e=>setProfile({...profile,email:e.target.value})} required/></label>
      <button className="primary-btn" disabled={busy}>Save profile <Check size={16}/></button>
    </form>
    <form className="settings-card" onSubmit={changePassword}>
      <div className="settings-title"><div className="settings-icon"><LockKeyhole/></div><div><h3>Change password</h3><p>Choose a strong password with at least 8 characters.</p></div></div>
      <label>Current password<input type="password" value={passwords.currentPassword} onChange={e=>setPasswords({...passwords,currentPassword:e.target.value})} required/></label>
      <label>New password<input type="password" minLength="8" value={passwords.newPassword} onChange={e=>setPasswords({...passwords,newPassword:e.target.value})} required/></label>
      <button className="secondary-btn" disabled={busy}>Update password</button>
    </form>
  </div>;
}

function App() {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("getfly_user")); } catch { return null; }
  });
  const [checking, setChecking] = useState(Boolean(localStorage.getItem("getfly_token")));
  const [page, setPage] = useState("dashboard");
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, completed: 0, overdue: 0, upcoming: 0 });
  const [search, setSearch] = useState("");
  const [priority, setPriority] = useState("All");
  const [status, setStatus] = useState("All");
  const [modal, setModal] = useState(null);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");
  const [apiError, setApiError] = useState("");
  const [mobileNav, setMobileNav] = useState(false);

  const logout = useCallback(() => {
    localStorage.removeItem("getfly_token");
    localStorage.removeItem("getfly_user");
    setUser(null); setTasks([]);
  }, []);

  useEffect(() => {
    if (!localStorage.getItem("getfly_token")) { setChecking(false); return; }
    api.get("/auth/profile")
      .then(({data}) => {
        const validUser = { id: data._id || data.id, name: data.name, email: data.email };
        setUser(validUser);
        localStorage.setItem("getfly_user", JSON.stringify(validUser));
      })
      .catch(logout)
      .finally(() => setChecking(false));
  }, [logout]);

  const loadData = useCallback(async () => {
    if (!user) return;
    setLoading(true); setApiError("");
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (priority !== "All") params.priority = priority;
      if (status !== "All") params.status = status.toLowerCase();
      const [taskResponse, statsResponse] = await Promise.all([
        api.get("/tasks", { params }),
        api.get("/tasks/stats")
      ]);
      setTasks(taskResponse.data);
      setStats(statsResponse.data);
    } catch (err) {
      setApiError(err.response?.data?.message || "Could not load tasks. Please refresh.");
    } finally { setLoading(false); }
  }, [user, search, priority, status]);

  useEffect(() => { loadData(); }, [loadData]);

  const visibleTasks = useMemo(() => {
    if (page === "completed") return tasks.filter(t => t.completed);
    if (page === "upcoming") return tasks.filter(t => !t.completed && !isOverdue(t));
    if (page === "overdue") return tasks.filter(isOverdue);
    if (page === "today") {
      const today = new Date().toDateString();
      return tasks.filter(t => !t.completed && new Date(t.dueDate).toDateString() === today);
    }
    return tasks;
  }, [tasks, page]);

  async function saveTask(payload) {
    if (modal?.task) await api.patch(`/tasks/${modal.task._id}`, payload);
    else await api.post("/tasks", payload);
    setNotice(modal?.task ? "Task updated." : "Task created.");
    await loadData();
  }

  async function toggleTask(task) {
    try {
      await api.patch(`/tasks/${task._id}`, { completed: !task.completed });
      setNotice(task.completed ? "Task reopened." : "Task completed.");
      await loadData();
    } catch (err) { setApiError(err.response?.data?.message || "Could not update task."); }
  }

  async function deleteTask(task) {
    if (!window.confirm(`Delete "${task.title}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/tasks/${task._id}`);
      setNotice("Task deleted.");
      await loadData();
    } catch (err) { setApiError(err.response?.data?.message || "Could not delete task."); }
  }

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 2800);
    return () => clearTimeout(timer);
  }, [notice]);

  if (checking) return <div className="loading-screen"><div className="loader"/><p>Preparing your workspace...</p></div>;
  if (!user) return <AuthScreen onAuth={setUser}/>;

  const navItems = [
    { id: "dashboard", label: "Overview", icon: LayoutDashboard },
    { id: "today", label: "Today", icon: CalendarDays, count: stats.upcoming },
    { id: "upcoming", label: "Upcoming", icon: Clock3, count: stats.upcoming },
    { id: "completed", label: "Completed", icon: CheckCircle2, count: stats.completed }
  ];

  const pageTitle = { dashboard: "My workspace", today: "Today's tasks", upcoming: "Upcoming tasks", completed: "Completed tasks", overdue: "Overdue tasks", profile: "Profile & settings" };
  const dailyQuotes = [
    "Small steps every day create remarkable results.",
    "Keep moving forward, even if progress is slow.",
    "Focus on progress, not perfection.",
    "One finished task is one promise kept to yourself.",
    "Make today count. Your future self will thank you."
  ];
  const dailyQuote = dailyQuotes[new Date().getDate() % dailyQuotes.length];
  const progress = Math.round((stats.completed / Math.max(stats.total, 1)) * 100);

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? "sidebar-open" : ""}`}>
        <div className="brand"><span className="brand-mark"><Check size={20}/></span> getfly<span className="brand-dot">.</span><button className="mobile-close icon-btn" onClick={()=>setMobileNav(false)}><X/></button></div>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="side-nav">
          {navItems.map(item => <button key={item.id} className={`nav-link ${page===item.id?"active":""}`} onClick={()=>{setPage(item.id);setMobileNav(false);}}><item.icon size={18}/><span>{item.label}</span>{item.count>0 && <small>{item.count}</small>}</button>)}
          <button className={`nav-link ${page==="overdue"?"active":""}`} onClick={()=>{setPage("overdue");setMobileNav(false);}}><AlertCircle size={18}/><span>Overdue</span>{stats.overdue>0&&<small className="count-alert">{stats.overdue}</small>}</button>
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-tip"><Sparkles size={17}/><strong>A little progress</strong><p>Every task you finish is a step forward. Keep going!</p></div>
          <button className={`nav-link ${page==="profile"?"active":""}`} onClick={()=>{setPage("profile");setMobileNav(false);}}><Settings size={18}/><span>Settings</span></button>
          <div className="user-mini"><div className="avatar">{user.name?.charAt(0)?.toUpperCase() || "U"}</div><div className="user-mini-info"><strong>{user.name}</strong><span>{user.email}</span></div><button className="icon-btn logout-btn" title="Log out" onClick={logout}><LogOut size={17}/></button></div>
        </div>
      </aside>

      {mobileNav && <button className="nav-backdrop" aria-label="Close navigation" onClick={()=>setMobileNav(false)}/>}
      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu icon-btn" onClick={()=>setMobileNav(true)}><Menu/></button>
          <div className="breadcrumb">Workspace <span>/</span> <strong>{pageTitle[page]}</strong></div>
          <div className="topbar-right"><span className="date-label">{new Date().toLocaleDateString([], {weekday:"short",month:"short",day:"numeric"})}</span><div className="avatar avatar-small">{user.name?.charAt(0)?.toUpperCase() || "U"}</div></div>
        </header>

        <div className="content-area">
          {page === "profile" ? <Profile user={user} onUserUpdate={setUser}/> : <>
            <div className="page-heading">
              <div><span className="eyebrow">TUESDAY, MAKE IT COUNT</span><h1>{pageTitle[page]}</h1><p>{page==="dashboard" ? `Good to see you, ${user.name?.split(" ")[0]}. Here's your progress at a glance.` : "Stay focused and keep moving forward."}</p></div>
              <button className="primary-btn add-task-btn" onClick={()=>setModal({task:null})}><Plus size={18}/> New task</button>
            </div>

            {page==="dashboard" && <section className="welcome-banner">
              <div className="welcome-copy">
                <span className="welcome-kicker"><Sparkles size={14}/> YOUR DAILY RESET</span>
                <h2>Make room for<br/><span>great things.</span></h2>
                <p>Big goals start with small steps. Keep showing up, keep making progress.</p>
                <div className="quote-chip">
                  <span><Zap size={13}/> A LITTLE REMINDER</span>
                  <strong>“{dailyQuote}”</strong>
                </div>
                <div className="welcome-progress">
                  <div><span>Your progress</span><strong>{progress}%</strong></div>
                  <div className="progress-track"><span style={{width: `${progress}%`}}/></div>
                </div>
              </div>
              <div className="welcome-art" aria-hidden="true">
                <div className="art-orbit"/>
                <div className="art-spark art-spark-one">✦</div>
                <div className="art-spark art-spark-two">✧</div>
                <div className="art-main-circle"><Target size={54}/><span>YOU'VE GOT THIS</span></div>
                <div className="art-float art-float-top"><CheckCircle2 size={17}/><span>One step at a time</span></div>
                <div className="art-float art-float-bottom"><Sparkles size={17}/><span>Make today count</span></div>
              </div>
            </section>}

            {page==="dashboard" && <section className="stats-grid">
              <div className="stat-card stat-total"><div className="stat-top"><span>Total tasks</span><span className="stat-icon"><ListTodo size={18}/></span></div><strong>{stats.total}</strong><small>Across your workspace</small></div>
              <div className="stat-card"><div className="stat-top"><span>Pending</span><span className="stat-icon stat-blue"><Clock3 size={18}/></span></div><strong>{stats.pending}</strong><small>Waiting to be done</small></div>
              <div className="stat-card"><div className="stat-top"><span>Completed</span><span className="stat-icon stat-green"><CheckCircle2 size={18}/></span></div><strong>{stats.completed}</strong><small>Great work so far</small></div>
              <div className="stat-card"><div className="stat-top"><span>Overdue</span><span className="stat-icon stat-red"><AlertCircle size={18}/></span></div><strong>{stats.overdue}</strong><small>Need your attention</small></div>
            </section>}

            {page==="dashboard" && <div className="section-heading"><div><h2>Your tasks</h2><p>Everything you need to get done.</p></div><span className="task-total">{tasks.length} shown</span></div>}
            <section className="task-toolbar">
              <div className="search-box"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search tasks..."/></div>
              <div className="filter-control"><SlidersHorizontal size={16}/><select aria-label="Filter by priority" value={priority} onChange={e=>setPriority(e.target.value)}><option value="All">All priorities</option><option>High</option><option>Medium</option><option>Low</option></select></div>
              <div className="filter-control"><Activity size={16}/><select aria-label="Filter by status" value={status} onChange={e=>setStatus(e.target.value)}><option value="All">All statuses</option><option value="Pending">Pending</option><option value="Completed">Completed</option></select></div>
            </section>

            {notice && <div className="success-note"><CheckCircle2 size={16}/>{notice}</div>}
            {apiError && <div className="error-note"><AlertCircle size={16}/>{apiError}<button onClick={loadData}>Retry</button></div>}
            {loading ? <div className="empty-state"><div className="loader"/><p>Loading your tasks...</p></div> :
              visibleTasks.length === 0 ? <div className="empty-state"><div className="empty-icon"><ListTodo size={27}/></div><h3>{search || priority!=="All" || status!=="All" ? "No matching tasks" : "Nothing on your list yet"}</h3><p>{search || priority!=="All" || status!=="All" ? "Try changing your search or filters." : "Add your first task and make today count."}</p>{!search && priority==="All" && status==="All" && <button className="primary-btn" onClick={()=>setModal({task:null})}><Plus size={17}/> Create your first task</button>}</div> :
              <div className="task-list">{visibleTasks.map(task=><article className={`task-card ${task.completed?"task-done":""}`} key={task._id}>
                <button className={`complete-toggle ${task.completed?"is-complete":""}`} title={task.completed?"Reopen task":"Mark complete"} onClick={()=>toggleTask(task)}>{task.completed?<Check size={16}/>:<Circle size={20}/>}</button>
                <div className="task-body"><div className="task-title-row"><h3>{task.title}</h3><span className={`priority priority-${task.priority?.toLowerCase()}`}>{task.priority}</span></div>{task.description&&<p className="task-description">{task.description}</p>}<div className="task-meta"><span className={isOverdue(task)?"overdue-text":""}><CalendarDays size={14}/>{formatDate(task.dueDate)}</span>{isOverdue(task)&&<span className="overdue-tag">Overdue</span>}{task.completed&&<span className="done-tag">Completed</span>}</div></div>
                <div className="task-actions"><button className="icon-btn" title="Edit task" onClick={()=>setModal({task})}><Pencil size={16}/></button><button className="icon-btn delete-action" title="Delete task" onClick={()=>deleteTask(task)}><Trash2 size={16}/></button></div>
              </article>)}</div>
            }
          </>}
          <footer className="app-footer"><span>© 2026 GetFly Technologies</span><span><ShieldCheck size={14}/> Your workspace is private</span></footer>
        </div>
      </main>
      {modal && <TaskModal task={modal.task} onClose={()=>setModal(null)} onSave={saveTask}/>}
    </div>
  );
}

export default App;
