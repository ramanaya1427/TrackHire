export async function request(method = "GET", id = "", data) {
  const res = await fetch("/api/applications" + (id ? "/" + id : ""), {
    method,
    headers: { "Content-Type": "application/json" },
    body: data ? JSON.stringify(data) : undefined,
  }).catch(() => {
    throw new Error("Cannot reach TrackHire. Check the server and retry.");
  });
  if (res.status === 204) return;
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || "Request failed. Try again.");
  return json;
}
