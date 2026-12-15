export function voice(send, notice, prefs) {
  let ctx, mic, me;
  const peers = new Map();
  let local,
    ghostSet = new Set(),
    pttTalking = false;
  function updateMicTrack() {
    if (mic) mic.enabled = !prefs.ptt || pttTalking;
  }
  function meter(source) {
    const a = ctx.createAnalyser();
    a.fftSize = 512;
    source.connect(a);
    const buf = new Float32Array(512);
    return () => {
      a.getFloatTimeDomainData(buf);
      let sum = 0;
      for (const x of buf) sum += x * x;
      return Math.min(1, Math.max(0, Math.sqrt(sum / 512) - 0.009) * 11);
    };
  }
  function volume(id) {
    return id === me ? (mic ? local() : 0) : peers.get(id)?.level?.() || 0;
  }
  function unlock() {
    if (!ctx) ctx = new AudioContext();
    ctx.resume().catch(() => {});
  }
  function close(id) {
    const p = peers.get(id);
    if (p) {
      p.pc.close();
      p.source?.disconnect();
      p.pan.disconnect();
      p.gain.disconnect();
      p.audio.srcObject = null;
      peers.delete(id);
    }
  }
  function reset() {
    for (const id of peers.keys()) close(id);
  }
  async function toggle() {
    unlock();
    if (mic) {
      mic.stop();
      mic = null;
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
            channelCount: 1,
          },
        });
        mic = stream.getAudioTracks()[0];
        updateMicTrack();
        local = meter(ctx.createMediaStreamSource(stream));
      } catch {
        notice("Mikrofon izni gerekiyor.");
        return false;
      }
    }
    for (const p of peers.values())
      await p.tx?.sender.replaceTrack(mic || null);
    return !!mic;
  }
  function sync(state) {
    unlock();
    me = state.me;
    ghostSet = new Set(state.ghosts || []);
    adjust();
    const ids = state.players
      .filter((x) => x.on && x.id !== me)
      .map((x) => x.id);
    for (const id of peers.keys()) if (!ids.includes(id)) close(id);
    for (const id of ids) {
      if (peers.has(id)) continue;
      const pc = new RTCPeerConnection({
        iceServers: [{ urls: "stun:stun.cloudflare.com:3478" }],
      });
      const pan = new PannerNode(ctx, {
        panningModel: "HRTF",
        distanceModel: "inverse",
        refDistance: 2.6,
        rolloffFactor: 0.65,
        maxDistance: 16,
      });
      const tx =
        me < id ? pc.addTransceiver("audio", { direction: "sendrecv" }) : null;
      const p = { pc, pan, tx, audio: new Audio(), queue: [] };
      peers.set(id, p);
      p.gain = ctx.createGain();
      pan.connect(p.gain);
      p.gain.connect(ctx.destination);
      adjust();
      if (mic && tx) tx.sender.replaceTrack(mic);
      pc.ontrack = (e) => {
        const stream = new MediaStream([e.track]);
        p.audio.srcObject = stream;
        p.audio.muted = true;
        p.audio.play().catch(() => {});
        p.source = ctx.createMediaStreamSource(stream);
        p.level = meter(p.source);
        p.source.connect(pan);
      };
      pc.onicecandidate = (e) => {
        if (e.candidate) send({ act: "rtc", to: id, ice: e.candidate });
      };
      pc.onconnectionstatechange = () => {
        if (pc.connectionState === "failed")
          notice(
            "Ses bağlantısı kurulamadı. İpucu ilet düğmesini kullanabilirsin.",
          );
      };
      if (me < id)
        pc.setLocalDescription()
          .then(() => send({ act: "rtc", to: id, desc: pc.localDescription }))
          .catch(() => {});
    }
  }
  async function signal(m) {
    const p = peers.get(m.from);
    if (!p) return;
    try {
      if (m.desc) {
        await p.pc.setRemoteDescription(m.desc);
        if (m.desc.type === "offer") {
          p.tx = p.pc
            .getTransceivers()
            .find((t) => t.receiver.track.kind === "audio");
          p.tx.direction = "sendrecv";
          if (mic) await p.tx.sender.replaceTrack(mic);
          await p.pc.setLocalDescription();
          send({ act: "rtc", to: m.from, desc: p.pc.localDescription });
        }
        for (const ice of p.queue.splice(0)) await p.pc.addIceCandidate(ice);
      } else if (m.ice) {
        if (p.pc.remoteDescription) await p.pc.addIceCandidate(m.ice);
        else p.queue.push(m.ice);
      }
    } catch {
      notice("Ses bağlantısı kesildi.");
    }
  }
  function position(id, v) {
    const p = peers.get(id);
    if (!p) return;
    for (const k of ["X", "Y", "Z"])
      p.pan["position" + k].setTargetAtTime(
        prefs.spatial ? v[k.toLowerCase()] : k === "Z" ? -1 : 0,
        ctx.currentTime,
        0.045,
      );
  }
  function tone(f) {
    if (!ctx) return;
    const o = ctx.createOscillator(),
      g = ctx.createGain();
    o.frequency.value = f;
    if (!prefs.effects) return;
    g.gain.value = 0.0014 * prefs.effects;
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.58);
    o.connect(g).connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + 0.6);
  }
  function adjust() {
    updateMicTrack();
    const amGhost = ghostSet.has(me);
    for (const [id, p] of peers) {
      // Living players cannot hear ghosts; ghosts can hear other ghosts and living players
      const muted = !amGhost && ghostSet.has(id);
      p.gain.gain.value = muted ? 0 : prefs.volume / 100;
    }
  }
  return {
    adjust,
    volume,
    unlock,
    reset,
    toggle,
    sync,
    signal,
    position,
    tone,
    isMicOn: () => !!mic,
    setPttTalking: (on) => {
      pttTalking = !!on;
      updateMicTrack();
    },
  };
}
