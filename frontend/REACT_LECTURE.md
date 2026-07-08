# React Lecture — Watch-Log Frontend, Zameen Se 🏏

> Backbencher edition: tu React ka R bhi nahi jaanta, aur is file ke khatam hote-hote
> tu is project ki har FE file padh lega. Story ek hi hai poore lecture mein —
> **cricket stadium ka scoreboard system**. Chal shuru karte hai.

**Route map:**
1. [Browser sirf 3 bhashayein samajhta hai](#1-browser-sirf-3-bhashayein-samajhta-hai)
2. [React ka ek hi bada idea](#2-react-ka-ek-hi-bada-idea)
3. [Scaffold — npm, Vite, Tailwind](#3-scaffold--npm-vite-tailwind)
4. [Entry chain — switch se bulb tak](#4-entry-chain--switch-se-bulb-tak)
5. [useLogStream — dashboard ka dil](#5-uselogstream--dashboard-ka-dil)
6. [Components — LEGO blocks](#6-components--lego-blocks)
7. [Views + API — assembly line](#7-views--api--assembly-line)
8. [Build & serving — JSX se browser tak](#8-build--serving--jsx-se-browser-tak)
9. [30-second revision](#9-bell-bajne-se-pehle--30-second-revision)
10. [Self-quiz](#10-self-quiz-answers-neeche-ulte-likhe-hai)

---

## 1. Browser sirf 3 bhashayein samajhta hai

Duniya ki har webpage bas 3 cheezon se banti hai:

| Bhasha | Kaam | Scoreboard analogy |
|---|---|---|
| **HTML** | *kya hai* — dhaancha | board ke khaali panels 🦴 |
| **CSS** | *kaisa dikhta hai* — rang, jagah | panels ka paint 🎨 |
| **JS** | *kya karta hai* — harkat | score badalne wala operator 💪 |

React, Vite, Tailwind — yeh sab in 3 ke **upar** ki sahuliyat hai. Browser tak
pahunchte-pahunchte sab kuch wapas isi HTML/CSS/JS mein badal jaata hai (kaise —
chapter 8 mein).

> **yaad rakh:** HTML = dhaancha, CSS = look, JS = harkat — browser bas yahi 3
> samajhta hai, baaki sab tools inhi mein convert hote hai.

## 2. React ka ek hi bada idea

**Problem (plain JS mein):** screen update karna matlab haath se elements dhoondh ke
badalna — *"woh number dhoondo, purana mitao, naya likho"*. Score 50 jagah dikhta hai?
50 jagah haath se. Ek bhool gaye? Bug.

**React ka vaada:** tu screen ko haath se **kabhi mat chhoo**. Tu bas **data** badal —
screen React khud badal dega.

```
tu:    score = 101 likh de (register mein)
React: "score badla? jitne panels pe score dikhta
        hai, sab main repaint kar deta hoon" 🔄
```

Teen naam ratta nahi, logic se yaad kar:
- **state** = component ka register (yaaddasht). Badla → screen badli.
- **re-render** = React ka repaint.
- **component** = screen ka LEGO block — ek function jo batata hai "mujhe aisa dikhna hai":

```jsx
function StatTile({ label, value }) {     // component = function
  return <div>{label}: {value}</div>      // "mujhe aisa dikhna hai"
}
```

- JS ke andar yeh HTML-jaisa syntax = **JSX** (build pe asli JS ban jaata hai)
- `{value}` = "yahan JS value chipkao"
- `{ label, value }` = **props** — parent se aaye arguments, function parameters jaise

> **yaad rakh:** React = "data badlo, screen khud badlegi" — register ko state,
> repaint ko re-render, LEGO tukdon ko components bolte hai.

## 3. Scaffold — npm, Vite, Tailwind

Project ki neev 4 files pe khadi hai:

**`package.json` — ration card.** Naam + kaunse ready-made packages chahiye:
```json
"dependencies":    { "react": "...", "react-dom": "..." },
"devDependencies": { "vite": "...", "tailwindcss": "..." }
```
`npm install` yeh list padh ke sab `node_modules/` mein utaar deta hai
(npm = JS duniya ka app store).

**`vite.config.js` — builder + dev server.** Vite ke do kaam: dev mein
turant-refresh server, aur build pe JSX/Tailwind → plain JS/CSS. Plus ek
zaroori line — **proxy**:
```js
'/api': { target: 'http://localhost:5001', ... }
// FE ki '/api/...' request chupchap backend ko forward
```

**`src/index.css` — Tailwind + design tokens.** Tailwind ka funda: CSS alag
file mein nahi, chhote ready-made class-naam seedha element pe — `bg-surface`,
`text-xs`, `rounded-md`. Apne colors humne register kiye:
```css
@theme {
  --color-surface: #1a1a19;    /* isse bg-surface class ban gayi */
  --color-series-1: #3987e5;
}
```

**`index.html` — ek khaali stage.** Poori app ka EK page (isliye "Single Page App"):
```html
<div id="root"></div>                                <!-- khaali stage -->
<script type="module" src="/src/main.jsx"></script>  <!-- React ki entry -->
```

> **yaad rakh:** package.json = ration card, npm = app store, Vite = builder +
> /api proxy, Tailwind = HTML pe hi chhoti CSS classes, index.html = khaali stage.

## 4. Entry chain — switch se bulb tak

Page khulte hi dominoes girte hai:

```
index.html ──▶ main.jsx ──▶ App.jsx ──▶ LiveView / SearchView
 (stage)     (App ugao)   (tabs+state)      (assembly)
```

**`src/main.jsx`** — pehla domino:
```jsx
createRoot(document.getElementById('root')).render(<App />)
// "root wale khaali div mein App component ugao"
```

**`src/App.jsx`** — sabse bada block:
```jsx
const [tab, setTab] = useState('Live')   // register: kaunsa tab khula
const stream = useLogStream()            // live-logs engine (agla chapter)
...
{tab === 'Live' ? <LiveView stream={stream} /> : <SearchView />}
// tab badla -> React doosra view paint karta hai — page reload NAHI hota
```

`useState('Live')` hi woh register hai: `tab` = abhi ki value, `setTab` = badalne ka
button. `setTab('Search')` bola → React ne repaint kiya → Search dikh gaya.
Tab-switching ka poora logic: bas itna.

> **yaad rakh:** main.jsx stage pe App ugata hai; App ka useState register tab
> yaad rakhta hai — register badla, screen badli.

## 5. useLogStream — dashboard ka dil

**`src/hooks/useLogStream.js`** — sabse important file. "Hook" = React ka reusable
logic ka packet (naam `use...` se shuru). Pehle 3 tools ki parchi:

| Tool | Kaam | Kab use |
|---|---|---|
| `useState` | register — badlo toh repaint | jo screen pe dikhta hai |
| `useEffect` | "paida hote hi yeh karo, marte waqt yeh" | connection kholna/band |
| `useRef` | **chupki jeb** — repaint NAHI karati | andar ke flags |

Ab core (ghata ke, comments lecture ke hai):
```jsx
const connect = useCallback(() => {
  const ws = new WebSocket(`ws://${window.location.host}/api/ws`)
  // browser ki built-in phone line — backend se 24x7 judi
  ws.onmessage = (e) => {                      // har naya log:
    const entry = { id: idRef.current++, ...JSON.parse(e.data) }
    setLogs((prev) => [...prev, entry].slice(-BUFFER_CAP))
    // register mein jodo (max 500) -> React feed repaint
  }
}, [])

useEffect(() => {
  connect()                                    // paida hote hi connect
  return () => wsRef.current?.close()          // marte waqt line kaato
}, [connect])

const pause = () => {
  wsRef.current?.send('pause')   // server ko chitthi: "Kafka padhna band karo"
  setStatus('paused')
}
```

Core loop dekh kitna chhota hai: **message aaya → state mein joda → React ne
repaint kiya.** Na manual DOM, na "row banao, list mein ghusao" — chapter 2 ka
vaada nibh gaya. `slice(-500)` isliye taaki lakhon rows se browser na phate.

> **yaad rakh:** useLogStream = WS kholo (useEffect) → har message state mein
> (useState) → feed khud repaint; andar ke flags useRef ki chupki jeb mein.

## 6. Components — LEGO blocks

Har block ek file, har ek ka pattern same: **props andar → JSX bahar.**

- **`StatTile.jsx`** — number card: `<StatTile label="Logs / min" value={42} />`
  — ek block, chaar jagah alag data.
- **`SourceBadge.jsx`** — service ka rangin chip. Rang `lib/logs.js` ki
  `sourceColor()` se — har naye source ko **fixed order** mein agla color, taaki
  `billing-service` hamesha wahi rang rahe.
- **`LogRow.jsx`** — feed ki ek line: time + chip + message; ERROR/WARN text
  dikha toh rang de deta hai (`detectLevel()`).
- **`LogFeed.jsx`** — scrollable dabba, 2 chalakiyon ke saath: live mein
  **bottom pe chipka rehta hai** (user upar scroll kare toh chipakna band), aur
  search mein **end se 200px pehle agla page mangwa leta hai** (infinite scroll).
- **`SourcePicker.jsx`**, **`Button.jsx`**, **`TimeRangePicker.jsx`** — same
  pattern, naya kuch nahi.

> **yaad rakh:** component = function: props (data) andar → JSX (shakal) bahar —
> ek baar pattern dikha, har file same kahani.

## 7. Views + API — assembly line

**`views/LiveView.jsx`** = Live tab ki assembly: StatTiles + SourcePicker +
Pause/Clear + LogFeed — sabko `stream` (App se aaya prop) baant deta hai.

**`views/SearchView.jsx`** = Search tab: dates chuno → **`api.js`** se poochho:
```jsx
// src/api.js — backend ka EK darwaza
const res = await fetch('/api/search', {
  method: 'POST',
  body: JSON.stringify({ from, to, after, sources }),
})
```
- `fetch` = browser ka built-in "request bhejo"
- `await` = "jawab tak yahin ruk" (browser jam nahi hota)
- jawab aaya → `setResults(...)` → React ne paint kiya. Wahi pattern, phir se.

> **yaad rakh:** views = blocks ki assembly; api.js = fetch ka ek darwaza —
> poochho, state mein rakho, React dikhaye.

## 8. Build & serving — JSX se browser tak

Browser JSX/Tailwind samajhta nahi (chapter 1!). Ship se pehle **anuvaad**:

```
npm run build (Vite)
  JSX ─────▶ plain JS   (dist/assets/index-XXXX.js)
  Tailwind ▶ plain CSS  (dist/assets/index-XXXX.css)
```

Phir **`Dockerfile`** ka 2-stage khel:
```dockerfile
FROM node:24-alpine AS build     # stage 1: FACTORY — install + build
RUN npm run build
FROM nginx:alpine                # stage 2: DUKAAN — sirf tayyar maal
COPY --from=build /app/dist /usr/share/nginx/html
```
Factory final image mein nahi jaati — container mein sirf **nginx + static
files**. Nginx (`nginx.conf`) do kaam karta hai: files serve + `/api/*` backend
ko forward (aur `/api/ws` pe WebSocket upgrade).

> **yaad rakh:** build = anuvaad → dist/ → nginx serve + proxy → docker.

## 9. Bell bajne se pehle — 30 second revision

- Browser = **HTML + CSS + JS**, bas.
- React ka ek idea: **data (state) badlo, screen khud badlegi**.
- Scaffold: **package.json** (ration card), **Vite** (builder + proxy),
  **Tailwind** (classes wali CSS), **index.html** (khaali stage).
- Entry: **main.jsx → App → views**, tab ek `useState` register hai.
- **useLogStream** = WS + state + effect — dashboard ka dil.
- Components = **props andar, JSX bahar** — sab same pattern.
- Views + **api.js** = assembly + fetch → setState → paint.
- Build: **Vite anuvaad → dist → nginx → docker**.
- Mnemonic: **"Data badlo, screen badlegi"** — poora React ek line mein.

## 10. Self-quiz (answers neeche ulte likhe hai)

1. `setLogs(...)` call karne ke baad feed pe nayi row kaise aati hai — humne
   DOM mein row kahan ghusayi?
2. `useRef` aur `useState` mein kya farak hai — pause ka andar wala flag
   `useRef` mein kyun hai?
3. Browser ko `/api/search` request bheji — woh backend (port 5001) tak
   kaise pahunchti hai dev mein? Aur production (docker) mein?
4. `npm run build` ke baad `dist/` mein JSX kyun nahi milta?

<details><summary>Answers</summary>

1. Kahin nahi ghusayi — state badli, React ne khud re-render karke row paint ki.
   Yahi React ka poora point hai.
2. `useState` badlo → repaint hota hai; `useRef` badlo → kuch repaint nahi.
   Pause ka flag sirf logic ke liye hai, screen us value ko directly nahi
   dikhati — isliye chupki jeb (`useRef`) kaafi hai.
3. Dev mein Vite ka proxy (`vite.config.js`) forward karta hai; production mein
   nginx (`nginx.conf`) — dono mein FE code same rehta hai, isi liye `/api`
   relative path use kiya.
4. Vite ne build pe saara JSX plain JS mein anuvaad kar diya — browser ko
   sirf HTML/CSS/JS chahiye, JSX sirf developers ki sahuliyat hai.

</details>

---

*Watch-Log project ke liye — jab koi file confuse kare, chapter 2 ka mantra
yaad kar: data badlo, screen badlegi.* 🏏
