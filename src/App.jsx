import React, { useState, useMemo, useRef, useEffect } from "react"

const PARTY_DATA = {
  DMK: {
    name: "Dravida Munnetra Kazhagam",
    abbrev: "DMK",
    symbol: "Rising Sun",
    symbolImage:
      'data:image/svg+xml;utf8,' +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="96" viewBox="0 0 160 96"><rect width="160" height="96" rx="8" fill="#fff"/><g transform="translate(80,48)"><path d="M-40,12 C-20,-6 20,-6 40,12" stroke="#FF3B30" stroke-width="6" fill="none" stroke-linecap="round"/></g></svg>'
      ),
    proposedCM: "M. K. Stalin",
    slogans: ["seedhi maathiri olunga", "people first"]
  },
  AIADMK: {
    name: "All India Anna Dravida Munnetra Kazhagam",
    abbrev: "AIADMK",
    symbol: "Two Leaves",
    symbolImage:
      'data:image/svg+xml;utf8,' +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="96" viewBox="0 0 160 96"><rect width="160" height="96" rx="8" fill="#fff"/><g transform="translate(40,24) scale(1.6)"><path d="M10 10 C14 2 22 0 28 6 L34 12" stroke="#047857" stroke-width="3" fill="#10B981" stroke-linecap="round"/></g></svg>'
      ),
    proposedCM: "Edappadi K. Palaniswami",
    slogans: ["amma pathai", "service to people"]
  },
  BJP: {
    name: "Bharatiya Janata Party",
    abbrev: "BJP",
    symbol: "Lotus",
    symbolImage:
      'data:image/svg+xml;utf8,' +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="96" viewBox="0 0 160 96"><rect width="160" height="96" rx="8" fill="#fff"/><g transform="translate(80,48)"><path d="M0,-28 C12,-18 28,-12 36,0 C28,8 12,18 0,28 C-12,18 -28,8 -36,0 C-28,-12 -12,-18 0,-28" fill="#FFB300" stroke="#E65100" stroke-width="1.5"/></g></svg>'
      ),
    proposedCM: "K. Annamalai",
    slogans: ["sab ka saath sab ka vikas"]
  },
  INC: {
    name: "Indian National Congress",
    abbrev: "INC",
    symbol: "Hand",
    symbolImage:
      'data:image/svg+xml;utf8,' +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="96" viewBox="0 0 160 96"><rect width="160" height="96" rx="8" fill="#fff"/><g transform="translate(60,24) scale(1.6)"><path d="M10 10 C14 2 22 0 28 6 L34 12" fill="#E91E63" stroke="#880E4F" stroke-width="1.5"/></g></svg>'
      ),
    proposedCM: "Alliance Based",
    slogans: ["nyay"]
  },
  PMK: {
    name: "Pattali Makkal Katchi",
    abbrev: "PMK",
    symbol: "Mango",
    proposedCM: "Dr. Anbumani Ramadoss",
    slogans: ["social justice"]
  },
  DMDK: {
    name: "Desiya Murpokku Dravida Kazhagam",
    abbrev: "DMDK",
    symbol: "Drum",
    proposedCM: "Vijayakanth",
    slogans: ["captain for change"]
  },
  MDMK: {
    name: "Marumalarchi Dravida Munnetra Kazhagam",
    abbrev: "MDMK",
    symbol: "Top",
    proposedCM: "Vaiko",
    slogans: ["protect tamil rights"]
  },
  VCK: {
    name: "Viduthalai Chiruthaigal Katchi",
    abbrev: "VCK",
    symbol: "Alliance Symbol",
    proposedCM: "Thol. Thirumavalavan",
    slogans: ["social equality"]
  },
  NTK: {
    name: "Naam Tamilar Katchi",
    abbrev: "NTK",
    symbol: "Farmer with Sugarcane",
    proposedCM: "Seeman",
    slogans: ["naam tamilar"]
  },
  MNM: {
    name: "Makkal Needhi Maiam",
    abbrev: "MNM",
    symbol: "Torch",
    proposedCM: "Kamal Haasan",
    slogans: ["fight corruption"]
  },
  AMMK: {
    name: "Amma Makkal Munnetra Kazhagam",
    abbrev: "AMMK",
    symbol: "Pressure Cooker",
    proposedCM: "T. T. V. Dhinakaran",
    slogans: ["amma pathai"]
  },
  TVK: {
    name: "Tamilaga Vettri Kazhagam",
    abbrev: "TVK",
    symbol: "Whistle",
    symbolImage:
      'data:image/svg+xml;utf8,' +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="96" viewBox="0 0 160 96"><rect width="160" height="96" rx="8" fill="#fff"/><g transform="translate(80,48)"><rect x="-18" y="-8" width="36" height="16" rx="4" fill="#90CAF9"/><circle cx="20" cy="0" r="6" fill="#1976D2"/></g></svg>'
      ),
    proposedCM: "Vijay",
    slogans: ["youth leadership"]
  }
}

function normalize(text) {
  return (text || "").toLowerCase().trim()
}

export default function App() {
  const [input, setInput] = useState("")
  const [result, setResult] = useState(null)
  const [autoSpeak, setAutoSpeak] = useState(true)
  const [listening, setListening] = useState(false)
  const recognitionRef = useRef(null)

  const allKeywords = useMemo(() => {
    const names = Object.values(PARTY_DATA).map((p) => p.name)
    const abbrev = Object.values(PARTY_DATA).map((p) => p.abbrev)
    const slogans = Object.values(PARTY_DATA).flatMap((p) => p.slogans || [])
    const symbols = Object.values(PARTY_DATA).map((p) => p.symbol)
    return [...names, ...abbrev, ...slogans, ...symbols]
  }, [])

  function analyze(text) {
    const normalized = normalize(text)
    if (!normalized) {
      setResult(null)
      return null
    }

    function detectIntent(n) {
      if (/proposed|proposed cm|proposed chief minister|who.*cm|who.*chief minister|chief minister|\bcm\b/.test(n)) return "ask_cm"
      if (/symbol|which party uses|which symbol|symbol of|uses the|who uses|who has|which.*symbol/.test(n)) return "ask_symbol"
      const allSlogans = Object.values(PARTY_DATA).flatMap((p) => p.slogans || [])
      for (const s of allSlogans) if (n.includes(s)) return "ask_slogan"
      for (const k in PARTY_DATA) {
        const p = PARTY_DATA[k]
        if (n.includes(p.name.toLowerCase()) || n.includes(p.abbrev.toLowerCase())) return "ask_party"
      }
      for (const k in PARTY_DATA) {
        if (n.includes(normalize(PARTY_DATA[k].symbol))) return "ask_symbol"
      }
      return "unknown"
    }

    const intent = detectIntent(normalized)
    let out = null

    if (intent === "ask_cm") {
      if (normalized.includes("tamil nadu") || normalized.includes("tn")) {
        const mapping = {}
        for (const k in PARTY_DATA) mapping[k] = PARTY_DATA[k].proposedCM || "N/A"
        out = { type: "proposedCM-list", mapping }
        setResult(out)
        return out
      }
      for (const k in PARTY_DATA) {
        const p = PARTY_DATA[k]
        if (normalized.includes(p.name.toLowerCase()) || normalized.includes(p.abbrev.toLowerCase()) || normalized.includes(normalize(p.symbol))) {
          out = { type: "proposedCM", party: p }
          setResult(out)
          return out
        }
      }
      const mapping = {}
      for (const k in PARTY_DATA) mapping[k] = PARTY_DATA[k].proposedCM || "N/A"
      out = { type: "proposedCM-list", mapping }
      setResult(out)
      return out
    }

    if (intent === "ask_symbol") {
      const partyQueryRx = /which party|which.*party|who uses|who has|party uses|which.*party/
      for (const k in PARTY_DATA) {
        const p = PARTY_DATA[k]
        if (normalized.includes(p.name.toLowerCase()) || normalized.includes(p.abbrev.toLowerCase())) {
          out = { type: "symbol", party: p }
          setResult(out)
          return out
        }
      }
      for (const k in PARTY_DATA) {
        const p = PARTY_DATA[k]
        if (normalized.includes(normalize(p.symbol))) {
          if (partyQueryRx.test(normalized)) out = { type: "symbol-party", party: p }
          else out = { type: "symbol", party: p }
          setResult(out)
          return out
        }
      }
      setResult({ type: "unknown" })
      return { type: "unknown" }
    }

    if (intent === "ask_slogan") {
      for (const key in PARTY_DATA) {
        for (const slogan of PARTY_DATA[key].slogans || []) {
          if (normalized.includes(slogan)) {
            out = { type: "slogan", party: PARTY_DATA[key], matched: slogan }
            setResult(out)
            return out
          }
        }
      }
    }

    if (intent === "ask_party") {
      for (const key in PARTY_DATA) {
        const p = PARTY_DATA[key]
        if (normalized.includes(p.name.toLowerCase()) || normalized.includes(p.abbrev.toLowerCase())) {
          out = { type: "party", party: p }
          setResult(out)
          return out
        }
      }
    }

    for (const key in PARTY_DATA) {
      for (const slogan of PARTY_DATA[key].slogans || []) {
        if (normalized.includes(slogan)) {
          out = { type: "slogan", party: PARTY_DATA[key], matched: slogan }
          break
        }
      }
      if (out) break
    }
    if (!out) {
      for (const key in PARTY_DATA) {
        if (normalized.includes(normalize(PARTY_DATA[key].symbol))) {
          out = { type: "symbol", party: PARTY_DATA[key] }
          break
        }
      }
    }
    if (!out) {
      for (const key in PARTY_DATA) {
        if (normalized.includes(PARTY_DATA[key].name.toLowerCase()) || normalized.includes(PARTY_DATA[key].abbrev.toLowerCase())) {
          out = { type: "party", party: PARTY_DATA[key] }
          break
        }
      }
    }
    if (!out) out = { type: "unknown" }
    setResult(out)
    return out
  }

  function speakText(text) {
    if (!text) return
    if (!window.speechSynthesis) return
    const u = new SpeechSynthesisUtterance(text)
    u.lang = "en-IN"
    window.speechSynthesis.cancel()
    window.speechSynthesis.speak(u)
    return u
  }

  function formatResultText(r) {
    if (!r) return ""
    if (r.type === "slogan") return `${r.party.name}`
    if (r.type === "symbol") return `${r.party.symbol}`
    if (r.type === "symbol-party") return `${r.party.name}`
    if (r.type === "proposedCM") return `${r.party.proposedCM}`
    if (r.type === "proposedCM-list") return Object.entries(r.mapping).map(([k, v]) => `${k}: ${v}`).join("; ")
    if (r.type === "party") return `${r.party.name}, abbreviation ${r.party.abbrev}. Symbol ${r.party.symbol}. Proposed CM ${r.party.proposedCM}.`
    return "No matching party, slogan, or symbol found."
  }

  function speakResult(res, onEnd) {
    const r = res || result
    const out = formatResultText(r)
    const u = speakText(out)
    if (u && typeof onEnd === "function") u.onend = onEnd
  }

  useEffect(() => {
    if (result && autoSpeak) {
      setTimeout(() => speakResult(result, () => {
        setInput("")
        setResult(null)
      }), 150)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result, autoSpeak])

  // image fetching/asset mapping removed — images disabled per user request

  function startListening() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) return alert("Speech recognition not supported.")
    const rec = new SpeechRecognition()
    rec.lang = "en-IN"
    rec.onresult = (e) => {
      const t = e.results[0][0].transcript
      setInput(t)
      analyze(t)
      setListening(false)
    }
    rec.onend = () => setListening(false)
    recognitionRef.current = rec
    rec.start()
    setListening(true)
  }

  function stopListening() {
    if (recognitionRef.current) recognitionRef.current.stop()
    setListening(false)
  }

  return (
    <div className="app">
      <div className="header">
        <div>
          <h2 className="title">Election Campaign Assistant (Tamil Nadu)</h2>
          <div className="subtitle">Ask about party symbol, proposed CM, slogan or party info.</div>
        </div>
        <div className="small">Voice: {window.speechSynthesis ? "available" : "unavailable"}</div>
      </div>

      <div className="controls">
        <input
          className="search-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && analyze(input)}
          placeholder="Ask: 'symbol of DMK' or 'proposed cm of BJP'"
        />
        <button
          className="btn primary"
          onClick={() => {
            const out = analyze(input)
            if (out && autoSpeak) setTimeout(() => speakResult(out), 150)
          }}
        >
          Ask
        </button>
        <button className="btn ghost" onClick={() => setAutoSpeak(!autoSpeak)} title="Auto speak">{autoSpeak ? "On" : "Off"}</button>
        <button className="btn secondary" onClick={() => (listening ? stopListening() : startListening())}>{listening ? "Stop" : "Speak"}</button>
        <button className="btn ghost" onClick={() => { setResult(null); setInput("") }}>Clear</button>
      </div>

      <div className="result-card">
        {result ? (
          <div className="result-grid">
            <div className="symbol-block">
              {result.party && (
                <>
                  <div className="symbol-text">{result.type === 'symbol' ? result.party.symbol : result.party.name}</div>
                    {/* Images removed — showing symbol text only */}
                </>
              )}
            </div>
            <div className="party-block">
              {result.type === 'slogan' && (
                <div><strong>Party:</strong> {result.party.name} ({result.party.abbrev})</div>
              )}
              {result.type === 'symbol-party' && (
                <>
                  <div><strong>Party:</strong> {result.party.name}</div>
                  <div className="small" style={{ marginTop: 6 }}>{result.party.symbol}</div>
                </>
              )}
              {result.type === 'proposedCM' && (
                <div><strong>Proposed CM:</strong> {result.party.proposedCM}</div>
              )}
              {result.type === 'proposedCM-list' && (
                <div>
                  {Object.entries(result.mapping).map(([k, v]) => (
                    <div key={k}><strong>{k}:</strong> {v}</div>
                  ))}
                </div>
              )}
              {result.type === 'party' && (
                <div>
                  <div><strong>Name:</strong> {result.party.name}</div>
                  <div><strong>Abbrev:</strong> {result.party.abbrev}</div>
                  <div><strong>Symbol:</strong> {result.party.symbol}</div>
                  <div><strong>Proposed CM:</strong> {result.party.proposedCM}</div>
                </div>
              )}
              {result.type === 'unknown' && (
                <div>No matching party, slogan, or symbol found.</div>
              )}

              <div className="spokentext" style={{ marginTop: 12 }}>
                <em>Spoken:</em>
                <div>{formatResultText(result)}</div>
              </div>
            </div>
          </div>
        ) : (
          <div className="small">No result yet — ask a question above.</div>
        )}
      </div>
    </div>
  )
}
