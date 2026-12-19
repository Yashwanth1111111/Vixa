// Run locally with Node 22. This creates one isolated reader for one demonstration.
// No account, password or JWT is committed. Output contains the disposable login.
import {randomBytes} from "node:crypto";
const url = "https://vixa-tech-news.onrender.com";
const email = "demo-" + randomBytes(10).toString("hex") + "@example.com";
const password = randomBytes(18).toString("base64url");
async function post(path, body) {
  const response = await fetch(url + path, {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify(body)
  });
  if (!response.ok) throw new Error(path + " failed (" + response.status + ")");
  return response;
}
await post("/api/register", {name: "VIXA Demo", email, password});
const {token} = await (await post("/api/login", {email, password})).json();
const profile = await fetch(url + "/api/me", {headers: {Authorization: "Bearer " + token}});
if (!profile.ok || (await profile.json()).role !== "READER") throw new Error("Role check failed");
console.log(url + "/#login", email, password);
