import React, { useEffect, useState } from "react";
import { api } from "./api";
export default function Desk({ view, id, topics, task, busy, go, refresh }) {
  const [list, set] = useState(null),
    [problem, error] = useState("");
  useEffect(() => {
    api("admin/articles")
      .then(set)
      .catch((e) => error(e.message));
  }, []);
  if (!list) return <p>{problem || "Opening desk…"}</p>;
  const a = list.find((x) => x.id === Number(id));
  function change(path, method, data) {
    task(async () => {
      await api("admin/" + path, method, data);
      refresh();
      go("admin");
    });
  }
  if (view === "edit") {
    if (id && !a) return <p>Story unavailable.</p>;
    return (
      <form
        className="editor"
        onSubmit={(e) => {
          e.preventDefault();
          const data = Object.fromEntries(new FormData(e.target));
          data.categoryId = Number(data.categoryId);
          data.published = e.nativeEvent.submitter.value === "publish";
          change("articles" + (a ? "/" + a.id : ""), a ? "PUT" : "POST", data);
        }}
      >
        <h2>{a ? "Edit story" : "New story"}</h2>
        {["title", "author", "thumbnail"].map((k, i) => (
          <label key={k}>
            {i === 2 ? "Thumbnail (HTTPS or /photos/1.jpg)" : k}
            <input
              name={k}
              maxLength={[180, 80, 600][i]}
              required
              defaultValue={a?.[k] ?? ["", "VIXA Desk", "/photos/1.jpg"][i]}
            />
          </label>
        ))}
        <label>
          Category
          <select required name="categoryId" defaultValue={a?.category_id}>
            {topics.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Description
          <textarea
            name="description"
            required
            rows="3"
            maxLength={450}
            defaultValue={a?.description}
          />
        </label>
        <label>
          Content
          <textarea
            name="content"
            required
            rows="14"
            maxLength={50000}
            defaultValue={a?.content}
          />
        </label>
        <div className="line">
          <button disabled={busy} className="light" value="draft">
            Save draft
          </button>
          <button disabled={busy} className="primary" value="publish">
            Publish
          </button>
          <a href="/#admin">Cancel</a>
        </div>
      </form>
    );
  }
  return (
    <>
      <div className="row">
        <h2>Editorial desk</h2>
        <a className="primary" href="/#edit">
          New story
        </a>
      </div>
      <p>
        {list.filter((x) => x.published_at).length} published ·{" "}
        {list.filter((x) => !x.published_at).length} drafts
      </p>
      <details>
        <summary>Manage categories</summary>
        {[...topics, {}].map((t) => (
          <form
            key={t.id || "new"}
            className="line"
            onSubmit={(e) => {
              e.preventDefault();
              change(
                "categories" + (t.id ? "/" + t.id : ""),
                t.id ? "PUT" : "POST",
                { name: e.target.topic.value },
              );
            }}
          >
            <input
              required
              name="topic"
              maxLength={35}
              defaultValue={t.name}
              aria-label={t.name || "New category"}
              placeholder={t.id ? undefined : "New category"}
            />
            <button disabled={busy}>{t.id ? "Rename" : "Create"}</button>
            {t.id && (
              <button
                disabled={busy}
                type="button"
                onClick={() =>
                  confirm("Delete this category?") &&
                  change("categories/" + t.id, "DELETE")
                }
              >
                Delete
              </button>
            )}
          </form>
        ))}
      </details>
      {list.map((x) => (
        <div key={x.id} className="line">
          <span className="tag">{x.published_at ? "Live" : "Draft"}</span>
          <strong>{x.title}</strong>
          <a className="more" href={"/#edit/" + x.id}>
            Edit
          </a>
          <button
            disabled={busy}
            onClick={() =>
              confirm("Delete this story and its bookmarks?") &&
              change("articles/" + x.id, "DELETE")
            }
          >
            Delete
          </button>
        </div>
      ))}
    </>
  );
}
