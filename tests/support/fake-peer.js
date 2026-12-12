/* A stand-in for PeerJS that links pages in the same browser over BroadcastChannel.
   Tests swap it in for shared/vendor/peerjs.min.js, so the games run unchanged with no
   internet and no WebRTC. `npm run serve -- --fake-peer` serves it too, so you can open a
   TV tab and some phone tabs side by side on one computer.

   It copies only what net.js uses:
     new Peer(id?, opts)  .on("open" | "connection" | "disconnected" | "error")
     .connect(id) -> conn  .reconnect()  .destroy()  .open  .destroyed  .disconnected
     conn.on("open" | "data" | "close" | "error")  conn.send(data)  conn.close()
   Errors carry .type like the real thing: "unavailable-id" and "peer-unavailable".

   Every message in and out is kept in window.__fakePeer.log, so tests can check what
   the TV broadcast (for example the latest {t:"state"}). Set window.__fakePeerLatency
   (ms) before the page's scripts run to add network delay. */
(() => {
  const CHANNEL = "fake-peerjs";
  const ASK_MS = 120;          // how long to wait for "is this id taken?" replies
  const CONNECT_MS = 1200;     // no answer by then means peer-unavailable
  const RESEND_MS = 100;       // until then, knock again: a TV page that's still loading answers as soon as it's up
  // Normally pages talk over BroadcastChannel (same browser context only). When the test runner
  // provides window.__fakePeerSend, messages go through it instead, so pages in separate contexts
  // (separate processes, like real separate devices) can link up: see makeBridge() in party.mjs.
  const bridged = typeof window.__fakePeerSend === "function";
  const bc = bridged ? { postMessage: (m) => { window.__fakePeerSend(m); } } : new BroadcastChannel(CHANNEL);
  const peers = new Map();     // id -> Peer living in this page
  const conns = new Map();     // connection id -> DataConnection in this page
  const pending = new Map();   // nonce -> callback for id checks
  const log = [];
  const uid = () => Math.random().toString(36).slice(2, 10);
  const latency = () => Number(window.__fakePeerLatency) || 0;
  const post = (m) => { const d = latency(); if (d) setTimeout(() => bc.postMessage(m), d); else bc.postMessage(m); };
  const later = (f) => setTimeout(f, 0);

  class Emitter {
    constructor() { this._h = {}; }
    on(ev, fn) { (this._h[ev] = this._h[ev] || []).push(fn); return this; }
    off(ev, fn) { this._h[ev] = (this._h[ev] || []).filter((f) => f !== fn); return this; }
    emit(ev, ...args) { (this._h[ev] || []).slice().forEach((fn) => { try { fn(...args); } catch (e) { setTimeout(() => { throw e; }); } }); }
  }

  class DataConnection extends Emitter {
    constructor(peer, remote, cid) {
      super();
      this.peer = remote; this.provider = peer; this.connectionId = cid;
      this.open = false; this.reliable = true; this.metadata = undefined;
      conns.set(cid, this);
    }
    send(data) {
      if (!this.open) return;
      log.push({ dir: "out", from: this.provider.id, to: this.peer, data });
      post({ k: "data", cid: this.connectionId, to: this.peer, data });
    }
    close() {
      if (!conns.has(this.connectionId)) return;
      post({ k: "close", cid: this.connectionId, to: this.peer });
      this._closed();
    }
    _closed() {
      clearInterval(this._knock);
      if (!conns.delete(this.connectionId)) return;
      this.open = false;
      later(() => this.emit("close"));
    }
  }

  function err(type) { const e = new Error(type); e.type = type; return e; }

  class Peer extends Emitter {
    constructor(id, opts) {
      super();
      if (typeof id === "object" && id !== null) { opts = id; id = undefined; }
      this.options = opts || {};
      this.open = false; this.destroyed = false; this.disconnected = false;
      this.connections = {};
      if (id === undefined) { this.id = "anon-" + uid(); peers.set(this.id, this); later(() => this._opened()); return; }
      this.id = String(id);
      // ask every other page whether someone already has this id
      if (peers.has(this.id)) { later(() => this.emit("error", err("unavailable-id"))); return; }
      const nonce = uid(); let taken = false;
      pending.set(nonce, () => { taken = true; });
      post({ k: "who", id: this.id, nonce });
      setTimeout(() => {
        pending.delete(nonce);
        if (this.destroyed) return;
        if (taken || peers.has(this.id)) { this.emit("error", err("unavailable-id")); return; }
        peers.set(this.id, this); this._opened();
      }, ASK_MS);
    }
    _opened() { if (this.destroyed) return; this.open = true; this.emit("open", this.id); }
    connect(remote, opts) {
      const c = new DataConnection(this, String(remote), "dc-" + uid());
      if (opts && opts.metadata) c.metadata = opts.metadata;
      if (!this.open) { later(() => this.emit("error", err("peer-unavailable"))); return c; }
      // When a game changes, the phones arrive before the TV's new page is hosting. Knocking only once
      // left every phone waiting out CONNECT_MS plus net.js's retry (about 3 s per page change in tests).
      const knock = () => post({ k: "connect", cid: c.connectionId, from: this.id, to: c.peer });
      c._knock = setInterval(() => { if (c.open || !conns.has(c.connectionId)) clearInterval(c._knock); else knock(); }, RESEND_MS);
      c._timer = setTimeout(() => {
        clearInterval(c._knock);
        if (c.open || !conns.has(c.connectionId)) return;
        conns.delete(c.connectionId);
        this.emit("error", err("peer-unavailable"));
      }, CONNECT_MS);
      knock();
      return c;
    }
    reconnect() { if (this.destroyed) return; this.disconnected = false; if (!this.open) this._opened(); }
    disconnect() { this.disconnected = true; this.emit("disconnected", this.id); }
    destroy() {
      if (this.destroyed) return;
      this.destroyed = true; this.open = false;
      [...conns.values()].filter((c) => c.provider === this).forEach((c) => c.close());
      if (peers.get(this.id) === this) peers.delete(this.id);
      this.emit("close");
    }
  }

  const onMessage = (ev) => {
    const m = ev.data; if (!m || typeof m !== "object") return;
    const handle = () => {
      if (m.k === "who") { const p = peers.get(m.id); if (p && !p.destroyed) post({ k: "have", nonce: m.nonce }); }
      else if (m.k === "have") { const f = pending.get(m.nonce); if (f) f(); }
      else if (m.k === "connect") {
        const host = peers.get(m.to); if (!host || host.destroyed || !host.open) return;
        if (conns.has(m.cid)) return;                                        // a repeated knock we already answered
        const c = new DataConnection(host, m.from, m.cid);
        c.open = true;
        post({ k: "accept", cid: m.cid, to: m.from });
        host.emit("connection", c);
        later(() => c.emit("open"));
      }
      else if (m.k === "accept") {
        const c = conns.get(m.cid); if (!c || c.open) return;
        clearTimeout(c._timer); clearInterval(c._knock); c.open = true; c.emit("open");
      }
      else if (m.k === "data") {
        const c = conns.get(m.cid); if (!c || !c.open) return;
        log.push({ dir: "in", from: c.peer, to: c.provider.id, data: m.data });
        c.emit("data", m.data);
      }
      else if (m.k === "close") { const c = conns.get(m.cid); if (c) c._closed(); }
    };
    const d = latency(); if (d) setTimeout(handle, d); else handle();
  };

  if (bridged) window.__fakePeerReceive = (m) => onMessage({ data: m });
  else bc.onmessage = onMessage;

  // A page going away closes its links, like a real tab closing.
  addEventListener("pagehide", () => { peers.forEach((p) => p.destroy()); });

  window.Peer = Peer;
  window.peerjs = { Peer, util: { supports: { data: true } } };
  window.__fakePeer = {
    log,
    // the newest message of a type this page received, e.g. lastIn("state")
    lastIn(t) { for (let i = log.length - 1; i >= 0; i--) if (log[i].dir === "in" && log[i].data && log[i].data.t === t) return log[i].data; return null; },
    sent(t) { return log.filter((e) => e.dir === "out" && e.data && e.data.t === t).map((e) => e.data); },
    received(t) { return log.filter((e) => e.dir === "in" && e.data && e.data.t === t).map((e) => e.data); },
    openConnections() { return [...conns.values()].filter((c) => c.open).length; },
  };
})();
