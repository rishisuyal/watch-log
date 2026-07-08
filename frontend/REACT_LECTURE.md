# Watch-Log Frontend — Shuruwaat Se, Sawal-Jawab Mein 🏗️

> Format simple hai: main frontend **zero se bana raha hoon**, aur har kadam pe
> wahi sawal pooch raha hoon jo tu poochta — phir uska jawab de raha hoon,
> reason ke saath, **isi project ke asli code** se. Upar se neeche padh —
> end tak poora dashboard ban chuka hoga.

---

## Q1. Mujhe log-monitoring ka dashboard banana hai. Plain HTML/JS se banau ya kisi framework se?

**A:** Chhota static page hota (ek form, do paragraphs) toh plain HTML/JS best tha —
framework overkill hota. Par tera dashboard **zinda** cheez hai: har second naye
logs, counters badalte hue, tabs, filters, pause/resume. Plain JS mein iska matlab:
har update pe khud DOM elements dhoondo (`document.getElementById...`), purana
mitao, naya likho — 20 jagah dikhta data = 20 jagah haath se. Do hafte mein
spaghetti ban jaata.

Framework ka sauda yeh hai: **tu data sambhaal, screen framework sambhalega.**
Data badla → screen apne aap. Jitna zyada "live" app, utna bada framework ka fayda.

> **Rule:** content-page = plain HTML; data-badalta-app = framework.

## Q2. Framework kaunsa — React, Angular, ya Vue?

**A:** Teeno se kaam ho jaata, par humne **React** liya. Seedha comparison:

| | React | Angular | Vue |
|---|---|---|---|
| Kya hai | library (sirf UI) | full framework (sab kuch fixed) | beech ka |
| Seekhna | ek core idea | bada syllabus (TS, DI, RxJS...) | aasan |
| Ecosystem/naukri | sabse bada | enterprise heavy | chhota |
| Style | "JS hi hai" | "hamara tareeka" | templates |

Reasons jo humne dekhe:
1. **Ek hi core idea** — state badlo, screen badlegi. Baaki sab isi ke upar. Angular
   mein pehle din se 6 concepts chahiye.
2. **Sabse bada ecosystem** — har problem ka package, har error ka StackOverflow.
3. React **library** hai, framework nahi — sirf UI sambhalta hai, baaki tu
   apni marzi se jodta hai. Chhote project pe yahi freedom achhi lagti hai.

> **Rule:** pehla project + chhoti team + seekhna bhi hai = React safe default.

## Q3. Theek hai React. Ab project SHURU kaise karu?

**A:** **Vite** se (bolte hai "veet"). Ek command aur poora dhaancha ready:

```sh
npm create vite@latest frontend -- --template react
cd frontend && npm install && npm run dev
```

**Vite hai kya?** Do kaam karta hai:
1. **Dev server** — `npm run dev` → `localhost:5173` pe app, aur **hot reload**:
   file save karte hi browser khud update (refresh bhi nahi dabana).
2. **Builder** — `npm run build` → tumhara modern code browser-wali plain
   JS/CSS mein anuvaad (yeh Q20 mein).

**Vite hi kyun?** Purana standard (create-react-app) ab officially retired hai,
slow tha. Vite instant start hota hai aur aaj ka default hai — React ki apni docs
bhi yahi bolti hai.

> **Rule:** naya React project = Vite. Discussion khatam. 😄

## Q4. Yeh `npm` kya cheez hai jo har command mein aa raha hai? Aur `package.json`?

**A:** **npm = JS duniya ka app store.** Ready-made code ke packages download
karta hai. Aur **`package.json` = tere project ka ration card** — kya-kya chahiye
uski list:

**`frontend/package.json` (hamara asli):**
```json
{
  "scripts": {
    "dev": "vite",            // npm run dev  -> dev server
    "build": "vite build"     // npm run build -> production files
  },
  "dependencies": {
    "react": "^19.1.0",       // app ke saath jayega
    "react-dom": "^19.1.0"
  },
  "devDependencies": {
    "vite": "^6.3.5",         // sirf banate waqt chahiye
    "tailwindcss": "^4.1.10"
  }
}
```

- `npm install` → yeh list padh ke sab **`node_modules/`** folder mein utaarta hai.
  Woh folder bhaari hota hai (100MB+), isliye git mein kabhi nahi jaata
  (`.gitignore` mein hai) — kisi ko project do toh woh khud `npm install` kar lega.
- `dependencies` vs `devDependencies`: pehla app ka hissa banta hai, doosra sirf
  factory ka औज़ार.

> **Rule:** package.json = list, npm install = list ka saman lao, node_modules = godown (git se bahar).

## Q5. Project ke andar files kaise organize karu?

**A:** Hamara structure — har folder ka ek matlab:

```
frontend/
├── index.html          ← EK page (poori app iske andar)
├── package.json        ← ration card
├── vite.config.js      ← Vite ki settings (+ /api proxy, Q12)
└── src/
    ├── main.jsx        ← entry — React ko jagata hai
    ├── App.jsx         ← sabse upar ka component (header + tabs)
    ├── index.css       ← Tailwind + colors (Q6)
    ├── api.js          ← backend se baat (Q12)
    ├── lib/logs.js     ← chhote helper functions
    ├── hooks/          ← reusable logic (Q15)
    │   └── useLogStream.js
    ├── components/     ← chhote LEGO blocks
    │   ├── StatTile.jsx, Button.jsx, LogRow.jsx,
    │   ├── LogFeed.jsx, SourceBadge.jsx, ...
    └── views/          ← bade blocks (poora tab)
        ├── LiveView.jsx
        └── SearchView.jsx
```

Funda: **components** = chhote reusable tukde, **views** = unse bane poore
screens, **hooks** = logic bina shakal ke, **lib** = plain JS helpers.

> **Rule:** shakal components mein, screens views mein, logic hooks mein.

## Q6. Styling kaise karu — alag CSS file likhu?

**A:** Ho sakta tha, par humne **Tailwind** liya. Traditional CSS mein: alag file,
class ka naam socho, wahan style likho, idhar naam lagao — do file ke beech
ping-pong. Tailwind mein ready-made chhoti classes **seedha element pe**:

```jsx
<div className="bg-surface border rounded-[10px] px-4 py-3.5">
   // bg-surface = hamara dark background, rounded = gol corner,
   // px/py = andar ki spacing — sab yahi, koi doosri file nahi
```

Aur apne colors humne ek jagah register kiye — **`src/index.css`:**
```css
@theme {
  --color-surface: #1a1a19;    /* isse `bg-surface` class ban gayi */
  --color-series-1: #3987e5;   /* `text-series-1`, `bg-series-1`... */
  --color-status-critical: #d03b3b;
}
```
Ab poore app mein wahi colors — consistency free mein.

> **Rule:** Tailwind = style wahi likho jahan element hai; tokens ek jagah, classes har jagah.

## Q7. Ab PEHLA component kaise likhu?

**A:** Component = **ek JS function jo apni shakal lautata hai.** Hamara sabse
seedha wala — **`src/components/StatTile.jsx`** (thoda ghata ke):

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
- `export default function StatTile` — function banaya aur bahar bhejne layak kiya
- `({ label, value, sub })` — **props**: jo bhi isse use karega, yeh data dega.
  `{ }` wala style = **destructuring** — "aaye hue object me se yeh 3 cheezein nikaal lo"
- `return ( <div>...</div> )` — **JSX**: JS ke andar HTML-jaisa. Build pe asli JS banta hai
- `{label}` — curly braces = "yahan JS value chipkao"
- `{sub && <div>...}` — chalaki: `sub` khaali toh kuch nahi, ho toh div — optional line

Aur use karna? Import karo, tag ki tarah lagao, props do:
```jsx
import StatTile from '../components/StatTile'
...
<StatTile label="Logs / min" value={42} sub="last 60 s" />
<StatTile label="Errors" value={0} />     // wahi block, alag data
```

> **Rule:** component = function(props) → JSX. Ek baar likho, sau baar lagao.

## Q8. Page pe kuch BADALNA hai (jaise tab switch). Normal variable kyun kaam nahi karta?

**A:** Kyunki React ko **pata hi nahi chalega** ki variable badla — woh screen
repaint kab kare? Isliye React ka apna register hai: **`useState`**.

**`src/App.jsx` (asli code):**
```jsx
const [tab, setTab] = useState('Live')
//     │      │                  └ shuru ki value
//     │      └ badalne ka EKMATRA tareeka
//     └ abhi ki value (sirf padhne ke liye)
```

`setTab('Search')` bolo → React value badalta hai **aur** component ko dobara
chala ke nayi screen paint karta hai (**re-render**). `tab = 'Search'` seedha
likhoge → value badlegi par screen nahi (React ko khabar hi nahi).

Aur tab-switching? Bas conditional render:
```jsx
{tab === 'Live' ? <LiveView stream={stream} /> : <SearchView />}
// tab ki value ke hisaab se React alag component paint karta hai
// — PAGE RELOAD NAHI HOTA, isliye "Single Page App"
```

> **Rule:** jo cheez badalne pe screen badalni chahiye, woh `useState` mein — aur badlo sirf setter se.

## Q9. Ok, list of logs dikhani hai — 100 rows ka HTML haath se toh nahi likhunga?

**A:** Nahi — **`.map()`** se. Array ke har item ko component mein badlo:

**`src/components/LogFeed.jsx` (core line):**
```jsx
{logs.map((log) => <LogRow key={log.id} log={log} />)}
//  100 logs ka array -> 100 LogRow components, ek line mein
```

- `logs.map(...)` — JS ka array method: har item pe function chala ke naya array
- `key={log.id}` — **zaroori**: React ko har row ki alag pehchaan chahiye taaki
  update pe woh sirf badli hui rows repaint kare, poori list nahi. Key bhoole
  toh warning + sust app.
- `log={log}` — poora log object props mein neeche bhej diya; `LogRow` usme se
  time/source/message nikaal ke ek line banata hai.

> **Rule:** list = `array.map(item => <Component key={uniqueId} ... />)` — key kabhi mat bhoolna.

## Q10. Backend se data kaise laau? (search wale logs)

**A:** Browser ke built-in **`fetch`** se. Humne saari backend-baat ek file mein
rakhi — **`src/api.js`:**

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
- `async` / `await` — "yeh kaam time lega (network!), jawab aane tak is line pe
  ruk" — par browser jam nahi hota, baaki sab chalta rehta hai
- `JSON.stringify(obj)` — JS object ko text banao (network pe text hi jaata hai);
  ulta `res.json()` — aaye text ko wapas object
- `json.data ?? []` — "data ho toh data, warna khaali array" (crash-proof)

> **Rule:** backend-baat ek hi file (api.js) mein rakho — kal URL badle toh ek jagah badlo.

## Q11. Yeh fetch call component mein KAHAN likhu? Aur loading/error ka kya?

**A:** Event ke jawab mein (button click) ya janm pe (`useEffect`, Q13). Search
mein user ke **Search dabane pe** — **`src/views/SearchView.jsx`** (ghata ke):

```jsx
const [results, setResults] = useState(null)   // aaya hua data
const [loading, setLoading] = useState(false)  // abhi la rahe hai?
const [error, setError] = useState(null)       // kuch phata?

const runSearch = async (from, to) => {
  setLoading(true)                   // spinner on -> button "Searching..."
  setError(null)
  try {
    const { data, next } = await searchLogs(from, to)
    setResults(data)                 // aaya -> state -> React ne table paint ki
  } catch (e) {
    setError(e.message)              // phata -> laal error box dikhega
  } finally {
    setLoading(false)                // dono case mein spinner off
  }
}
```

Yeh **teen-state pattern** (data/loading/error) har data-laane-wali screen ka
standard hai — ratta maar le, har jagah yahi milega.

> **Rule:** fetch ke saath hamesha teen states: data, loading, error — user ko kabhi khaali andhere mein mat chhodo.

## Q12. Ruk — fetch `/api/search` pe jaa raha hai, par backend toh `localhost:5001` pe hai. Yeh judta kaise hai?

**A:** **Proxy** — beech ka forwarding agent. Do jagah set hai:

**Dev mein** — **`vite.config.js`:**
```js
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:5001',   // /api/* -> FastAPI
      rewrite: (path) => path.replace(/^\/api/, ''),  // '/api' hata ke bhejo
    },
  },
}
```

**Production mein** — nginx (`frontend/nginx.conf`) same kaam karta hai.

Fayda: FE code mein sirf `/api/...` relative path — **kahin bhi deploy karo,
code nahi badalta**, bas proxy ki setting badalti hai. (Aur browser ki
cross-origin/CORS wali jhanjhat bhi nahi aati kyunki browser ko sab same
address se aata dikhta hai.)

> **Rule:** FE hamesha relative `/api` bole; kaun sunta hai yeh proxy decide kare (dev: Vite, prod: nginx).

## Q13. Live logs har second aa rahe hai — kya har second fetch maru? Aur `useEffect` kya hai?

**A:** Har second fetch = **polling** — chalega par ganda (dher saari requests,
phir bhi 1s ki deri). Live ke liye **WebSocket**: ek baar line jodo, phir server
**khud bhejta rehta hai** — jaise phone call vs baar-baar missed call check karna.

Par WebSocket "kholna" ek **side-effect** hai — component ki shakal ka hissa
nahi, uske janm pe hone wala kaam. Iske liye React deta hai **`useEffect`**:

**`src/hooks/useLogStream.js` (core):**
```jsx
useEffect(() => {
  connect()                          // janm pe: WS kholo
  return () => wsRef.current?.close()  // maut pe: line kaato (cleanup)
}, [connect])                        // [] wala hissa: "yeh dobara kab chale"

// aur connect ke andar:
const ws = new WebSocket(`ws://${window.location.host}/api/ws`)
ws.onmessage = (e) => {              // HAR aane wale message pe:
  const entry = { id: idRef.current++, ...JSON.parse(e.data) }
  setLogs((prev) => [...prev, entry].slice(-BUFFER_CAP))
}
```

Woh `setLogs((prev) => ...)` wali line ko todta hoon, kyunki isme 3 nayi cheezein hai:
- `(prev) => ...` — setter ko **function** dena: "purani value lo, nayi banao" —
  jab nayi value purani PE based ho toh yahi safe tareeka
- `[...prev, entry]` — **spread**: purane array ke saare items + ek naya = naya array
- `.slice(-500)` — sirf aakhri 500 rakho (warna ghanton mein browser lakhs rows se mar jaye)

Poori line ek saans mein: *"purani list + naya log, aakhri 500 rakh ke register mein daal do"* → React feed repaint.

> **Rule:** baar-baar poochna = polling (fetch), server khud bheje = WebSocket; kholna-band karna useEffect ke janm/maut wale hisson mein.

## Q14. `useRef` bhi dikh raha hai code mein — woh `useState` se alag kyun?

**A:** **`useState` = register jo repaint karata hai. `useRef` = chupki jeb jo
kuch nahi karati.** Jo value screen pe **nahi dikhti**, sirf logic ke kaam ki hai —
usse state mein rakhoge toh faltu repaints.

Hamare asli examples (`useLogStream.js`):
```jsx
const wsRef = useRef(null)       // WebSocket ka object — screen ko kya lena dena
const pausedRef = useRef(false)  // andar ka flag
const idRef = useRef(0)          // har log ko id dene ka counter
```
Padhna/likhna `.current` se: `wsRef.current.close()`, `idRef.current++`.

Simple test jo hamesha kaam karta hai: **"yeh value badle toh kya screen pe kuch
badalna chahiye?"** Haan → `useState`. Nahi → `useRef`.

> **Rule:** dikhta hai toh state, sirf logic hai toh ref.

## Q15. Yeh WS wala poora logic App.jsx mein thoos du? Ganda nahi lagega?

**A:** Bilkul lagega — isliye React mein **custom hook** hota hai: apna logic ka
packet, `use` naam se shuru hone wala function. Humne saara live-stream logic
**`hooks/useLogStream.js`** mein packed kiya, aur bahar sirf saaf interface diya:

```jsx
// App.jsx mein bas itna:
const stream = useLogStream()
// stream.logs, stream.status, stream.pause(), stream.resume(), stream.setFilter()
```

App ko pata hi nahi WS hai ya kabootar 🕊️ — usse bas logs milte hai aur buttons.
Kal WebSocket ki jagah kuch aur laga do, sirf hook badlega, poora UI waise hi
chalega. Isko **separation of concerns** bolte hai (matlab: har cheez apna kaam
kare, doosre ke ghar mein na ghuse).

> **Rule:** do components ko same logic chahiye ya component mota ho raha hai → logic custom hook mein nikaalo.

## Q16. Components ke beech data kaise flow hota hai? (App ka stream LiveView tak kaise)

**A:** React mein data ka traffic **one-way** hai: **upar se neeche props mein**,
aur neeche se upar **callback functions** se.

```
        App (stream yahan bana)
         │ props: stream ⬇
      LiveView
         │ props: logs ⬇        ⬆ onToggle() callback
      LogFeed / SourcePicker
```

**Neeche bhejna** — `App.jsx`: `<LiveView stream={stream} />`
**Upar khabar karna** — `SourcePicker` ko badalne ka adhikar nahi, woh bas
parent ka diya function bajata hai:
```jsx
// LiveView (parent): function banaya, neeche diya
<SourcePicker selected={selected} onChange={onSelect} />
// SourcePicker (child): user ne click kiya toh parent ko bola
onChange(name)   // "malik, user ne yeh chuna" — badlega parent hi
```

Isse data ka **malik ek hi hota hai** (jahan useState hai), aur bugs dhoondhna
aasan — value galat hai toh sirf malik ke ghar dekho.

> **Rule:** data neeche props se, events upar callbacks se — malik ek, confusion zero.

## Q17. Search mein scroll khatam hote hi aur results kaise aate hai?

**A:** **Infinite scroll** — teen hisson ka khel (poora `LogFeed.jsx` +
`SearchView.jsx` mein):

```jsx
// 1. NAAP: neeche kitna bacha hai
const fromBottom = el.scrollHeight - el.scrollTop - el.clientHeight
//                  (total)         (padh liya)    (screen pe dikh raha)

// 2. GHANTI: end se 200px pehle
if (onEndReached && fromBottom < 200) onEndReached()

// 3. TAALA: ek waqt mein ek hi request (scroll events machine-gun hote hai)
if (!cursor || busyRef.current) return
```

Aur backend se har page ke saath ek **cursor** aata hai ("yahan tak diya, iske
baad se maangna") — agli request usi cursor ke saath jaati hai, naye 100 results
list mein **jud** jaate hai (`setResults(prev => [...prev, ...data])`). Cursor
`null` aaya = pages khatam = ghanti hi hata do.

> **Rule:** infinite scroll = naap (scroll math) + ghanti (threshold) + taala (busy flag) + cursor.

## Q18. Design consistent kaise rahe — colors har jagah same?

**A:** Do cheezein:
1. **Tokens** (Q6) — saare colors `index.css` ke `@theme` mein, classes se use.
2. **Ek source, ek rang** — `lib/logs.js` ki `sourceColor()`: har naye service ko
   fixed order mein agla color milta hai aur **wahi rehta hai**:
```jsx
const slotBySource = new Map()
export function sourceColor(source) {
  if (!slotBySource.has(source)) slotBySource.set(source, slotBySource.size % SERIES.length)
  return SERIES[slotBySource.get(source)]   // billing-service = hamesha wahi rang
}
```
Chhoti si file, par isi se poore dashboard mein `billing-service` har jagah
ek jaisa dikhta hai — badge, feed, picker.

> **Rule:** rang kabhi inline mat likho — tokens + ek helper, consistency free.

## Q19. App ban gayi. Ab PRODUCTION ke liye kya karu?

**A:** `npm run build`. Vite saara modern code **anuvaad** karke `dist/` folder
mein static files bana deta hai:

```
dist/
├── index.html
└── assets/
    ├── index-CN1tPWDe.js    ← saari JSX -> plain JS (~200KB)
    └── index-D_9rSnW.css    ← saara Tailwind -> plain CSS
```

Woh ajeeb naam (`CN1tPWDe`) file ke content ka **hash** hai — content badla toh
naam badla → browser ka purana cache khud bekaar. (Yaad hai favicon cache ka
drama? Yahi trick usse bachati hai.)

`dist/` ko koi bhi static server de sakta hai — koi node/React runtime nahi
chahiye. React sirf **banate waqt** chahiye tha.

> **Rule:** build = anuvaad + hash naming; dist/ = bas files, kahin bhi rakh do.

## Q20. Deploy — docker mein kaise daala?

**A:** **`frontend/Dockerfile`** — 2-stage build:

```dockerfile
FROM node:24-alpine AS build       # STAGE 1: FACTORY
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci                          # exact wahi versions jo lock file mein
COPY . .
RUN npm run build                   # dist/ ban gaya

FROM nginx:alpine                   # STAGE 2: DUKAAN
COPY --from=build /app/dist /usr/share/nginx/html   # factory se sirf maal
COPY nginx.conf /etc/nginx/conf.d/default.conf
```

Factory (node, node_modules — sab bhaari) **final image mein jaata hi nahi** —
dukaan mein sirf nginx + dist/. Image chhoti, surface chhota.

Aur nginx (`nginx.conf`) teen kaam: static files serve, `/api/*` → FastAPI
forward, aur `/api/ws` pe **WebSocket upgrade** (special headers — WS normal
HTTP nahi hai, nginx ko batana padta hai "yeh line pakde rakhna").

> **Rule:** 2-stage docker = factory alag, dukaan alag — bhaari tools image se bahar.

## Q21. Bas? Poora ban gaya? Ab aage kya seekhu?

**A:** Haan — jo dashboard tu chala raha hai, woh inhi 20 jawabon se bana hai.
Aage ka nasha, is order mein:

1. **React docs ka "Learn" section** (react.dev) — ab padhega toh sab pehchana
   lagega, kyunki tu ek asli app dekh chuka hai
2. **React Router** — jab ek se zyada "pages" chahiye (URLs ke saath)
3. **TypeScript** — JS + types; badi FE codebase ka standard
4. Phir kabhi: state libraries (Zustand/Redux) — jab state 10 components mein
   bikhairne lage. Tab tak `useState` + props kaafi hai.

> **Rule:** framework code likhne se seekha jaata hai, list padhne se nahi — is
> project ki koi file khol, kuch tod, theek kar. Wahi asli syllabus hai. 🏏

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
| Backend? | fetch (api.js) + data/loading/error pattern |
| /api kaise judta? | proxy — dev: Vite, prod: nginx |
| Live data? | WebSocket + useEffect (janm/maut) |
| Chupka data? | useRef (repaint nahi) |
| Logic reuse? | custom hook (useLogStream) |
| Data flow? | props neeche, callbacks upar |
| Infinite scroll? | naap + ghanti + taala + cursor |
| Ship? | npm run build → dist → nginx → docker 2-stage |

**Mantra: data badlo, screen badlegi.** Baaki sab detail hai. 🏏
