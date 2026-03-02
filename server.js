import express from "express";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

const BASE = "https://rickandmortyapi.com/api";


app.get("/", (req, res) => {
  res.json({ ok: true, service: "rick-and-morty-wrapper" });
});


async function proxyGet(path, query = {}) {
  const qs = new URLSearchParams(query).toString();
  const url = `${BASE}${path}${qs ? `?${qs}` : ""}`;

  const upstream = await fetch(url);
  const data = await upstream.json().catch(() => ({ error: "Upstream not JSON" }));

  if (!upstream.ok) {
    return { status: 502, body: { upstream_status: upstream.status, ...data } };
  }

  return { status: 200, body: data };
}

/** CHARACTERS **/
app.get("/api/characters", async (req, res) => {
  const result = await proxyGet("/character/", req.query);

  if (result.status !== 200) return res.status(result.status).json(result.body);

  const host = `${req.protocol}://${req.get("host")}`;
  const data = result.body;

  if (data?.info?.next) {
    const u = new URL(data.info.next);
    data.info.next = `${host}/api/characters${u.search}`;
  }
  if (data?.info?.prev) {
    const u = new URL(data.info.prev);
    data.info.prev = `${host}/api/characters${u.search}`;
  }

  res.json(data);
});

app.get("/api/characters/:id", async (req, res) => {
  const result = await proxyGet(`/character/${req.params.id}`, {});
  res.status(result.status).json(result.body);
});

/** EPISODES **/
app.get("/api/episodes", async (req, res) => {
  const result = await proxyGet("/episode/", req.query);
  res.status(result.status).json(result.body);
});

app.get("/api/episodes/:id", async (req, res) => {
  const result = await proxyGet(`/episode/${req.params.id}`, {});
  res.status(result.status).json(result.body);
});

/** LOCATIONS **/
app.get("/api/locations", async (req, res) => {
  const result = await proxyGet("/location/", req.query);
  res.status(result.status).json(result.body);
});

app.get("/api/locations/:id", async (req, res) => {
  const result = await proxyGet(`/location/${req.params.id}`, {});
  res.status(result.status).json(result.body);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`✅ API running on http://localhost:${PORT}`));