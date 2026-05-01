import { useEffect, useMemo, useRef, useState } from "react";
import BackgroundFX from "./BackgroundFX.jsx";

const USERS_KEY = "habit.users.v1";
const SESSION_KEY = "habit.session.v1";
const GROUP_OPTIONS = ["Health", "Study", "Fitness", "Other"];
const TARGET_OPTIONS = [
  { label: "Daily (7×/week)", value: 7 },
  { label: "5×/week", value: 5 },
  { label: "3×/week", value: 3 },
  { label: "1×/week", value: 1 },
];

export default function App() {
  const [users, setUsers] = useState(() => loadUsers());
  const [sessionUserId, setSessionUserId] = useState(() => loadSessionUserId());
  const currentUser = useMemo(() => users.find((u) => u.id === sessionUserId) || null, [users, sessionUserId]);

  useEffect(() => {
    saveUsers(users);
  }, [users]);

  useEffect(() => {
    saveSessionUserId(sessionUserId);
  }, [sessionUserId]);

  function handleRegister({ name, email, password, avatar, focus }) {
    const normalizedEmail = email.trim().toLowerCase();
    if (users.some((u) => u.email === normalizedEmail)) {
      return { ok: false, message: "Email already exists. Please log in." };
    }

    const newUser = {
      id: cryptoId(),
      name: name.trim(),
      email: normalizedEmail,
      password,
      avatar: String(avatar || "🌱"),
      focus: normalizeGroup(focus || "Health"),
    };
    const nextUsers = [newUser, ...users];
    setUsers(nextUsers);
    setSessionUserId(newUser.id);
    return { ok: true };
  }

  function handleLogin({ email, password }) {
    const normalizedEmail = email.trim().toLowerCase();
    const match = users.find((u) => u.email === normalizedEmail && u.password === password);
    if (!match) {
      return { ok: false, message: "Invalid email or password." };
    }
    setSessionUserId(match.id);
    return { ok: true };
  }

  function handleLogout() {
    setSessionUserId("");
  }

  if (!currentUser) {
    return (
      <>
        <BackgroundFX effect="aurora" theme="light" enabled />
        <AuthScreen onRegister={handleRegister} onLogin={handleLogin} />
      </>
    );
  }

  return <HabitDashboard user={currentUser} onLogout={handleLogout} />;
}

function AuthScreen({ onRegister, onLogin }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [avatar, setAvatar] = useState("🌱");
  const [focus, setFocus] = useState("Health");
  const [error, setError] = useState("");

  useEffect(() => {
    // keep this screen in light theme by default (simple + readable)
    document.body.classList.remove("theme-dark");
    document.body.setAttribute("data-motion", "on");
  }, []);

  function submitAuth(e) {
    e.preventDefault();
    setError("");
    if (mode === "register") {
      if (!name.trim()) {
        setError("Please enter your name.");
        return;
      }
      const result = onRegister({ name, email, password, avatar, focus });
      if (!result.ok) setError(result.message);
      if (!rememberMe) localStorage.removeItem(SESSION_KEY);
      return;
    }
    const result = onLogin({ email, password });
    if (!result.ok) setError(result.message);
    if (!rememberMe) localStorage.removeItem(SESSION_KEY);
  }

  return (
    <div className="authPage">
      <div className="authShell">
        <div className="authLeft" aria-hidden="true">
          <div className="authBrand">
            <div className="authLogo">{mode === "register" ? avatar : "✨"}</div>
            <div>
              <div className="authBrandTitle">
                <span className="titleAccent">Habit</span> Tracker
              </div>
              <div className="authBrandSubtle">Build consistency, one day at a time.</div>
            </div>
          </div>

          <div className="authIllustration">
            <div className="habitSticker habitSticker--a">
              <div className="habitStickerEmoji">📚</div>
              <div className="habitStickerText">Study</div>
            </div>
            <div className="habitSticker habitSticker--b">
              <div className="habitStickerEmoji">🥗</div>
              <div className="habitStickerText">Health</div>
            </div>
            <div className="habitSticker habitSticker--c">
              <div className="habitStickerEmoji">🏃‍♂️</div>
              <div className="habitStickerText">Fitness</div>
            </div>
          </div>

          <div className="authTip">
            Tip: pick a weekly target like <strong>1×/week</strong> for “once in 7 days”.
          </div>
        </div>

        <section className="card authCard authRight">
          <h1 className="authTitle">
            {mode === "register" ? "Create your account" : "Welcome back"}
          </h1>
          <p className="subtle authSubtle">
            {mode === "register" ? "Set up your profile and start tracking habits." : "Log in to keep your streak going."}
          </p>

          <div className="authTabs">
            <button className={`btn btn--ghost btnSmall ${mode === "login" ? "is-active" : ""}`} type="button" onClick={() => setMode("login")}>
              Login
            </button>
            <button className={`btn btn--ghost btnSmall ${mode === "register" ? "is-active" : ""}`} type="button" onClick={() => setMode("register")}>
              Register
            </button>
          </div>

          <div className="authOAuthRow">
            <button className="btn btn--ghost authOAuthBtn" type="button" onClick={() => setError("OAuth is a backend feature. Follow the Supabase steps to enable it.")}>
              Continue with Google
            </button>
            <button className="btn btn--ghost authOAuthBtn" type="button" onClick={() => setError("OAuth is a backend feature. Follow the Supabase steps to enable it.")}>
              Continue with GitHub
            </button>
          </div>

          <div className="authDivider">
            <span>or</span>
          </div>

          <form className="authForm" onSubmit={submitAuth}>
            {mode === "register" ? (
              <>
                <div className="authRow2">
                  <div className="authField">
                    <div className="authLabel subtle">Name</div>
                    <input className="input" type="text" placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} required />
                  </div>
                  <div className="authField">
                    <div className="authLabel subtle">Avatar</div>
                    <select className="input select" value={avatar} onChange={(e) => setAvatar(e.target.value)}>
                      {["🌱", "🔥", "⭐", "🧠", "🧘‍♀️", "🏃‍♂️", "📚", "💧"].map((a) => (
                        <option key={a} value={a}>
                          {a}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="authField">
                  <div className="authLabel subtle">Your focus</div>
                  <select className="input select" value={focus} onChange={(e) => setFocus(e.target.value)}>
                    {GROUP_OPTIONS.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            ) : null}

            <div className="authField">
              <div className="authLabel subtle">Email</div>
              <input className="input" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>

            <div className="authField">
              <div className="authLabel subtle">Password</div>
              <div className="authPasswordRow">
                <input
                  className="input authPasswordInput"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button className="btn btn--ghost btnSmall" type="button" onClick={() => setShowPassword((v) => !v)} aria-label="Toggle password visibility">
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <div className="authFooterRow">
              <label className="authCheck subtle">
                <input type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} /> Remember me
              </label>
              <button className="btn btn--ghost btnSmall" type="button" onClick={() => setError("Forgot password requires a backend. Use Supabase Auth to enable it.")}>
                Forgot password?
              </button>
            </div>

            {error ? <div className="authError">{error}</div> : null}

            <button className="btn btn--primary" type="submit">
              {mode === "register" ? "Create account" : "Login"}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}

function HabitDashboard({ user, onLogout }) {
  const habitsKey = `habits.v1.${user.id}`;
  const prefsKey = `habits.uiPrefs.v1.${user.id}`;

  const [habits, setHabits] = useState(() => loadHabits(habitsKey));
  const [uiPrefs, setUiPrefs] = useState(() => loadUiPrefs(prefsKey));
  const [name, setName] = useState("");
  const [group, setGroup] = useState("Health");
  const [targetPerWeek, setTargetPerWeek] = useState(5);
  const inputRef = useRef(null);

  const todayKey = dateKey(new Date());
  const days = useMemo(() => getRecentDays(7), [todayKey]);

  useEffect(() => {
    saveHabits(habitsKey, habits);
  }, [habitsKey, habits]);

  useEffect(() => {
    saveUiPrefs(prefsKey, uiPrefs);
    document.body.classList.toggle("theme-dark", uiPrefs.theme === "dark");
    document.body.classList.toggle("compact-mode", uiPrefs.compact);
    document.body.classList.toggle("layout-focus", uiPrefs.layout === "focus");
    document.body.setAttribute("data-bg-effect", uiPrefs.backgroundEffect || "aurora");
    document.body.setAttribute("data-motion", uiPrefs.motion === false ? "off" : "on");
  }, [prefsKey, uiPrefs]);

  const { doneToday, pct } = useMemo(() => {
    const total = habits.length;
    const done = habits.reduce((acc, h) => acc + (h.history?.[todayKey] ? 1 : 0), 0);
    const percent = total === 0 ? 0 : Math.round((done / total) * 100);
    return { doneToday: done, pct: percent };
  }, [habits, todayKey]);

  const celebrationKey = `celebrate.${todayKey}.${doneToday}.${habits.length}`;
  const shouldCelebrate = useMemo(() => {
    if (habits.length === 0) return false;
    return doneToday === habits.length;
  }, [doneToday, habits.length]);

  const xp = useMemo(() => calculateXP(habits), [habits]);
  const level = useMemo(() => xpToLevel(xp), [xp]);
  const bestStreak = useMemo(() => calculateBestStreakAcrossHabits(habits), [habits]);

  const visibleHabits = useMemo(() => {
    if (uiPrefs.viewFilter === "pending") {
      return habits.filter((h) => !h.history?.[todayKey]);
    }
    return habits;
  }, [habits, todayKey, uiPrefs.viewFilter]);

  const grouped = useMemo(() => groupHabits(visibleHabits), [visibleHabits]);
  const groupsInUse = useMemo(() => {
    const ordered = GROUP_OPTIONS.filter((g) => grouped[g]?.length);
    for (const g of Object.keys(grouped)) {
      if (!GROUP_OPTIONS.includes(g)) ordered.push(g);
    }
    return ordered;
  }, [grouped]);

  function addHabit(e) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;

    const habit = {
      id: cryptoId(),
      name: trimmed,
      group: normalizeGroup(group),
      targetPerWeek: clampInt(targetPerWeek, 1, 7, 5),
      createdAt: Date.now(),
      history: {},
    };

    setHabits((prev) => [habit, ...prev]);
    setName("");
    inputRef.current?.focus();
  }

  function toggleHabitDoneOnDate(id, dayKey) {
    setHabits((prev) =>
      prev.map((h) => {
        if (h.id !== id) return h;
        const nextHistory = { ...(h.history || {}) };
        nextHistory[dayKey] = !Boolean(nextHistory[dayKey]);
        return { ...h, history: nextHistory };
      }),
    );
  }

  function deleteHabit(id) {
    setHabits((prev) => prev.filter((h) => h.id !== id));
  }

  function clearToday() {
    setHabits((prev) =>
      prev.map((h) => ({
        ...h,
        history: { ...(h.history || {}), [todayKey]: false },
      })),
    );
  }

  function cycleBackgroundEffect() {
    const order = ["aurora", "sunset", "mesh"];
    const idx = order.indexOf(uiPrefs.backgroundEffect || "aurora");
    const next = order[(idx + 1) % order.length];
    setUiPrefs((prev) => ({ ...prev, backgroundEffect: next }));
  }

  return (
    <div className="app">
      <BackgroundFX
        effect={uiPrefs.backgroundEffect || "aurora"}
        theme={uiPrefs.theme || "light"}
        enabled={uiPrefs.motion !== false}
        celebrate={shouldCelebrate}
        key={celebrationKey}
      />

      <header className="header">
        <div className="header__text">
          <h1>
            <span className="titleAccent">Habit</span> Tracker
          </h1>
          <p className="subtle">Welcome, {user.name}. Build consistency, one day at a time.</p>
        </div>
        <div className="headerRight">
          <div className="today" aria-label="Today">
            {formatTodayLabel(new Date())}
          </div>
          <button
            className="btn btn--ghost themeToggle"
            type="button"
            onClick={() =>
              setUiPrefs((prev) => ({
                ...prev,
                theme: prev.theme === "dark" ? "light" : "dark",
              }))
            }
          >
            {uiPrefs.theme === "dark" ? "Light mode" : "Dark mode"}
          </button>
          <button className="btn btn--ghost themeToggle" type="button" onClick={onLogout}>
            Logout
          </button>
        </div>
      </header>

      <main className="main">
        <section className="card">
          <form className="form" autoComplete="off" onSubmit={addHabit}>
            <label className="sr-only" htmlFor="habitName">
              Habit name
            </label>
            <input
              ref={inputRef}
              id="habitName"
              className="input"
              type="text"
              placeholder="Add a habit (e.g., Walk 10 minutes)"
              maxLength={40}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <label className="sr-only" htmlFor="habitGroup">
              Category
            </label>
            <select
              id="habitGroup"
              className="input select"
              value={group}
              onChange={(e) => setGroup(e.target.value)}
            >
              {GROUP_OPTIONS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>

            <label className="sr-only" htmlFor="habitTarget">
              Weekly target
            </label>
            <select
              id="habitTarget"
              className="input select"
              value={targetPerWeek}
              onChange={(e) => setTargetPerWeek(Number(e.target.value))}
            >
              {TARGET_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>

            <button className="btn btn--primary" type="submit">
              Add
            </button>
          </form>
          <div className="hint subtle">Tip: tap Done Today or day boxes to mark completion.</div>
        </section>

        <section className="card">
          <div className="sectionHeader">
            <h2 className="sectionTitle">Your habits</h2>
            <div className="meta subtle">{habits.length === 1 ? "1 habit" : `${habits.length} habits`}</div>
          </div>

          <div className="statsStrip" aria-label="Quick stats">
            <div className="statPill">
              <div className="statLabel subtle">Level</div>
              <div className="statValue">{level}</div>
            </div>
            <div className="statPill">
              <div className="statLabel subtle">XP</div>
              <div className="statValue">{xp}</div>
            </div>
            <div className="statPill">
              <div className="statLabel subtle">Best streak</div>
              <div className="statValue">{bestStreak}d</div>
            </div>
            <div className="statPill">
              <div className="statLabel subtle">All done?</div>
              <div className="statValue">{shouldCelebrate ? "Yes" : "Not yet"}</div>
            </div>
          </div>

          <div className="toolbar">
            <button
              className={`btn btn--ghost btnSmall ${uiPrefs.viewFilter === "all" ? "is-active" : ""}`}
              type="button"
              onClick={() => setUiPrefs((prev) => ({ ...prev, viewFilter: "all" }))}
            >
              Show all
            </button>
            <button
              className={`btn btn--ghost btnSmall ${uiPrefs.viewFilter === "pending" ? "is-active" : ""}`}
              type="button"
              onClick={() => setUiPrefs((prev) => ({ ...prev, viewFilter: "pending" }))}
            >
              Pending today
            </button>
            <button
              className={`btn btn--ghost btnSmall ${uiPrefs.compact ? "is-active" : ""}`}
              type="button"
              onClick={() => setUiPrefs((prev) => ({ ...prev, compact: !prev.compact }))}
            >
              Compact view
            </button>
            <button
              className={`btn btn--ghost btnSmall ${uiPrefs.layout === "focus" ? "is-active" : ""}`}
              type="button"
              onClick={() =>
                setUiPrefs((prev) => ({
                  ...prev,
                  layout: prev.layout === "focus" ? "default" : "focus",
                }))
              }
            >
              {uiPrefs.layout === "focus" ? "Default layout" : "Focus layout"}
            </button>
            <button className="btn btn--ghost btnSmall" type="button" onClick={cycleBackgroundEffect}>
              Background: {capitalize(uiPrefs.backgroundEffect || "aurora")}
            </button>
            <button
              className={`btn btn--ghost btnSmall ${uiPrefs.motion === false ? "" : "is-active"}`}
              type="button"
              onClick={() => setUiPrefs((prev) => ({ ...prev, motion: prev.motion === false ? true : false }))}
              aria-label="Toggle background motion"
            >
              Motion: {uiPrefs.motion === false ? "Off" : "On"}
            </button>
            <button className="btn btn--danger btnSmall" type="button" onClick={clearToday}>
              Clear today
            </button>
          </div>

          <div className="progressCard" aria-label="Today progress">
            <div className="progressTop">
              <div className="progressLabel subtle">Today</div>
              <div className="progressValue">{habits.length === 0 ? "0%" : `${pct}% (${doneToday}/${habits.length})`}</div>
            </div>
            <div className="progressBar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label={`Today progress: ${pct}%`}>
              <div className="progressFill" style={{ width: `${pct}%` }} />
            </div>
          </div>

          <ul className="list" aria-live="polite">
            {groupsInUse.map((groupName) => (
              <GroupSection
                key={groupName}
                groupName={groupName}
                items={grouped[groupName] || []}
                days={days}
                onToggleDate={toggleHabitDoneOnDate}
                onDelete={deleteHabit}
              />
            ))}
          </ul>

          {visibleHabits.length === 0 ? <div className="empty subtle">No habits in this view yet.</div> : null}
        </section>
      </main>

      <footer className="footer subtle">Saved locally in your browser.</footer>
    </div>
  );
}

function GroupSection({ groupName, items, days, onToggleDate, onDelete }) {
  if (!items.length) return null;
  return (
    <>
      <li className="groupHeader">{groupName}</li>
      {items.map((habit) => (
        <HabitRow key={habit.id} habit={habit} days={days} onToggleDate={onToggleDate} onDelete={onDelete} />
      ))}
    </>
  );
}

function HabitRow({ habit, days, onToggleDate, onDelete }) {
  const streak = calculateStreak(habit.history || {});
  const completedCount = countCompletedInRange(habit.history || {}, days.map((d) => d.key));
  const target = clampInt(habit.targetPerWeek, 1, 7, 5);
  const today = days.find((d) => d.isToday);
  const isDoneToday = Boolean(today && habit.history?.[today.key]);
  const onTrack = completedCount >= target;

  return (
    <li className="item">
      <div className="item__name">
        <span className="habitTitle" title={habit.name}>
          {habit.name}
        </span>
      </div>

      <div className="item__info">
        <span className="badge" title="Current streak">
          Streak: <strong className="badgeValue">{streak}</strong>
        </span>
        <span className="badge" title="Progress vs weekly target (last 7 days)">
          Target: <strong className="badgeValue">{completedCount}/{target}</strong>
        </span>
        <span className={`badge ${onTrack ? "badge--good" : "badge--warn"}`} title="On track status">
          {onTrack ? "On track" : "Catch up"}
        </span>
      </div>

      <div className="week" role="group" aria-label="Last 7 days">
        {days.map((d) => {
          const checked = Boolean(habit.history?.[d.key]);
          const cls = ["dayBox"];
          if (checked) cls.push("dayBox--checked");
          if (d.isToday) cls.push("dayBox--today");
          const aria = checked ? `Completed on ${d.fullLabel}` : `Not completed on ${d.fullLabel}`;
          return (
            <button key={d.key} className={cls.join(" ")} type="button" onClick={() => onToggleDate(habit.id, d.key)} aria-label={aria} title={d.fullLabel}>
              <span className="dayBox__dow">{d.dow}</span>
              <span className="dayBox__num">{d.num}</span>
              <span className="dayBox__check" aria-hidden="true" />
            </button>
          );
        })}
      </div>

      <div className="actions">
        {today ? (
          <button
            className={`btn btnSmall ${isDoneToday ? "btn--ghost" : "btn--success"}`}
            type="button"
            onClick={() => onToggleDate(habit.id, today.key)}
            aria-label={isDoneToday ? "Undo today's completion" : "Mark habit as done today"}
          >
            {isDoneToday ? "Undo Today" : "Done Today"}
          </button>
        ) : null}
        <button className="btn btn--danger btnSmall" type="button" onClick={() => onDelete(habit.id)} aria-label="Delete habit">
          Delete
        </button>
      </div>
    </li>
  );
}

function loadHabits(storageKey) {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((h) => h && typeof h === "object")
      .map((h) => ({
        id: String(h.id || cryptoId()),
        name: String(h.name || "Untitled habit"),
        group: normalizeGroup(h.group),
        targetPerWeek: clampInt(h.targetPerWeek, 1, 7, 5),
        createdAt: Number(h.createdAt || Date.now()),
        history: (h.history && typeof h.history === "object" ? h.history : {}) || {},
      }));
  } catch {
    return [];
  }
}

function saveHabits(storageKey, habits) {
  localStorage.setItem(storageKey, JSON.stringify(habits));
}

function loadUiPrefs(storageKey) {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return { theme: "light", compact: false, viewFilter: "all", layout: "default", backgroundEffect: "aurora", motion: true };
    const parsed = JSON.parse(raw);
    return {
      theme: parsed?.theme === "dark" ? "dark" : "light",
      compact: Boolean(parsed?.compact),
      viewFilter: parsed?.viewFilter === "pending" ? "pending" : "all",
      layout: parsed?.layout === "focus" ? "focus" : "default",
      backgroundEffect: normalizeBackgroundEffect(parsed?.backgroundEffect),
      motion: parsed?.motion === false ? false : true,
    };
  } catch {
    return { theme: "light", compact: false, viewFilter: "all", layout: "default", backgroundEffect: "aurora", motion: true };
  }
}

function saveUiPrefs(storageKey, prefs) {
  localStorage.setItem(storageKey, JSON.stringify(prefs));
}

function loadUsers() {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((u) => u && typeof u === "object")
      .map((u) => ({
        id: String(u.id || cryptoId()),
        name: String(u.name || "User"),
        email: String(u.email || "").toLowerCase(),
        password: String(u.password || ""),
      }));
  } catch {
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function loadSessionUserId() {
  return localStorage.getItem(SESSION_KEY) || "";
}

function saveSessionUserId(userId) {
  if (!userId) {
    localStorage.removeItem(SESSION_KEY);
    return;
  }
  localStorage.setItem(SESSION_KEY, userId);
}

function cryptoId() {
  if (window.crypto && typeof window.crypto.randomUUID === "function") {
    return window.crypto.randomUUID();
  }
  return `h_${Math.random().toString(16).slice(2)}_${Date.now().toString(16)}`;
}

function normalizeGroup(value) {
  const v = String(value || "").trim();
  if (!v) return "Other";
  return v[0].toUpperCase() + v.slice(1);
}

function normalizeBackgroundEffect(value) {
  return ["aurora", "sunset", "mesh"].includes(value) ? value : "aurora";
}

function capitalize(value) {
  const str = String(value || "");
  return str ? str[0].toUpperCase() + str.slice(1) : "";
}

function groupHabits(items) {
  /** @type {Record<string, any[]>} */
  const out = {};
  for (const h of items) {
    const g = normalizeGroup(h.group);
    if (!out[g]) out[g] = [];
    out[g].push(h);
  }
  return out;
}

function dateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatTodayLabel(date) {
  const weekday = date.toLocaleDateString(undefined, { weekday: "short" });
  const month = date.toLocaleDateString(undefined, { month: "short" });
  const day = date.getDate();
  return `${weekday}, ${month} ${day}`;
}

function getRecentDays(count) {
  const out = [];
  const today = new Date();
  const todayKey = dateKey(today);
  for (let i = count - 1; i >= 0; i -= 1) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = dateKey(d);
    const dow = d.toLocaleDateString(undefined, { weekday: "short" });
    const num = String(d.getDate());
    const month = d.toLocaleDateString(undefined, { month: "short" });
    const fullLabel = `${dow}, ${month} ${d.getDate()}`;
    out.push({ key, dow, num, fullLabel, isToday: key === todayKey });
  }
  return out;
}

function countCompletedInRange(history, keys) {
  let total = 0;
  for (const k of keys) {
    if (history[k]) total += 1;
  }
  return total;
}

function calculateStreak(history) {
  const today = new Date();
  const todayKey = dateKey(today);

  let cursor = new Date(today);
  if (!history[todayKey]) {
    cursor.setDate(cursor.getDate() - 1);
  }

  let count = 0;
  while (true) {
    const key = dateKey(cursor);
    if (!history[key]) break;
    count += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return count;
}

function clampInt(value, min, max, fallback) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  const r = Math.round(n);
  return Math.max(min, Math.min(max, r));
}

function calculateBestStreak(history) {
  // longest consecutive run ending at any day in history
  const keys = Object.keys(history || {}).filter((k) => history[k]).sort();
  if (!keys.length) return 0;
  const set = new Set(keys);
  let best = 0;
  for (const k of keys) {
    const d = new Date(`${k}T00:00:00`);
    const prev = new Date(d);
    prev.setDate(prev.getDate() - 1);
    const prevKey = dateKey(prev);
    if (set.has(prevKey)) continue; // not a start
    let run = 0;
    let cur = new Date(d);
    while (set.has(dateKey(cur))) {
      run += 1;
      cur.setDate(cur.getDate() + 1);
    }
    if (run > best) best = run;
  }
  return best;
}

function calculateBestStreakAcrossHabits(habits) {
  let best = 0;
  for (const h of habits) {
    const b = calculateBestStreak(h.history || {});
    if (b > best) best = b;
  }
  return best;
}

function calculateXP(habits) {
  // Simple, stable XP: total completions across all habits (all time)
  let total = 0;
  for (const h of habits) {
    const hist = h.history || {};
    for (const k of Object.keys(hist)) {
      if (hist[k]) total += 1;
    }
  }
  return total;
}

function xpToLevel(xp) {
  // mild curve: level increments every ~ (level^2 * 6) XP
  let level = 1;
  while (xp >= level * level * 6) level += 1;
  return level;
}
