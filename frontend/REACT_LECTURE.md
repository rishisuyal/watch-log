# Watch-Log Frontend — Shuruwaat Se, Sawal-Jawab Mein 🏗️

> Format simple hai: main frontend **zero se bana raha hoon**, aur har kadam pe
> wahi sawal pooch raha hoon jo tu poochta — phir uska jawab, reason ke saath,
> **isi project ke asli code** se. Upar se neeche padh — end tak poora
> dashboard ban chuka hoga.

---

## Q1. Mujhe log-monitoring ka dashboard banana hai. Plain HTML/JS se banau ya kisi framework se?

**A:** Chhota static page hota (ek form, do paragraphs) toh plain HTML/JS best tha —
framework overkill hota. Par tera dashboard **zinda** cheez hai: har second naye
logs, counters badalte hue, tabs, filters, pause/resume. Plain JS mein iska matlab:
har update pe khud DOM elements dhoondo (`document.getElementById...`), purana
mitao, naya likho — 20 jagah dikhta data = 20 jagah haath se. Do hafte mein
spaghetti ban jaata.

Framework ka sauda: **tu data sambhaal, screen framework sambhalega.**
Data badla → screen apne aap. Jitna zyada "live" app, utna bada framework ka fayda.

> **Rule:** content-page = plain HTML; data-badalta-app = framework.

## Q2. Framework kaunsa — React, Angular, ya Vue?

**A:** Teeno se kaam ho jaata, par humne **React** liya. Seedha comparison:

| | React | Angular | Vue |
|---|---|---|---|
| Kya hai | library (sirf UI) | full framework (sab fixed) | beech ka |
| Seekhna | ek core idea | bada syllabus (TS, DI, RxJS...) | aasan |
| Ecosystem/naukri | sabse bada | enterprise heavy | chhota |
| Style | "JS hi hai" | "hamara tareeka" | templates |

Humne yeh dekha:
1. **Ek hi core idea** — state badlo, screen badlegi. Baaki sab isi ke upar.
2. **Sabse bada ecosystem** — har problem ka package, har error ka StackOverflow.
3. React **library** hai, framework nahi — sirf UI sambhalta hai, baaki apni
   marzi. Chhote project pe yahi freedom achhi lagti hai.

> **Rule:** pehla project + chhoti team + seekhna bhi hai = React safe default.

## Q3. Theek hai React. Ab project SHURU kaise karu?

**A:** **Vite** se (bolte "veet"). Ek command, poora dhaancha ready:

```sh
npm create vite@latest frontend -- --template react
cd frontend && npm install && npm run dev
```

**Vite ke do kaam:**
1. **Dev server** — `npm run dev` → `localhost:5173`, aur **hot reload**: file
   save karte hi browser khud update (refresh bhi nahi).
2. **Builder** — `npm run build` → modern code ka plain JS/CSS mein anuvaad (Q21).

**Vite hi kyun?** Purana standard (create-react-app) officially retired hai, slow
tha. Vite instant hai aur aaj ka default — React ki apni docs bhi yahi bolti hai.

> **Rule:** naya React project = Vite. Discussion khatam. 😄

## Q4. Yeh `npm` kya hai jo har command mein aa raha hai? Aur `package.json`?

**A:** **npm = JS duniya ka app store.** Ready-made packages laata hai.
**`package.json` = project ka ration card** — kya-kya chahiye:

**`frontend/package.json` (hamara asli):**
```json
{
  "scripts": {
    "dev": "vite",            // npm run dev   -> dev server
    "build": "vite build"     // npm run build -> production files
  },
  "dependencies": {
    "react": "^19.1.0",       // app ke saath jayega
    "react-dom": "^19.1.0"
  },
  "devDependencies": {
    "vite": "^6.3.5",         // sirf banate waqt (factory ka aujaar)
    "tailwindcss": "^4.1.10"
  }
}
```

- `npm install` → list padh ke sab **`node_modules/`** mein utaarta hai. Woh
  folder 100MB+ hota hai, **git mein kabhi nahi jaata** — kisi ko project do,
  woh khud `npm install` kar lega.
- `dependencies` vs `devDependencies`: pehla app ka hissa, doosra sirf aujaar.

> **Rule:** package.json = list, npm install = saman lao, node_modules = godown (git se bahar).

## Q5. Project ke andar files kaise organize karu?

**A:** Hamara structure — har folder ka ek matlab:

```
frontend/
├── index.html          ← EK page (poori app iske andar)
├── package.json        ← ration card
├── vite.config.js      ← Vite settings (+ /api proxy, Q12)
├── nginx.conf          ← production ka darbaan (Q13)
├── Dockerfile          ← shipping ka nuskha (Q22)
└── src/
    ├── main.jsx        ← entry — React ko jagata hai
    ├── App.jsx         ← sabse upar ka component (header + tabs)
    ├── index.css       ← Tailwind + colors (Q6)
    ├── api.js          ← backend se baat (Q10)
    ├── lib/logs.js     ← chhote helpers (colors, level detect)
    ├── hooks/
    │   └── useLogStream.js   ← live-stream ka poora logic (Q17)
    ├── components/     ← chhote LEGO blocks
    │   ├── StatTile.jsx, Button.jsx, LogRow.jsx,
    │   ├── LogFeed.jsx, SourceBadge.jsx, SourcePicker.jsx...
    └── views/          ← bade blocks (poora tab)
        ├── LiveView.jsx
        └── SearchView.jsx
```

Funda: **components** = chhote reusable tukde, **views** = unse bane screens,
**hooks** = logic bina shakal ke, **lib** = plain JS helpers.

> **Rule:** shakal components mein, screens views mein, logic hooks mein.

## Q6. Styling kaise karu — alag CSS file likhu?

**A:** Ho sakta tha, par humne **Tailwind** liya. Traditional CSS = alag file,
class ka naam socho, do file ke beech ping-pong. Tailwind = ready-made chhoti
classes **seedha element pe**:

```jsx
<div className="bg-surface border rounded-[10px] px-4 py-3.5">
   // bg-surface = hamara dark bg, rounded = gol corner, px/py = spacing
```

Apne colors ek jagah register — **`src/index.css`:**
```css
@theme {
  --color-surface: #1a1a19;    /* isse `bg-surface` class bani */
  --color-series-1: #3987e5;   /* `text-series-1`, `bg-series-1`... */
  --color-status-critical: #d03b3b;
}
```

> **Rule:** Tailwind = style wahi jahan element; tokens ek jagah, classes har jagah.

## Q7. Ab PEHLA component kaise likhu?

**A:** Component = **ek JS function jo apni shakal lautata hai.** Hamara sabse
seedha — **`src/components/StatTile.jsx`** (thoda ghata ke):

```jsx
export default function StatTile({ label, value, sub }) {
  return (
    <div className="bg-surface border border-white/10 rounded-[10px] px-4 py-3.5">
      <div className="text-xs text-ink-3 uppercase">{label}</div>
      <div className="text-[28px] font-semibold">{value}</div>
      {sub && <div className="text-xs text-ink-3">{sub}</div>}
    </div>
  )
}
```

Line-by-line:
- `export default function StatTile` — function banaya, bahar bhejne layak
- `({ label, value, sub })` — **props**: use karne wala yeh data dega. `{ }` =
  **destructuring** — "aaye object me se yeh 3 cheezein nikaalo"
- `return (...)` — **JSX**: JS ke andar HTML-jaisa (build pe asli JS banta hai)
- `{label}` — curly braces = "yahan JS value chipkao"
- `{sub && <div>...}` — `sub` khaali toh kuch nahi, ho toh div — optional line

Use karna:
```jsx
import StatTile from '../components/StatTile'
...
<StatTile label="Logs / min" value={42} sub="last 60 s" />
<StatTile label="Errors" value={0} />     // wahi block, alag data
```

> **Rule:** component = function(props) → JSX. Ek baar likho, sau baar lagao.

## Q8. Page pe kuch BADALNA hai (tab switch). Normal variable kyun kaam nahi karta?

**A:** Kyunki React ko **pata hi nahi chalega** variable badla — repaint kab kare?
Isliye React ka register: **`useState`**.

**`src/App.jsx` (asli):**
```jsx
const [tab, setTab] = useState('Live')
//     │      │                  └ shuru ki value
//     │      └ badalne ka EKMATRA tareeka
//     └ abhi ki value (padhne ke liye)
```

`setTab('Search')` → React value badalta hai **aur** component dobara chala ke
nayi screen paint karta hai (**re-render**). `tab = 'Search'` seedha likho →
value badli par screen nahi (React ko khabar nahi).

Tab-switching:
```jsx
{tab === 'Live' ? <LiveView stream={stream} /> : <SearchView />}
// tab ke hisaab se alag component — PAGE RELOAD NAHI ("Single Page App")
```

> **Rule:** jo badalne pe screen badle, woh useState mein — badlo sirf setter se.

## Q9. Logs ki list dikhani hai — 100 rows ka HTML haath se?

**A:** Nahi — **`.map()`**:

**`src/components/LogFeed.jsx` (core):**
```jsx
{logs.map((log) => <LogRow key={log.id} log={log} />)}
//  100 logs ka array -> 100 LogRow components, ek line
```

- `.map()` — har item pe function chala ke naya array
- `key={log.id}` — **zaroori**: React ko har row ki pehchaan chahiye taaki
  update pe sirf badli rows repaint ho. Key bhoole = warning + sust app.
- `log={log}` — poora object props mein neeche

> **Rule:** list = `array.map(item => <Component key={uniqueId} />)` — key mat bhoolna.

## Q10. Backend se data kaise laau? (search ke logs)

**A:** Browser ke built-in **`fetch`** se — saari backend-baat ek file mein:
**`src/api.js`:**

```jsx
export async function searchLogs(from, to, after = null, sources = null) {
  const res = await fetch('/api/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to, after, sources }),
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const json = await res.json()
  return { data: json.data ?? [], next: json.next ?? null }
}
```

Naye shabd:
- `async`/`await` — "network ka jawab aane tak is line pe ruk" (browser jam
  nahi hota, baaki chalta rehta hai)
- `JSON.stringify(obj)` — object → text (network pe text jaata hai);
  `res.json()` — text → object
- `json.data ?? []` — "data ho toh data, warna khaali array" (crash-proof)

> **Rule:** backend-baat ek file (api.js) mein — kal URL badle, ek jagah badlo.

## Q11. Fetch component mein KAHAN likhu? Loading/error ka kya?

**A:** Event ke jawab mein (button click) ya janm pe (useEffect, Q14). Search
mein **Search dabane pe** — **`src/views/SearchView.jsx`** (ghata ke):

```jsx
const [results, setResults] = useState(null)   // aaya data
const [loading, setLoading] = useState(false)  // la rahe hai?
const [error, setError] = useState(null)       // phata?

const runSearch = async (from, to) => {
  setLoading(true)                   // button "Searching…" ho jaata hai
  setError(null)
  try {
    const { data, next } = await searchLogs(from, to)
    setResults(data)                 // aaya -> state -> React ne paint kiya
  } catch (e) {
    setError(e.message)              // laal error box
  } finally {
    setLoading(false)                // dono case mein wapas normal
  }
}
```

Yeh **teen-state pattern** (data/loading/error) har data-screen ka standard hai.

> **Rule:** fetch ke saath teen states: data, loading, error — user kabhi andhere mein na rahe.

## Q12. Fetch `/api/search` pe ja raha hai, backend `localhost:5001` pe hai — judta kaise?

**A:** **Proxy** — beech ka forwarding agent. Dev mein Vite karta hai:

**`vite.config.js`:**
```js
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:5001',              // /api/* -> FastAPI
      ws: true,                                     // WebSocket bhi forward
      rewrite: (path) => path.replace(/^\/api/, ''), // '/api' hata ke bhejo
    },
  },
}
```

Matlab: browser ne `/api/search` maanga → Vite ne chupchap
`localhost:5001/search` se la ke de diya. FE code mein sirf relative `/api` —
**kahin bhi deploy karo, code nahi badalta.** (Aur browser ki cross-origin/CORS
jhanjhat bhi nahi, kyunki browser ko sab same address se aata dikhta hai.)

Production mein yahi kaam nginx karta hai — agla sawal.

> **Rule:** FE hamesha relative `/api` bole; kaun sunega yeh proxy tay kare (dev: Vite, prod: nginx).

## Q13. Production mein yeh **nginx** kya cheez hai? Vite hi kyun nahi chala lete?

**A:** Vite **development ka aujaar** hai — uska dev server debugging ke liye
bana hai, bhaari hai, unsafe defaults. Production mein files serve karne ka
kaam ek **web server** ka hai, aur nginx duniya ka sabse battle-tested web
server hai — chhota, tez, boring (boring = achha, production mein).

Hamare nginx ke **3 kaam** hai. Poora **`frontend/nginx.conf`** block-by-block
(comments mere hai):

```nginx
server {
    listen 80;                          # port 80 pe sunta hai (container ke andar)
    root /usr/share/nginx/html;         # files yahan padi hai (build ka dist/)
    index index.html;
```
**Kaam #1 — dukaan ka counter:** `root` woh folder jahan build ki files hai;
koi `/assets/index-XXX.js` maange toh yahin se de do.

```nginx
    location /api/ws {
        proxy_pass http://fastapi-app:5000/ws;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;      # <- WS ka jaadu
        proxy_set_header Connection "upgrade";       # <- yeh dono lines
        proxy_read_timeout 24h;
    }
```
**Kaam #2 — WebSocket ka darwaza:** WS connection **HTTP se shuru** hota hai
aur phir dono side bolte hai *"is line ko UPGRADE karke permanent phone line
bana do"*. Yeh upgrade waali baat `Upgrade`/`Connection` headers mein hoti hai —
aur beech mein khada proxy by default inhe **aage nahi bhejta**. Yeh do
`proxy_set_header` lines nginx ko bolti hai: *"yeh headers pass kar, line
upgrade hone de."* Yeh na ho toh Live tab kabhi connect hi nahi hota (classic
production bug). `proxy_read_timeout 24h` = "line pe der tak chuppi ho toh bhi
kaat mat dena" — logs ka stream ghanton idle reh sakta hai.

```nginx
    location /api/ {
        proxy_pass http://fastapi-app:5000/;   # aakhri '/' = '/api' prefix STRIP
        proxy_buffering off;                   # jawab jama mat karo, turant bhejo
    }
```
**Kaam #2.5 — API ka forwarding:** `proxy_pass` ke end ka `/` subtle hai:
`/api/search` → `/search` (prefix kat gaya). Aur `fastapi-app` naam kahan se? —
docker compose network mein har service apne naam se milti hai (DNS).
`proxy_buffering off` = nginx jawab ko pehle poora ikattha na kare — streaming
responses ke liye zaroori.

```nginx
    location / {
        try_files $uri /index.html;    # file mili toh de do, warna index.html
    }
}
```
**Kaam #3 — SPA fallback:** React app ke "pages" asli files nahi hote — sab ek
`index.html` ke andar JS se bante hai. User seedha kisi aur path pe aaye toh
disk pe woh file **hai hi nahi** → 404 ho jaata. `try_files` bolta hai: *"file
mile toh file, warna index.html de do — aage React sambhal lega."*

Aur "**reverse proxy**" jo shabd sunta hai — yahi hai: **ek hi saamne ka
darwaza** (port 3000) jiske peeche nginx traffic baant raha hai — files khud,
`/api` FastAPI ko, `/api/ws` upgraded line pe. Building ka receptionist. 🛎️

> **Rule:** nginx = production ka darbaan: files serve + /api forward (prefix
> strip) + WS upgrade headers + SPA fallback. WS headers bhoole = Live tab murda.

## Q14. Live logs har second aa rahe hai — har second fetch maru? `useEffect` kya hai?

**A:** Har second fetch = **polling** — chalega par ganda (dher requests, phir
bhi deri). Live ke liye **WebSocket**: ek baar line jodo, server **khud bhejta
rehta hai** — phone call vs baar-baar missed-call check.

WS "kholna" component ki shakal ka hissa nahi — uske **janm pe hone wala kaam**
hai. Iske liye **`useEffect`**:

**`src/hooks/useLogStream.js` (core):**
```jsx
useEffect(() => {
  connect()                            // janm pe: WS kholo
  return () => wsRef.current?.close()  // maut pe: line kaato (cleanup)
}, [connect])

// connect ke andar:
const ws = new WebSocket(`ws://${window.location.host}/api/ws`)
ws.onmessage = (e) => {                // HAR aane wale message pe:
  const entry = { id: idRef.current++, ...JSON.parse(e.data) }
  setLogs((prev) => [...prev, entry].slice(-BUFFER_CAP))
}
```

`setLogs((prev) => ...)` ko todta hoon — isme 3 nayi cheezein hai:
- `(prev) => ...` — setter ko **function** dena: "purani value lo, nayi banao" —
  jab nayi value purani PE based ho, yahi safe tareeka
- `[...prev, entry]` — **spread**: purane saare items + naya = naya array
- `.slice(-500)` — aakhri 500 rakho (warna ghanton mein lakhs rows, browser dead)

Ek saans mein: *"purani list + naya log, aakhri 500 rakh ke register mein"* →
React feed repaint.

> **Rule:** baar-baar poochna = polling; server khud bheje = WebSocket; kholna/band
> useEffect ke janm/maut hisson mein.

## Q15. `useRef` bhi hai code mein — `useState` se alag kyun?

**A:** **useState = register jo repaint karata hai. useRef = chupki jeb jo kuch
nahi karati.** Jo value screen pe **nahi dikhti**, sirf logic ki hai — state mein
rakhoge toh faltu repaints.

Hamare asli examples (`useLogStream.js`):
```jsx
const wsRef = useRef(null)       // WebSocket object — screen ko kya lena dena
const pausedRef = useRef(false)  // andar ka flag
const idRef = useRef(0)          // logs ko id dene ka counter
```
Padhna/likhna `.current` se: `wsRef.current.close()`, `idRef.current++`.

Test jo hamesha kaam karta hai: **"yeh badle toh screen pe kuch badalna
chahiye?"** Haan → useState. Nahi → useRef.

> **Rule:** dikhta hai toh state, sirf logic hai toh ref.

## Q16. "Logs / min" wala tile kaise GINTA hai? Yeh `timesRef` kya kar raha hai?

**A:** Yeh **sliding window** ka classic hai — aur ref vs state ka sabse sundar
example hamare code mein. Sawal hai: *"pichhle 60 second mein kitne logs aaye?"*
— dhyan de, "ab tak total" nahi, **pichhle 60 second** — ek khidki jo waqt ke
saath sarakti rehti hai. 🪟

**Poora mechanism 3 hisson mein** (`src/hooks/useLogStream.js`, comments mere):

**Hissa 1 — har event ki entry time note karo:**
```jsx
const timesRef = useRef([])          // timestamps ki chupki jeb
// ...onmessage ke andar, har log pe:
timesRef.current.push(Date.now())    // "yeh wala IS waqt aaya" — bas itna
```
`Date.now()` = abhi ka time milliseconds mein. Har aane wale log ki sirf
**ghadi ki reading** jama kar rahe hai, log khud nahi.

**Hissa 2 — ek alag ghadi har 2 second mein khidki saaf karti hai:**
```jsx
useEffect(() => {
  const t = setInterval(() => {                    // har 2s mein yeh chalao
    const cutoff = Date.now() - 60_000             // "60s pehle" ki lakeer
    timesRef.current = timesRef.current.filter((ts) => ts > cutoff)
    // lakeer se purani readings PHENK do — khidki sarki
    setLogsPerMin(timesRef.current.length)         // jo bachi = rate!
  }, 2000)
  return () => clearInterval(t)                    // maut pe ghadi band (leak nahi)
}, [])
```
- `setInterval(fn, 2000)` = browser ki ghadi: "yeh function har 2000ms pe chalao"
- `60_000` = 60,000ms = 60s (underscore sirf padhne ki sahuliyat, JS ignore karta hai)
- `.filter(ts => ts > cutoff)` = sirf woh readings rakho jo lakeer ke is paar
  (naye) hai
- `clearInterval` cleanup mein — warna component mar bhi jaye, ghadi bajti rahe
  (memory leak)

**Hissa 3 — ginti = jawab.** Jo timestamps bache, woh sab pichhle 60s ke hai —
unka `.length` hi "logs/min".

**Dry run** — events aaye t=5s, 20s, 50s, 90s pe; ab t=95s hai, cutoff = 35s:

| Reading | 35s ki lakeer ke paar? | Bachi? |
|---|---|---|
| 5s | nahi (purani) | ❌ phenki |
| 20s | nahi | ❌ phenki |
| 50s | haan | ✅ |
| 90s | haan | ✅ |

`length = 2` → tile pe "2". Agle 2s mein phir wahi — khidki sarakti rahegi.

**Ab sabse achha sawal — timestamps `useRef` mein KYUN, `useState` mein kyun
nahi?** Kyunki readings **har event pe** badalti hai (second mein kai baar) —
state hoti toh **har event pe poora component repaint**. Par screen ko raw
readings chahiye hi nahi — usse sirf **har 2s mein final count** chahiye. Toh
division of labor: kachcha data chupki jeb mein (`timesRef`, no repaint), pakka
jawab register mein (`setLogsPerMin`, repaint sirf har 2s). Q15 wala test yaad
kar — perfectly fit baithta hai.

> **Rule:** sliding window = readings jama karo, har tick pe purani phenko, bachi
> hui gin lo — kachcha data ref mein, final count state mein.

## Q17. WS wala poora logic App.jsx mein thoos du?

**A:** Nahi — **custom hook**: apna logic ka packet, `use` naam se shuru.
Saara live-stream logic **`hooks/useLogStream.js`** mein packed, bahar saaf
interface:

```jsx
// App.jsx mein bas:
const stream = useLogStream()
// stream.logs, stream.status, stream.pause(), stream.resume(), stream.setFilter()
```

App ko pata hi nahi andar WS hai ya kabootar 🕊️ — usse logs milte hai aur
buttons. Kal WS ki jagah kuch aur lagao — sirf hook badlega, UI waise hi.
Isko **separation of concerns** bolte hai (har cheez apna kaam kare, doosre ke
ghar na ghuse).

> **Rule:** logic mota ho raha hai ya do jagah chahiye → custom hook mein nikaalo.

## Q18. Components ke beech data kaise flow hota hai?

**A:** React mein traffic **one-way**: **upar se neeche props**, neeche se upar
**callbacks**.

```
        App (stream yahan bana)
         │ props: stream ⬇
      LiveView
         │ props: logs ⬇        ⬆ onChange() callback
      LogFeed / SourcePicker
```

Neeche bhejna — `<LiveView stream={stream} />`.
Upar khabar — child ko badalne ka adhikar nahi, woh parent ka diya function
bajata hai:
```jsx
// LiveView (parent): function banaya, neeche diya
<SourcePicker selected={selected} onChange={onSelect} />
// SourcePicker (child): user ne click kiya toh
onChange(name)   // "malik, user ne yeh chuna" — badlega parent hi
```

Data ka **malik ek** (jahan useState hai) → value galat ho toh sirf malik ke
ghar dekho.

> **Rule:** data neeche props se, events upar callbacks se — malik ek, confusion zero.

## Q19. Scroll ka poora system samjha — live mein neeche chipakna, search mein aur laana. Kaise?

**A:** Dono ek hi component mein hai (**`src/components/LogFeed.jsx`**) aur dono
ka base ek hi hai: **browser ke 3 scroll numbers.** Pehle woh:

```
┌──────────────┐ ▲
│ (padh liya)  │ │ scrollTop = kitna upar nikal aaye
├──────────────┤ ▼
│  SCREEN PE   │ ▲ clientHeight = dabbe ki visible height
│  DIKH RAHA   │ ▼
├──────────────┤ ▲
│ (aage baaki) │ │ ← fromBottom = NEECHE kitna bacha
└──────────────┘ ▼   scrollHeight = poore content ki total height
```

Formula har jagah yahi: `fromBottom = scrollHeight − scrollTop − clientHeight`.
Dry run (total 1000, screen 500):

| scrollTop | fromBottom | matlab |
|---|---|---|
| 0 | 500 | top pe hai |
| 350 | 150 | end ke paas |
| 500 | 0 | bilkul bottom |

Ab **`LogFeed.jsx` ka asli code** (comments mere):
```jsx
const onScroll = () => {
  const el = ref.current
  const fromBottom = el.scrollHeight - el.scrollTop - el.clientHeight
  stickRef.current = fromBottom < 40                    // (A) live ka chipakna
  if (onEndReached && fromBottom < 200) onEndReached()  // (B) search ka "aur lao"
}

useEffect(() => {
  const el = ref.current
  if (el && follow && stickRef.current) el.scrollTop = el.scrollHeight
  // (C) naya log aaya AUR hum chipke hue the -> zabardasti bottom pe le jao
}, [logs, follow])
```

**(A) Live ka "chipakna" (stick-to-bottom):** `stickRef` ek chupki jeb hai
(Q15!) jo yaad rakhti hai — *"user abhi bottom ke 40px ke andar hai?"* Haan =
woh live follow karna chahta hai. Ab **(C)** dekh: jab bhi `logs` badle (naya
event aaya), agar chipke hue the toh `scrollTop = scrollHeight` — seedha bottom.
**Par** agar user ne upar scroll kiya (koi purana ERROR padh raha hai) toh
`fromBottom` bada ho gaya → `stickRef` false → (C) kuch nahi karta → **uski
reading mein koi khalal nahi.** Neeche wapas aate hi phir chipak jaata hai.
Bina is logic ke live feed padhna namumkin hota — har second neeche khinch
jaata.

**(B) Search ka infinite scroll:** end se **200px pehle hi** ghanti — user ko
rukna na pade, naye results pehunchne se pehle aa jaye. Ghanti bajne pe
`SearchView.jsx` ka `loadMore` chalta hai:
```jsx
const loadMore = async () => {
  if (!cursor || busyRef.current) return   // TAALA (neeche dekho)
  busyRef.current = true
  const { data, next } = await searchLogs(range.from, range.to, cursor, ...)
  setResults((prev) => [...prev, ...data.map(...)])  // naye 100 PEECHHE jude
  setCursor(next)                                    // agla bookmark
  busyRef.current = false
}
```
Do guards ke bina yeh phat jaata:
1. **Taala (`busyRef`)** — scroll event **machine-gun** hai: ek flick = 30-50
   events = 30-50 duplicate requests. Pehla event taala lagata hai, baaki 29
   `return` se laut jaate hai. Ref isliye (state nahi) kyunki 30 events **ek hi
   repaint ke andar** aa jaate hai — ref turant dikhta hai, state agle render pe.
2. **Cursor-detach** — `onEndReached={cursor ? loadMore : undefined}`: pages
   khatam (`cursor null`) toh ghanti ka taar hi kaat do.

**Dono thresholds alag kyun?** 40px = *"kya user bottom PE hai"* ka sawal —
tight hona chahiye warna upar padhte user ko ghaseet lenge. 200px = *"kya
pehle se hi mangwa lu"* — dheela hona chahiye taaki wait na ho. Alag sawal,
alag number.

> **Rule:** ek formula (fromBottom), do sawal — `<40` = chipko (live),
> `<200` = mangwao (search) — aur mangwane pe taala + cursor guard pakka.

## Q20. Design consistent kaise — colors har jagah same?

**A:** Do cheezein:
1. **Tokens** (Q6) — saare colors `index.css` ke `@theme` mein.
2. **Ek source = ek rang, hamesha** — `lib/logs.js`:
```jsx
const slotBySource = new Map()
export function sourceColor(source) {
  if (!slotBySource.has(source)) slotBySource.set(source, slotBySource.size % SERIES.length)
  return SERIES[slotBySource.get(source)]  // billing-service = hamesha wahi rang
}
```
Pehla source aaya → pehla color, doosra → doosra... aur **jo mila woh pakka** —
badge, feed, picker sab jagah wahi.

> **Rule:** rang kabhi inline nahi — tokens + ek helper = consistency free.

## Q21. App ban gayi. PRODUCTION ke liye kya karu?

**A:** `npm run build` — Vite ka **anuvaad**:

```
dist/
├── index.html
└── assets/
    ├── index-CN1tPWDe.js   ← saari JSX -> plain JS (~200KB)
    └── index-D_9rSnW.css   ← saara Tailwind -> plain CSS
```

Woh ajeeb naam (`CN1tPWDe`) file ke content ka **hash** hai — content badla toh
naam badla → browser ka purana cache khud bekaar (favicon cache ka drama yaad
hai? Yahi trick usse rokti hai). `dist/` = bas static files — koi node/React
runtime nahi chahiye. React sirf **banate waqt** chahiye tha.

> **Rule:** build = anuvaad + hash naming; dist/ = files, kahin bhi rakh do.

## Q22. Docker mein kaise daala?

**A:** **`frontend/Dockerfile`** — 2-stage:

```dockerfile
FROM node:24-alpine AS build       # STAGE 1: FACTORY
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci                          # lock file ke EXACT versions
COPY . .
RUN npm run build                   # dist/ ban gaya

FROM nginx:alpine                   # STAGE 2: DUKAAN
COPY --from=build /app/dist /usr/share/nginx/html   # factory se sirf maal
COPY nginx.conf /etc/nginx/conf.d/default.conf      # Q13 wala darbaan
```

Factory (node + node_modules, sab bhaari) **final image mein jaata hi nahi** —
dukaan mein sirf nginx + dist/. Image chhoti, attack surface chhota, boot tez.

> **Rule:** 2-stage docker = factory alag, dukaan alag — aujaar image se bahar.

## Q23. Bas? Ab aage kya seekhu?

**A:** Haan — jo dashboard tu chala raha hai, inhi 22 jawabon se bana hai. Aage:

1. **react.dev ka "Learn" section** — ab sab pehchana lagega
2. **React Router** — jab URL wale multiple pages chahiye
3. **TypeScript** — JS + types, badi codebase ka standard
4. Kabhi zaroorat pade toh state libraries (Zustand) — jab tak useState + props
   kaafi hai, tab tak kaafi hai

> **Rule:** framework code LIKHNE se seekha jaata hai — is project ki file khol,
> kuch tod, theek kar. Wahi asli syllabus hai. 🏏

---

## Cheat-sheet (poora lecture ek table mein)

| Sawal | Ek-line jawab |
|---|---|
| Framework? | React — ek core idea, bada ecosystem |
| Shuru? | Vite — dev server + builder |
| Packages? | npm + package.json (node_modules git se bahar) |
| Style? | Tailwind — classes element pe, tokens ek jagah |
| Component? | function(props) → JSX |
| Badalna? | useState — setter se badlo, React repaint karega |
| List? | .map() + key |
| Backend? | fetch (api.js) + data/loading/error |
| /api judta kaise? | proxy — dev: Vite, prod: nginx |
| nginx? | darbaan: files + /api forward + WS upgrade + SPA fallback |
| Live data? | WebSocket + useEffect (janm/maut) |
| Chupka data? | useRef (repaint nahi) |
| Logs/min? | sliding window — readings ref mein, count state mein |
| Logic reuse? | custom hook (useLogStream) |
| Data flow? | props neeche, callbacks upar |
| Scroll? | fromBottom: <40 chipko, <200 mangwao (+ taala, cursor) |
| Ship? | npm run build → dist → nginx → docker 2-stage |

**Mantra: data badlo, screen badlegi.** Baaki sab detail hai. 🏏
