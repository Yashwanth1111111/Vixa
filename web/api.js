export async function api(path, method = "GET", body) {
  const token = sessionStorage.getItem("token");
  const secure = /^(me|admin|bookmarks)/.test(path);
  const res = await fetch("/api/" + path, {
    method,
    headers: {
      ...(secure && token ? { Authorization: "Bearer " + token } : {}),
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 401 && secure) {
    sessionStorage.removeItem("token");
    window.dispatchEvent(new Event("expired"));
  }
  const data = await res.text();
  let parsed;
  try {
    parsed = data && JSON.parse(data);
  } catch {
    throw Error("Service unavailable. Try again shortly.");
  }
  if (!res.ok)
    throw Error(
      parsed?.message ||
        (res.status === 404
          ? "Story unavailable"
          : "Request denied. Check your sign-in."),
    );
  return parsed;
}
