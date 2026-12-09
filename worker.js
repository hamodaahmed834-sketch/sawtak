// Sawtak Worker: serves the page and proxies the model API (fallback for networks that refuse hf.space).
const HTML = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>صوتك — الكلام بصوتك</title>
<meta name="description" content="سجّل عيّنة من صوتك، اكتب اللي عايزه بالعامية المصرية، واسمع الكلام بصوتك.">
<meta name="theme-color" content="#fbfbfd">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@300;400;500;600;700&display=swap" rel="stylesheet">
<style>
  :root{
    --bg:#fbfbfd;
    --ink:#1d1d1f;
    --ink2:#6e6e73;
    --ink3:#86868b;
    --line:#e3e3e8;
    --line2:#d2d2d7;
    --card:#ffffff;
    --blue:#0a6bff;
    --ok:#12855a;
    --bad:#c8352b;
    --r:22px;
    --ease:cubic-bezier(.22,.61,.36,1);
  }
  *{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
  html{-webkit-text-size-adjust:100%}
  body{
    margin:0;background:var(--bg);color:var(--ink);
    font-family:"IBM Plex Sans Arabic","Segoe UI",Tahoma,Arial,sans-serif;
    font-size:16px;line-height:1.65;font-weight:400;
    padding-bottom:calc(96px + env(safe-area-inset-bottom));
  }
  .wrap{max-width:520px;margin:0 auto;padding:0 20px}
  @media (min-width:640px){ .wrap{padding:0 24px} }

  /* ---------- top bar ---------- */
  .top{
    position:sticky;top:0;z-index:20;
    background:rgba(251,251,253,.82);
    backdrop-filter:saturate(180%) blur(20px);
    -webkit-backdrop-filter:saturate(180%) blur(20px);
    border-bottom:1px solid rgba(0,0,0,.06);
  }
  .top .row{
    max-width:520px;margin:0 auto;padding:12px 20px;
    display:flex;align-items:center;justify-content:space-between;
  }
  .wordmark{font-weight:600;font-size:17px;letter-spacing:0}
  .pill{
    font-size:12.5px;font-weight:500;color:var(--ink2);
    border:1px solid var(--line2);border-radius:999px;padding:4px 11px;
  }

  /* ---------- hero ---------- */
  .hero{position:relative;padding:44px 0 28px;overflow:hidden}
  .hero::before{
    content:"";position:absolute;inset:-120px -80px auto -80px;height:340px;
    background:
      radial-gradient(45% 55% at 30% 35%, rgba(10,107,255,.16), transparent 70%),
      radial-gradient(40% 50% at 75% 20%, rgba(122,92,255,.14), transparent 70%);
    filter:blur(6px);pointer-events:none;
  }
  .hero > *{position:relative}
  .eyebrow{
    margin:0 0 14px;font-size:13px;font-weight:500;color:var(--blue);
    letter-spacing:.02em;
  }
  h1{
    margin:0;font-size:clamp(30px,8.4vw,40px);line-height:1.28;
    font-weight:600;letter-spacing:-.01em;
  }
  h1 .grad{
    background:linear-gradient(92deg,#0a6bff 0%,#6d5bff 62%,#a15bff 100%);
    -webkit-background-clip:text;background-clip:text;color:transparent;
  }
  .lede{
    margin:16px 0 0;font-size:16.5px;line-height:1.75;color:var(--ink2);
    font-weight:300;max-width:34ch;
  }

  /* ---------- cards ---------- */
  .card{
    background:var(--card);border:1px solid var(--line);border-radius:var(--r);
    padding:20px;margin:0 0 14px;
    box-shadow:0 1px 2px rgba(0,0,0,.03), 0 12px 28px -18px rgba(0,0,0,.18);
    transition:opacity .35s var(--ease), transform .35s var(--ease);
  }
  .card[hidden]{display:none}
  .card.enter{opacity:0;transform:translateY(10px)}
  .chead{display:flex;align-items:center;gap:10px;margin-bottom:6px}
  .idx{
    flex:0 0 24px;height:24px;border-radius:50%;border:1px solid var(--line2);
    display:grid;place-items:center;font-size:12.5px;font-weight:600;color:var(--ink2);
    transition:all .3s var(--ease);
  }
  .idx.done{background:var(--ok);border-color:var(--ok);color:#fff}
  .chead h2{margin:0;font-size:16px;font-weight:600;letter-spacing:0}
  .sub{margin:2px 0 16px;font-size:14.5px;line-height:1.7;color:var(--ink2);font-weight:300}

  /* ---------- buttons ---------- */
  button{font-family:inherit}
  .btn{
    display:flex;align-items:center;justify-content:center;gap:8px;
    width:100%;min-height:52px;border-radius:15px;border:1px solid transparent;
    font-size:16.5px;font-weight:500;cursor:pointer;
    transition:transform .18s var(--ease), background-color .18s var(--ease), opacity .2s var(--ease);
  }
  .btn:active{transform:scale(.982)}
  .btn-primary{background:var(--ink);color:#fff}
  .btn-primary:active{background:#000}
  .btn-primary[disabled]{background:#c7c7cc;color:#fff;cursor:default;transform:none}
  .btn-ghost{background:#fff;color:var(--ink);border-color:var(--line2)}
  .btn-quiet{background:transparent;color:var(--blue);font-size:15px;min-height:44px}
  .row2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
  .row2 .btn{font-size:15.5px}

  /* ---------- sample state ---------- */
  .sample{display:none}
  .sample.on{display:block}
  .wave{
    background:#f5f5f7;border-radius:16px;padding:12px;margin-bottom:12px;
  }
  #waveCanvas{display:block;width:100%;height:52px}
  .srow{display:flex;align-items:center;justify-content:space-between;gap:12px}
  .smeta{font-size:13.5px;color:var(--ink2);font-weight:400}
  .smeta b{color:var(--ink);font-weight:600}
  audio{width:100%;height:36px;accent-color:var(--ink)}

  /* ---------- textarea ---------- */
  textarea{
    width:100%;min-height:120px;resize:none;border-radius:16px;padding:14px 15px;
    background:#f5f5f7;border:1px solid transparent;color:var(--ink);
    font-family:inherit;font-size:16.5px;line-height:1.8;font-weight:400;
    transition:border-color .2s var(--ease), background .2s var(--ease);
  }
  textarea::placeholder{color:#9b9ba1;font-weight:300}
  textarea:focus{outline:none;background:#fff;border-color:var(--line2)}
  .count{display:flex;justify-content:space-between;font-size:12.5px;color:var(--ink3);margin-top:8px}
  .count.over{color:var(--bad)}
  .chips{display:flex;gap:8px;overflow-x:auto;margin:14px -20px 0;padding:0 20px 2px;scrollbar-width:none}
  .chips::-webkit-scrollbar{display:none}
  .chip{
    flex:0 0 auto;background:#fff;border:1px solid var(--line2);color:var(--ink);
    border-radius:999px;padding:9px 15px;font-size:14px;font-weight:400;white-space:nowrap;
    transition:background .2s var(--ease);
  }
  .chip:active{background:#f5f5f7}

  /* ---------- consent ---------- */
  .consent{
    display:flex;gap:12px;align-items:flex-start;margin-top:18px;
    padding:14px;border-radius:16px;background:#f5f5f7;cursor:pointer;
  }
  .consent input{
    appearance:none;flex:0 0 22px;width:22px;height:22px;margin:0;border-radius:7px;
    border:1.5px solid #b9b9c0;background:#fff;position:relative;
    transition:all .18s var(--ease);
  }
  .consent input:checked{background:var(--ink);border-color:var(--ink)}
  .consent input:checked::after{
    content:"";position:absolute;right:7px;top:4px;width:5px;height:10px;
    border:solid #fff;border-width:0 2px 2px 0;transform:rotate(45deg);
  }
  .consent span{font-size:14px;line-height:1.65;color:var(--ink2);font-weight:300}
  .consent b{color:var(--ink);font-weight:600}
  .legal{font-size:12.5px;color:var(--ink3);margin:10px 2px 0;font-weight:300;line-height:1.7}

  /* ---------- status ---------- */
  .status{
    margin-top:16px;font-size:14px;color:var(--ink2);text-align:center;
    min-height:20px;font-weight:300;
  }
  .status.err{color:var(--bad)}
  .status.ok{color:var(--ok)}
  .prog{height:3px;border-radius:99px;background:#ececf0;overflow:hidden;margin-top:14px;display:none}
  .prog.on{display:block}
  .prog i{
    display:block;height:100%;width:32%;border-radius:99px;
    background:linear-gradient(90deg,#0a6bff,#6d5bff);
    animation:slide 1.15s var(--ease) infinite;
  }
  @keyframes slide{0%{transform:translateX(130%)}100%{transform:translateX(-320%)}}

  /* ---------- result ---------- */
  #result{display:none}
  #result.on{display:block;animation:pop .45s var(--ease)}
  @keyframes pop{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
  .rhead{display:flex;align-items:center;gap:10px;margin-bottom:14px}
  .badge{
    width:26px;height:26px;border-radius:50%;background:var(--ok);color:#fff;
    display:grid;place-items:center;font-size:14px;font-weight:700;
  }
  .rhead h2{margin:0;font-size:17px;font-weight:600}
  .rhead .lat{margin-right:auto;font-size:12.5px;color:var(--ink3)}
  .ractions{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px}
  .ractions a,.ractions button{
    min-height:48px;border-radius:14px;display:flex;align-items:center;justify-content:center;
    text-decoration:none;font-size:15.5px;font-weight:500;font-family:inherit;cursor:pointer;
  }
  .ractions a{background:var(--ink);color:#fff}
  .ractions button{background:#fff;color:var(--ink);border:1px solid var(--line2)}

  .hist{margin-top:6px}
  .hitem{display:flex;align-items:center;gap:12px;padding:12px 0;border-top:1px solid var(--line)}
  .hitem:first-child{border-top:0}
  .hitem .t{
    flex:1;font-size:13.5px;color:var(--ink2);font-weight:300;
    overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;
  }
  .hitem button{
    flex:0 0 auto;background:#f5f5f7;border:0;border-radius:11px;
    padding:8px 14px;font-size:13px;font-weight:500;color:var(--ink);cursor:pointer;
  }

  /* ---------- sticky CTA ---------- */
  .cta{
    position:fixed;left:0;right:0;bottom:0;z-index:30;
    padding:12px 20px calc(12px + env(safe-area-inset-bottom));
    background:rgba(251,251,253,.86);
    backdrop-filter:saturate(180%) blur(20px);
    -webkit-backdrop-filter:saturate(180%) blur(20px);
    border-top:1px solid rgba(0,0,0,.07);
    transform:translateY(110%);transition:transform .4s var(--ease);
  }
  .cta.on{transform:none}
  .cta .inner{max-width:520px;margin:0 auto}
  .cta .note{font-size:11.5px;color:var(--ink3);text-align:center;margin:8px 0 0;font-weight:300}

  /* ---------- footer ---------- */
  footer{padding:26px 0 10px;color:var(--ink3);font-size:12px;line-height:1.9;font-weight:300}
  footer p{margin:0 0 6px}
  footer .sep{height:1px;background:var(--line);margin:18px 0}

  @media (prefers-reduced-motion:reduce){
    *{animation:none!important;transition:none!important}
  }
</style>
</head>
<body>

<div class="top">
  <div class="row">
    <div class="wordmark">صوتك</div>
    <div class="pill">مجاني</div>
  </div>
</div>

<div class="wrap">

  <header class="hero">
    <p class="eyebrow">استنساخ الصوت بالعامية المصرية</p>
    <h1>خلي كلامك يطلع<br><span class="grad">بصوتك انت</span></h1>
    <p class="lede">سجّل نص دقيقة من صوتك، اكتب اللي عايزه بالعامية، واسمع الكلام منطوق بصوتك.</p>
  </header>

  <!-- step 1 -->
  <section class="card" id="card1">
    <div class="chead"><span class="idx" id="idx1">١</span><h2>عيّنة الصوت</h2></div>
    <p class="sub">من ١٠ لـ ٣٠ ثانية. اتكلم طبيعي زي ما بتتكلم في التليفون، في مكان هادي.</p>

    <div id="recordControls">
      <button class="btn btn-primary" id="recBtn">ابدأ التسجيل</button>
      <button class="btn btn-quiet" id="upBtn">أو ارفع ملف صوتي من جهازك</button>
    </div>
    <input type="file" id="file" accept="audio/*" hidden>

    <div class="sample" id="sampleBox">
      <div class="wave"><canvas id="waveCanvas"></canvas></div>
      <div class="srow">
        <div class="smeta" id="sampleMeta">العيّنة جاهزة</div>
        <button class="btn-quiet" id="clearSample" style="width:auto;min-height:36px;padding:0 10px">تغيير</button>
      </div>
      <audio id="sampleAudio" controls preload="metadata"></audio>
    </div>
  </section>

  <!-- step 2 -->
  <section class="card enter" id="card2" hidden>
    <div class="chead"><span class="idx" id="idx2">٢</span><h2>النص</h2></div>
    <p class="sub">اكتب اللي عايز تسمعه بصوتك. الحد ٣٠٠ حرف في المرة.</p>

    <textarea id="text" maxlength="300" placeholder="مثال: يا جماعة أنا عملت موقع بيحوّل الكلام لصوت، جرّبوه وقولولي رأيكم بصراحة."></textarea>
    <div class="count"><span id="count">٠ / ٣٠٠</span><span>بالعامية المصرية</span></div>

    <div class="chips">
      <button class="chip" data-t="إزيك يا أحمد، الموقع شغال والكلام طالع زي ما انت عايز بالظبط.">تجربة سريعة</button>
      <button class="chip" data-t="النهاردة الجو حلو، تعال نتمشى على الكورنيش بعد الشغل.">كلام يومي</button>
      <button class="chip" data-t="عندنا عرض قوي الأسبوع ده، الخصم اتناشر ونص في المية لحد آخر الشهر.">إعلان</button>
      <button class="chip" data-t="بص يا سيدي، الموضوع بسيط: انت بتبعت الصوت وأنا برجّعهولك بنفس النبرة.">شرح</button>
    </div>

    <label class="consent">
      <input type="checkbox" id="consent">
      <span>الصوت اللي برفعه <b>صوتي أنا</b>، أو معايا <b>إذن صريح</b> من صاحبه إني أستخدمه.</span>
    </label>
    <p class="legal">الاستنساخ من غير إذن صاحب الصوت ممنوع، وممكن يكون مخالف للقانون.</p>

    <div class="prog" id="prog"><i></i></div>
    <div class="status" id="status"></div>
  </section>

  <!-- result -->
  <section class="card" id="result">
    <div class="rhead">
      <span class="badge">✓</span>
      <h2>الصوت جاهز</h2>
      <span class="lat" id="lat"></span>
    </div>
    <audio id="outAudio" controls preload="auto"></audio>
    <div class="ractions">
      <a id="dl" href="#" download="sawtak.wav">نزّل الملف</a>
      <button id="again">جرّب تاني</button>
    </div>
    <div class="hist" id="history"></div>
  </section>

  <footer>
    <div class="sep"></div>
    <p>الصوت بيتحوّل ويتبعت للموديل عشان يتعمل الاستنساخ، ومش بيتخزّن عندنا.</p>
    <p>الخدمة مجانية بالكامل، وممكن تبطّأ أو تخلص حصتها في وقت الزحمة.</p>
    <p>مفيش أصوات جاهزة ولا قائمة مشاهير: كل صوت لازم صاحبه يوافق.</p>
  </footer>
</div>

<div class="cta" id="cta">
  <div class="inner">
    <button class="btn btn-primary" id="goBtn" disabled>اعمل الصوت</button>
    <p class="note">بياخد من ٥ لـ ١٥ ثانية عادةً</p>
  </div>
</div>

<script>
const SPACE = "https://oddadmix-chatterbox-egyptian.hf.space";
const BASES = [
  SPACE + "/gradio_api",
  "https://sawtak.hamodaahmed834.workers.dev/api"
];
const MAXCH = 300;
const ARD = "٠١٢٣٤٥٦٧٨٩";
const toAr = (v) => String(v).replace(/\d/g, d => ARD[+d]);

const $ = (id) => document.getElementById(id);
const recBtn = $("recBtn"), upBtn = $("upBtn"), fileIn = $("file");
const sampleBox = $("sampleBox"), sampleAudio = $("sampleAudio"), sampleMeta = $("sampleMeta");
const card2 = $("card2"), idx1 = $("idx1"), idx2 = $("idx2");
const textEl = $("text"), countEl = $("count"), consent = $("consent");
const goBtn = $("goBtn"), cta = $("cta"), prog = $("prog"), statusEl = $("status");
const resultEl = $("result"), outAudio = $("outAudio"), latEl = $("lat");
const dl = $("dl"), again = $("again"), historyEl = $("history");

let sampleBlob = null, sampleBuffer = null, sampleSecs = 0;
let recorder = null, chunks = [], recording = false, recStart = 0, recTimer = null;
let history = [];

function say(msg, kind){ statusEl.textContent = msg || ""; statusEl.className = "status " + (kind || ""); }
function fmt(sec){ return toAr((Math.round(sec * 10) / 10).toString().replace(".", "٫")); }

function syncGo(){
  const ready = !!(sampleBlob && textEl.value.trim() && consent.checked);
  goBtn.disabled = !ready;
  cta.classList.toggle("on", !!sampleBlob);
}

/* ---------- audio -> wav ---------- */
function encodeWav(buf){
  const ch = buf.getChannelData(0), len = ch.length;
  const dv = new DataView(new ArrayBuffer(44 + len * 2));
  const wr = (o, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); };
  wr(0, "RIFF"); dv.setUint32(4, 36 + len * 2, true); wr(8, "WAVE"); wr(12, "fmt ");
  dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
  dv.setUint32(24, buf.sampleRate, true); dv.setUint32(28, buf.sampleRate * 2, true);
  dv.setUint16(32, 2, true); dv.setUint16(34, 16, true); wr(36, "data"); dv.setUint32(40, len * 2, true);
  let o = 44;
  for (let i = 0; i < len; i++){
    const s = Math.max(-1, Math.min(1, ch[i]));
    dv.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true); o += 2;
  }
  return new Blob([dv], {type: "audio/wav"});
}

async function toWav(blob){
  const AC = window.AudioContext || window.webkitAudioContext;
  const ctx = new AC();
  const decoded = await ctx.decodeAudioData(await blob.arrayBuffer());
  const sr = 16000;
  const dur = Math.min(decoded.duration, 30);
  const frames = Math.floor(dur * sr);
  const off = new OfflineAudioContext(1, frames, sr);
  const src = off.createBufferSource();
  src.buffer = decoded; src.connect(off.destination); src.start(0, 0, dur);
  const rendered = await off.startRendering();
  await ctx.close();
  return { wav: encodeWav(rendered), buffer: rendered, secs: rendered.duration };
}

/* ---------- waveform ---------- */
function drawWave(buffer){
  const cv = $("waveCanvas");
  const dpr = window.devicePixelRatio || 1;
  const w = cv.clientWidth || 300, h = 52;
  cv.width = w * dpr; cv.height = h * dpr;
  const g = cv.getContext("2d");
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, w, h);
  const data = buffer.getChannelData(0);
  const bars = Math.floor(w / 3);
  const step = Math.floor(data.length / bars) || 1;
  g.fillStyle = "#1d1d1f";
  for (let i = 0; i < bars; i++){
    let peak = 0;
    for (let j = 0; j < step; j += 12){
      const v = Math.abs(data[i * step + j] || 0);
      if (v > peak) peak = v;
    }
    const bh = Math.max(2, Math.min(h - 6, peak * (h - 6) * 2.1));
    const x = i * 3 + 1, y = (h - bh) / 2;
    g.globalAlpha = 0.82;
    g.fillRect(x, y, 1.6, bh);
  }
}

/* ---------- sample handling ---------- */
function showSample(){
  sampleBox.classList.add("on");
  $("recordControls").hidden = true;
  sampleAudio.src = URL.createObjectURL(sampleBlob);
  sampleMeta.innerHTML = "عيّنة جاهزة · <b>" + fmt(sampleSecs) + "</b> ثانية";
  idx1.classList.add("done"); idx1.textContent = "✓";
  card2.hidden = false;
  requestAnimationFrame(() => {
    card2.classList.remove("enter");
    drawWave(sampleBuffer);
  });
  syncGo();
}

recBtn.onclick = async () => {
  if (recording){ recorder.stop(); return; }
  try{
    const stream = await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true, noiseSuppression:true}});
    chunks = [];
    const mime = MediaRecorder.isTypeSupported("audio/webm;codecs=opus") ? "audio/webm;codecs=opus"
               : (MediaRecorder.isTypeSupported("audio/mp4") ? "audio/mp4" : "");
    recorder = new MediaRecorder(stream, mime ? {mimeType: mime} : undefined);
    recorder.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
    recorder.onstop = async () => {
      recording = false; clearInterval(recTimer);
      recBtn.textContent = "ابدأ التسجيل";
      recBtn.style.background = "";
      stream.getTracks().forEach(t => t.stop());
      const raw = new Blob(chunks, {type: (chunks[0] && chunks[0].type) || "audio/webm"});
      if (raw.size < 1200){ say("التسجيل قصير أوي، جرّب تاني.", "err"); return; }
      try{
        say("بنجهّز العيّنة…");
        const r = await toWav(raw);
        if (r.secs < 3){ say("محتاج ١٠ ثواني على الأقل عشان الصوت يبان صح.", "err"); return; }
        sampleBlob = r.wav; sampleBuffer = r.buffer; sampleSecs = r.secs;
        showSample();
        say(r.secs > 30 ? "قصّينا العيّنة على ٣٠ ثانية." : "");
      }catch(e){ say("مش قادرين نقرا التسجيل ده. جرّب تاني.", "err"); }
    };
    recorder.start();
    recording = true; recStart = Date.now();
    recBtn.style.background = "#c8352b";
    recTimer = setInterval(() => {
      const s = (Date.now() - recStart) / 1000;
      recBtn.textContent = "بيسجّل · " + toAr(Math.floor(s)) + " ثانية — دوس عشان توقف";
      if (s > 31) recorder.stop();
    }, 300);
    say("");
  }catch(e){
    say("المايك مش مفتوح. اسمح للموقع بالمايك من إعدادات المتصفح، أو ارفع ملف.", "err");
  }
};

upBtn.onclick = () => fileIn.click();
fileIn.onchange = async () => {
  const f = fileIn.files && fileIn.files[0];
  if (!f) return;
  try{
    say("بنجهّز العيّنة…");
    const r = await toWav(f);
    if (r.secs < 3){ say("الملف قصير أوي، محتاج ١٠ ثواني على الأقل.", "err"); return; }
    sampleBlob = r.wav; sampleBuffer = r.buffer; sampleSecs = r.secs;
    showSample();
    say(r.secs > 30 ? "قصّينا العيّنة على ٣٠ ثانية." : "");
  }catch(e){ say("الصيغة دي مش مدعومة. جرّب ملف صوتي تاني.", "err"); }
  fileIn.value = "";
};

$("clearSample").onclick = () => {
  sampleBlob = null; sampleBuffer = null; sampleSecs = 0;
  sampleBox.classList.remove("on");
  sampleAudio.removeAttribute("src");
  $("recordControls").hidden = false;
  idx1.classList.remove("done"); idx1.textContent = "١";
  card2.hidden = true; card2.classList.add("enter");
  resultEl.classList.remove("on");
  say(""); syncGo();
};

/* ---------- text ---------- */
function syncCount(){
  const n = textEl.value.length;
  countEl.textContent = toAr(n) + " / ٣٠٠";
  countEl.parentElement.classList.toggle("over", n >= MAXCH);
  syncGo();
}
textEl.addEventListener("input", syncCount);
document.querySelectorAll(".chip").forEach((c) => {
  c.onclick = () => { textEl.value = c.dataset.t; syncCount(); textEl.focus(); };
});
consent.onchange = syncGo;
syncCount();

/* ---------- generation ---------- */
async function generateVia(API, text){
  const fd = new FormData();
  fd.append("files", sampleBlob, "sample.wav");
  const up = await fetch(API + "/upload?upload_id=" + Math.random().toString(36).slice(2), {method: "POST", body: fd});
  if (!up.ok) throw new Error("upload " + up.status);
  const paths = await up.json();
  const path = Array.isArray(paths) ? paths[0] : paths;

  const body = { data: [ text, {path: path, meta: {_type: "gradio.FileData"}, orig_name: "sample.wav"}, 0.5, 0.8, 0, 0.5 ] };
  const call = await fetch(API + "/call/generate_tts_audio", {
    method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify(body)
  });
  if (!call.ok) throw new Error("call " + call.status);
  const { event_id } = await call.json();

  const res = await fetch(API + "/call/generate_tts_audio/" + event_id);
  if (!res.ok || !res.body) throw new Error("stream " + res.status);
  const reader = res.body.getReader(), dec = new TextDecoder();
  let buf = "", evt = "", out = null, err = null;
  while (true){
    const { value, done } = await reader.read();
    if (done) break;
    buf += dec.decode(value, {stream: true});
    let i;
    while ((i = buf.indexOf("\n\n")) >= 0){
      const block = buf.slice(0, i); buf = buf.slice(i + 2);
      let data = "";
      for (const line of block.split("\n")){
        if (line.startsWith("event:")) evt = line.slice(6).trim();
        else if (line.startsWith("data:")) data += line.slice(5).trim();
      }
      if (!data) continue;
      if (evt === "complete") out = JSON.parse(data);
      if (evt === "error") err = data;
    }
    if (out || err) break;
  }
  if (err) throw new Error("model " + err);
  if (!out) throw new Error("empty");
  const file = Array.isArray(out) ? out[0] : out;
  return file.url || (SPACE + "/gradio_api/file=" + file.path);
}

async function generate(text){
  let lastErr = null;
  for (const base of BASES){
    try { return await generateVia(base, text); }
    catch(e){ lastErr = e; }
  }
  throw lastErr || new Error("failed");
}

goBtn.onclick = async () => {
  if (!consent.checked){ say("لازم تأكد الأول إن الصوت صوتك أو معاك إذن صاحبه.", "err"); return; }
  const text = textEl.value.trim().slice(0, MAXCH);
  if (!text || !sampleBlob) return;

  goBtn.disabled = true; prog.classList.add("on");
  const t0 = performance.now();
  const tick = setInterval(() => say("بنجهّز الصوت… " + toAr(Math.round((performance.now() - t0) / 1000)) + " ثانية"), 400);
  try{
    const url = await generate(text);
    clearInterval(tick); prog.classList.remove("on");
    const secs = (performance.now() - t0) / 1000;
    outAudio.src = url; dl.href = url;
    latEl.textContent = fmt(secs) + " ثانية";
    resultEl.classList.add("on");
    say("");
    history.unshift({ text: text, url: url });
    history = history.slice(0, 5);
    renderHistory();
    resultEl.scrollIntoView({behavior: "smooth", block: "nearest"});
  }catch(e){
    clearInterval(tick); prog.classList.remove("on");
    const m = String(e && e.message || e);
    if (/quota|GPU|429|503|500/i.test(m)) say("السيرفر المجاني مشغول دلوقتي. استنى دقيقة وجرّب تاني.", "err");
    else say("حصلت مشكلة، جرّب تاني بعد لحظة.", "err");
    console.warn(m);
  }finally{
    goBtn.disabled = false;
  }
};

again.onclick = () => { resultEl.classList.remove("on"); outAudio.pause(); textEl.focus(); };

function renderHistory(){
  historyEl.innerHTML = "";
  history.slice(1).forEach((h) => {
    const d = document.createElement("div");
    d.className = "hitem";
    const t = document.createElement("div");
    t.className = "t"; t.textContent = h.text;
    const b = document.createElement("button");
    b.textContent = "اسمع";
    b.onclick = () => { outAudio.src = h.url; dl.href = h.url; outAudio.play().catch(() => {}); };
    d.appendChild(t); d.appendChild(b);
    historyEl.appendChild(d);
  });
}

syncGo();
</script>
</body>
</html>
`;
const SPACE = "https://oddadmix-chatterbox-egyptian.hf.space";

export default {
  async fetch(request){
    const url = new URL(request.url);
    if (url.pathname === "/" || url.pathname === "/index.html"){
      return new Response(HTML, {headers:{"content-type":"text/html; charset=utf-8","cache-control":"public, max-age=300"}});
    }
    if (url.pathname.startsWith("/api/")){
      const target = SPACE + "/gradio_api/" + url.pathname.slice(5) + url.search;
      const init = {method: request.method, headers: {}};
      const ct = request.headers.get("content-type");
      if (ct) init.headers["content-type"] = ct;
      if (request.method !== "GET" && request.method !== "HEAD") init.body = await request.arrayBuffer();
      const r = await fetch(target, init);
      const res = new Response(r.body, r);
      res.headers.set("access-control-allow-origin", "*");
      res.headers.delete("set-cookie");
      return res;
    }
    return new Response("Not found", {status:404});
  }
};
