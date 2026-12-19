import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  Search,
  ChevronDown,
  Bookmark,
  TrendingUp,
  ArrowRight,
  ArrowLeft,
  ChevronRight,
  ChevronLeft,
  Menu,
  X,
  SlidersHorizontal,
  UserRound,
} from "lucide-react";
import { api } from "./api";
import Desk from "./Desk";
import "./style.css";

const url = () =>
  location.pathname.startsWith("/story/")
    ? location.pathname.slice(1)
    : location.hash.slice(1) || "home";
const go = (path) => {
  history.pushState(
    null,
    "",
    path.startsWith("story/") ? "/" + path : "/#" + path,
  );
  window.dispatchEvent(new Event("popstate"));
};
const date = (x) =>
  new Date(x.published_at).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
const logo = (
  <a className="brand" href="/">
    <img src="/assets/mark.svg" alt="" />
    VIXA
  </a>
);
function Photo({ x }) {
  return (
    <img
      className="photo"
      src={x.thumbnail}
      alt=""
      onError={(e) => {
        e.currentTarget.onerror = null;
        if (!e.currentTarget.src.endsWith("/photos/5.jpg"))
          e.currentTarget.src = "/photos/5.jpg";
      }}
    />
  );
}
function Link({ x, children, className }) {
  return (
    <a
      href={"/story/" + x.id}
      className={className}
      onClick={(e) => {
        if (!e.metaKey && !e.ctrlKey && !e.shiftKey) {
          e.preventDefault();
          go("story/" + x.id);
        }
      }}
    >
      {children}
    </a>
  );
}
function App() {
  const [route, R] = useState(url),
    [me, M] = useState(null),
    [saved, B] = useState([]),
    [topics, T] = useState([]),
    [err, E] = useState(""),
    [busy, W] = useState(false),
    [menu, U] = useState(false),
    [drop, D] = useState(false),
    [version, V] = useState(0),
    [ready, A] = useState(false);
  const [page, params = ""] = route.split("?"),
    p = new URLSearchParams(params),
    [view, id] = page.split("/");
  const [data, L] = useState(null),
    [filters, F] = useState(false);
  const home = view === "home";
  async function task(fn) {
    if (busy) return;
    W(true);
    E("");
    try {
      await fn();
    } catch (e) {
      E(e.message);
    } finally {
      W(false);
    }
  }
  async function profile() {
    const [user, items] = await Promise.all([api("me"), api("bookmarks")]);
    M(user);
    B(items);
  }
  function logout() {
    sessionStorage.removeItem("token");
    M(null);
    B([]);
  }
  useEffect(() => {
    function changed() {
      U(false);
      D(false);
      E("");
      R(url());
      window.scrollTo(0, 0);
    }
    function expired() {
      logout();
      go("login");
      E("Session expired. Sign in again.");
    }
    window.addEventListener("popstate", changed);
    window.addEventListener("expired", expired);
    if (sessionStorage.getItem("token"))
      profile()
        .catch((e) => E(e.message))
        .finally(() => A(true));
    else A(true);
    return () => {
      window.removeEventListener("popstate", changed);
      window.removeEventListener("expired", expired);
    };
  }, []);
  useEffect(() => {
    api("categories")
      .then(T)
      .catch((e) => E(e.message));
  }, [version]);
  useEffect(() => {
    let active = true;
    L(null);
    document.title = "VIXA — Technology news & insights";
    async function load() {
      if (home) {
        const [latest, trending] = await Promise.all([
          api("articles?size=7"),
          api("articles?sort=trending&size=5"),
        ]);
        return { latest: latest.items, top: trending.items };
      }
      if (view === "story") {
        const item = await api("articles/" + id);
        if (active) document.title = item.title + " | VIXA";
        return { item };
      }
      if (["latest", "trending", "search"].includes(view))
        return api(
          "articles?" + params + (view === "trending" ? "&sort=trending" : ""),
        );
      return {};
    }
    load()
      .then((v) => {
        if (active) L({ ...v, route });
      })
      .catch((e) => {
        if (active) {
          E(e.message);
          L({ failed: true });
        }
      });
    return () => {
      active = false;
    };
  }, [route, version]);
  const login = () => {
    sessionStorage.setItem("return", route);
    go("login");
  };
  function mark(x) {
    const has = saved.some((i) => i.id === x.id);
    return (
      <button
        className="mark"
        aria-label={has ? "Remove bookmark" : "Bookmark story"}
        aria-pressed={has}
        disabled={busy}
        onClick={() => {
          if (!me) {
            sessionStorage.setItem("pendingSave", String(x.id));
            login();
            return;
          }
          task(async () => {
            await api("bookmarks/" + x.id, has ? "DELETE" : "PUT");
            B(await api("bookmarks"));
          });
        }}
      >
        <Bookmark fill={has ? "currentColor" : "none"} />
      </button>
    );
  }
  const topic = (x) => (
    <a className="tag" href={"/#latest?category=" + x.category_id}>
      {x.category}
    </a>
  );
  const meta = (x) => (
    <div className="meta">
      {x.author} <span>·</span> {date(x)}
    </div>
  );
  function cards(list) {
    return list.length ? (
      <div className="grid">
        {list.map((x) => (
          <article key={x.id}>
            <Link x={x}>
              <Photo x={x} />
            </Link>
            <div className="row">
              {topic(x)}
              {mark(x)}
            </div>
            <Link x={x}>
              <h3>{x.title}</h3>
            </Link>
            {meta(x)}
          </article>
        ))}
      </div>
    ) : (
      <div className="empty">
        No stories here yet. <a href="/#latest">Browse all stories →</a>
      </div>
    );
  }
  const heading = (title) => (
    <div className="title">
      <h2>{title}</h2>
    </div>
  );
  function front() {
    let [lead, ...more] = data.latest;
    if (!lead) return cards([]);
    return (
      <>
        <div className="feature">
          <div className="lead">
            <Link x={lead}>
              <Photo x={lead} />
              <div className="shade" />
              <div className="leadcopy">
                <span className="badge">{lead.category}</span>
                <h1>{lead.title}</h1>
                {meta(lead)}
              </div>
            </Link>
            {mark(lead)}
          </div>
          <aside>
            <div className="row">
              <h2>
                <TrendingUp /> Trending
              </h2>
              <a className="more" href="/#trending">
                View all <ArrowRight />
              </a>
            </div>
            {data.top
              .filter((x) => x.id !== lead.id)
              .slice(0, 4)
              .map((x, i) => (
                <Link className="rank" key={x.id} x={x}>
                  <b>0{i + 1}</b>
                  <div>
                    <h4>{x.title}</h4>
                    <div className="meta">
                      <strong>{x.category}</strong> · {date(x)}
                    </div>
                  </div>
                </Link>
              ))}
          </aside>
        </div>
        <div className="row latest">
          {heading("Latest news")}
          <a className="more" href="/#latest">
            View all <ArrowRight />
          </a>
        </div>
        {cards(more)}
      </>
    );
  }
  function change(key, value) {
    if (value) p.set(key, value);
    else p.delete(key);
    if (key !== "page") p.delete("page");
    go(view + "?" + p);
  }
  function feed() {
    const n = Number(p.get("page") || 0),
      ct = topics.find((t) => t.id === Number(p.get("category")));
    return (
      <>
        <div className="row">
          {heading(
            view === "search"
              ? "Search results"
              : view === "trending"
                ? "Trending"
                : ct?.name || "Latest news",
          )}
          <button className="light" onClick={() => F(!filters)}>
            <SlidersHorizontal />
            Filters
          </button>
        </div>
        {view === "search" && (
          <p>
            {data.total} results for “{p.get("q")}”
          </p>
        )}
        {view === "trending" && (
          <p>
            Ranked by saves in the past seven days, then by publication date.
          </p>
        )}
        <div className="chips">
          {[{ id: "", name: "All" }, ...topics].map((t) => (
            <button
              key={t.id}
              className={
                String(t.id) === (p.get("category") || "") ? "active" : ""
              }
              onClick={() => change("category", t.id)}
            >
              {t.name}
            </button>
          ))}
        </div>
        {(filters || p.has("from") || p.has("to") || p.has("sort")) && (
          <div className="filters">
            <label>
              From
              <input
                type="date"
                value={p.get("from") || ""}
                onChange={(e) => change("from", e.target.value)}
              />
            </label>
            <label>
              Through
              <input
                type="date"
                value={p.get("to") || ""}
                onChange={(e) => change("to", e.target.value)}
              />
            </label>
            {view !== "trending" && (
              <label>
                Sort by
                <select
                  value={p.get("sort") || "latest"}
                  onChange={(e) => change("sort", e.target.value)}
                >
                  <option value="latest">Newest first</option>
                  <option value="oldest">Oldest first</option>
                  <option value="trending">Trending</option>
                </select>
              </label>
            )}
            <button
              onClick={() => {
                F(false);
                go(
                  view === "search"
                    ? "search?q=" + encodeURIComponent(p.get("q"))
                    : view,
                );
              }}
            >
              Reset
            </button>
          </div>
        )}
        {cards(data.items)}
        {data.total > 6 && (
          <div className="pagination">
            <button
              aria-label="Previous page"
              disabled={!n}
              onClick={() => change("page", n - 1)}
            >
              <ChevronLeft />
            </button>
            {n + 1} / {Math.ceil(data.total / 6)}
            <button
              aria-label="Next page"
              disabled={(n + 1) * 6 >= data.total}
              onClick={() => change("page", n + 1)}
            >
              <ChevronRight />
            </button>
          </div>
        )}
      </>
    );
  }
  function story(x) {
    return (
      <div className="story">
        <div className="row">
          {topic(x)}
          {mark(x)}
        </div>
        <h1>{x.title}</h1>
        <p>{x.description}</p>
        {meta(x)}
        <Photo x={x} />
        {x.content.split(/\n+/).map((s, i) => (
          <p key={i}>{s}</p>
        ))}
        <a className="more" href="/#latest">
          <ArrowLeft /> More stories
        </a>
      </div>
    );
  }
  function account() {
    const signup = view === "register";
    return (
      <form
        className="panel"
        onSubmit={(e) => {
          e.preventDefault();
          const { name, email, password } = Object.fromEntries(
            new FormData(e.target),
          );
          task(async () => {
            if (signup)
              await api("register", "POST", { name, email, password });
            const result = await api("login", "POST", { email, password });
            sessionStorage.setItem("token", result.token);
            const pending = sessionStorage.getItem("pendingSave");
            sessionStorage.removeItem("pendingSave");
            if (pending) await api("bookmarks/" + pending, "PUT");
            await profile();
            const back = sessionStorage.getItem("return");
            sessionStorage.removeItem("return");
            go(back || "profile");
          });
        }}
      >
        <h2>{signup ? "Create account" : "Sign in"}</h2>
        <p>Save stories and find them on any device.</p>
        {signup && (
          <label>
            Name
            <input required name="name" maxLength={80} />
          </label>
        )}
        <label>
          Email
          <input name="email" required type="email" maxLength="254" />
        </label>
        <label>
          Password
          <input
            type="password"
            name="password"
            required
            minLength={10}
            maxLength={72}
            placeholder="At least 10 characters"
          />
        </label>
        <button className="primary" disabled={busy}>
          {signup ? "Create account" : "Sign in"}
        </button>
        <a className="more" href={signup ? "/#login" : "/#register"}>
          {signup ? "Already a member? Sign in" : "Create a free account"}
        </a>
      </form>
    );
  }
  function body() {
    if (!ready || !data || (!data.failed && data.route !== route))
      return <p role="status">Loading VIXA…</p>;
    if (data.failed) return <a href="/">Back to home</a>;
    if (home) return front();
    if (view === "story") return story(data.item);
    if (["latest", "search", "trending"].includes(view)) return feed();
    if (["login", "register"].includes(view)) return account();
    if (["profile", "bookmarks", "admin", "edit"].includes(view) && !me)
      return (
        <div className="empty">
          <button className="primary" onClick={login}>
            Sign in to continue
          </button>
        </div>
      );
    if (view === "bookmarks")
      return (
        <>
          {heading("Bookmarks")}
          {cards(saved)}
        </>
      );
    if (view === "profile")
      return (
        <div className="panel">
          <h2>{me.name}</h2>
          <p>
            {me.email} · {me.role.toLowerCase()}
          </p>
          <a className="more" href="/#bookmarks">
            {saved.length} saved stories <ArrowRight />
          </a>
          {me.role === "ADMIN" && <a href="/#admin">Editorial desk</a>}
          <button
            className="light"
            onClick={() => {
              logout();
              go("home");
            }}
          >
            Sign out
          </button>
        </div>
      );
    if (me?.role === "ADMIN" && ["admin", "edit"].includes(view))
      return (
        <Desk
          key={version}
          {...{ view, id, topics, task, busy, go }}
          refresh={() => {
            V((v) => v + 1);
            profile().catch((e) => E(e.message));
          }}
        />
      );
    return (
      <div className="empty">
        404 · Page unavailable. <a href="/">Return home</a>
      </div>
    );
  }
  return (
    <>
      <header>
        <div className="wrap bar">
          {logo}
          <nav className={menu ? "open" : ""}>
            {["Home", "Latest", "Trending"].map((k) => (
              <a
                key={k}
                href={"/#" + k.toLowerCase()}
                aria-current={view === k.toLowerCase() ? "page" : undefined}
              >
                {k}
              </a>
            ))}
            <div className="drop">
              <button onClick={() => D(!drop)} aria-expanded={drop}>
                Categories <ChevronDown />
              </button>
              {drop && (
                <div>
                  {topics.map((t) => (
                    <a key={t.id} href={"/#latest?category=" + t.id}>
                      {t.name}
                    </a>
                  ))}
                </div>
              )}
            </div>
            {me?.role === "ADMIN" && <a href="/#admin">Admin</a>}
          </nav>
          <form
            className="search"
            onSubmit={(e) => {
              e.preventDefault();
              let q = e.target.q.value.trim();
              if (q) go("search?q=" + encodeURIComponent(q));
            }}
          >
            <button aria-label="Search">
              <Search />
            </button>
            <input
              name="q"
              maxLength={120}
              type="search"
              placeholder="Search stories"
              aria-label="Search stories"
            />
          </form>
          <a href="/#bookmarks" aria-label="Bookmarks">
            <Bookmark />
          </a>
          <a className="primary" href={me ? "/#profile" : "/#login"}>
            {me ? (
              <>
                <UserRound /> Profile
              </>
            ) : (
              "Sign in"
            )}
          </a>
          <button className="mobile" aria-label="Menu" onClick={() => U(!menu)}>
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main className="wrap">
        {err && (
          <div role="alert">
            {err}
            <button onClick={() => E("")}>
              <X />
            </button>
          </div>
        )}
        {body()}
      </main>
      <footer>
        <div className="wrap row">
          {logo}
          <span>Technology news &amp; explainers</span>
          <a href="/#latest">Latest</a>
          <a href="/#bookmarks">Bookmarks</a>
        </div>
      </footer>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
