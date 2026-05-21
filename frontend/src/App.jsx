import { useState, useMemo } from 'react'

// ─────────────────────────────────────────────────────────────────────────────
// Утиліта: модульне піднесення до степеня через BigInt
// base^exp mod m  (метод швидкого піднесення до степеня)
// ─────────────────────────────────────────────────────────────────────────────
function modPow(base, exp, mod) {
  base = BigInt(base)
  exp  = BigInt(exp)
  mod  = BigInt(mod)
  if (mod === 1n) return 0n
  let result = 1n
  base = base % mod
  while (exp > 0n) {
    if (exp % 2n === 1n) result = (result * base) % mod
    exp  = exp / 2n
    base = (base * base) % mod
  }
  return result
}

// ─────────────────────────────────────────────────────────────────────────────
// Допоміжні компоненти
// ─────────────────────────────────────────────────────────────────────────────

function Label({ children }) {
  return (
    <span className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-1 block">
      {children}
    </span>
  )
}

function FormulaTag({ children }) {
  return (
    <code className="text-xs font-mono bg-slate-800 text-purple-300 px-2 py-0.5 rounded">
      {children}
    </code>
  )
}

function ValueBox({ value, color = 'slate', large = false }) {
  const colors = {
    slate:  'bg-slate-800 border-slate-700 text-slate-200',
    purple: 'bg-purple-900/30 border-purple-700/50 text-purple-200 glow-purple',
    blue:   'bg-blue-900/30 border-blue-700/50 text-blue-200 glow-blue',
    green:  'bg-green-900/30 border-green-700/50 text-green-200 glow-green',
    amber:  'bg-amber-900/30 border-amber-700/50 text-amber-200',
    red:    'bg-red-900/30 border-red-700/50 text-red-200 shadow-[0_0_15px_rgba(239,68,68,0.2)]',
  }
  return (
    <div className={`border rounded-lg px-3 py-2 font-mono break-all ${large ? 'text-xl font-bold' : 'text-sm'} ${colors[color] || colors.slate}`}>
      {value !== null && value !== undefined && value !== ''
        ? String(value)
        : <span className="text-slate-600 italic">—</span>}
    </div>
  )
}

function NumberInput({ label, value, onChange, min = 1, formula }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <Label>{label}</Label>
        {formula && <FormulaTag>{formula}</FormulaTag>}
      </div>
      <input
        type="number"
        min={min}
        value={value}
        onChange={e => onChange(e.target.value)}
        className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2
                   text-slate-100 font-mono text-sm
                   focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/50
                   transition-colors"
      />
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Панель учасника (Аліса або Боб)
// ─────────────────────────────────────────────────────────────────────────────
function ParticipantPanel({ name, color, secret, onSecretChange, publicKey, sharedSecret, P, G, isAttackMode }) {
  const isAlice = name === 'Аліса'
  const icon    = isAlice ? '👩' : '👨'
  const myKeyName = isAlice ? 'A' : 'B'
  const receivedKeyName = isAttackMode ? 'E' : (isAlice ? 'B' : 'A')

  const accent = color === 'purple'
    ? { title: 'text-purple-300', border: 'border-purple-800/60', bg: 'bg-purple-900/10',
        badge: 'bg-purple-900/50 text-purple-300 border border-purple-700/50' }
    : { title: 'text-blue-300',   border: 'border-blue-800/60',   bg: 'bg-blue-900/10',
        badge: 'bg-blue-900/50 text-blue-300 border border-blue-700/50' }

  return (
    <div className={`rounded-2xl border ${accent.border} ${accent.bg} p-5 flex flex-col gap-4 backdrop-blur-sm relative overflow-hidden`}>
      {isAttackMode && (
         <div className="absolute top-0 left-0 w-full h-1 bg-red-500/30"></div>
      )}
      {/* Заголовок */}
      <div className="flex items-center gap-2">
        <span className="text-2xl">{icon}</span>
        <h2 className={`text-lg font-bold ${accent.title}`}>{name}</h2>
        <span className={`ml-auto text-xs px-2 py-0.5 rounded-full font-mono ${accent.badge}`}>учасник</span>
      </div>

      {/* Секретний ключ */}
      <div className="rounded-xl border border-red-900/40 bg-red-950/20 p-3 space-y-2 relative z-10">
        <div className="flex items-center gap-1.5 mb-1">
          <span className="text-sm">🔒</span>
          <span className="text-xs font-semibold text-red-400 uppercase tracking-wider">
            Секретний ключ — не передається
          </span>
        </div>
        <NumberInput
          label={isAlice ? 'Секрет a (тільки Аліса знає)' : 'Секрет b (тільки Боб знає)'}
          value={secret}
          onChange={onSecretChange}
          formula={isAlice ? 'a' : 'b'}
        />
      </div>

      {/* Відкритий ключ */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <Label>Відкритий ключ {myKeyName}</Label>
          <FormulaTag>{myKeyName} = G^{isAlice ? 'a' : 'b'} mod P</FormulaTag>
        </div>
        <ValueBox value={publicKey} color={color} large />
        <p className="text-xs text-slate-600">= {G}^{secret} mod {P}</p>
      </div>

      {/* Спільний секрет (обчислений цим учасником) */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <Label>Обчислений спільний секрет S</Label>
          <FormulaTag>S = {receivedKeyName}^{isAlice ? 'a' : 'b'} mod P</FormulaTag>
        </div>
        <ValueBox value={sharedSecret} color={isAttackMode ? 'red' : 'green'} large />
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Панель «Публічний канал» / «Єва»
// ─────────────────────────────────────────────────────────────────────────────
function ChannelPanel({ isAttackMode, P, G, A, B, E, eSecret, setESecret }) {
  if (!isAttackMode) {
    return (
      <div className="rounded-2xl border border-amber-800/40 bg-amber-900/5 p-5 flex flex-col gap-4 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <span className="text-2xl">📡</span>
          <h2 className="text-lg font-bold text-amber-300">Публічний канал</h2>
          <span className="ml-auto text-xs px-2 py-0.5 rounded-full font-mono bg-amber-900/50 text-amber-300 border border-amber-700/50">
            видимий усім
          </span>
        </div>

        <p className="text-xs text-slate-500 leading-relaxed">
          Це все, що бачить зловмисник у мережі. Секретні ключі{' '}
          <span className="text-red-400 font-mono">a</span> та{' '}
          <span className="text-red-400 font-mono">b</span> тут{' '}
          <strong className="text-red-400">відсутні</strong>.
        </p>

        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label>Публічні параметри</Label>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <span className="text-xs text-slate-500 font-mono mb-1 block">P (просте)</span>
                <ValueBox value={P} color="amber" />
              </div>
              <div>
                <span className="text-xs text-slate-500 font-mono mb-1 block">G (генератор)</span>
                <ValueBox value={G} color="amber" />
              </div>
            </div>
          </div>

          <div className="border-t border-slate-800 pt-3 space-y-2">
            <Label>Відкриті ключі (перехоплені)</Label>
            <div>
              <span className="text-xs text-purple-400 font-mono mb-1 block">A — ключ Аліси</span>
              <ValueBox value={A} color="purple" />
            </div>
            <div>
              <span className="text-xs text-blue-400 font-mono mb-1 block">B — ключ Боба</span>
              <ValueBox value={B} color="blue" />
            </div>
          </div>

          <div className="rounded-lg bg-slate-900 border border-slate-800 p-3 text-xs text-slate-500 leading-relaxed">
            <span className="text-amber-400 font-semibold">⚠️ Задача зловмисника:</span> знаючи G, P, A та B — відновити{' '}
            <code className="text-red-400">a</code> або <code className="text-red-400">b</code>.{' '}
            Це задача дискретного логарифму —{' '}
            <strong className="text-slate-400">обчислювально нездійсненна</strong> для великих чисел.
          </div>
        </div>
      </div>
    )
  }

  // Режим Атаки
  return (
    <div className="rounded-2xl border border-red-800/60 bg-red-900/10 p-5 flex flex-col gap-4 backdrop-blur-sm shadow-[0_0_20px_rgba(239,68,68,0.1)]">
      <div className="flex items-center gap-2">
        <span className="text-2xl">🦹</span>
        <h2 className="text-lg font-bold text-red-400">Єва (Перехоплювач)</h2>
        <span className="ml-auto text-xs px-2 py-0.5 rounded-full font-mono bg-red-900/50 text-red-300 border border-red-700/50 animate-pulse">
          MitM Атака
        </span>
      </div>

      <p className="text-xs text-slate-400 leading-relaxed">
        Єва перехоплює трафік. Вона підміняє справжні ключі <code className="text-purple-300">A</code> та <code className="text-blue-300">B</code> на свій власний ключ <code className="text-red-400">E</code>.
      </p>

      {/* Секретний ключ Єви */}
      <div className="rounded-xl border border-red-800/50 bg-red-950/40 p-3 space-y-2">
         <NumberInput label="Секрет e (тільки Єва знає)" value={eSecret} onChange={setESecret} formula="e" />
         <div className="pt-2">
            <div className="flex items-center justify-between mb-1">
              <Label>Відкритий ключ Єви E</Label>
              <FormulaTag>E = Gᵉ mod P</FormulaTag>
            </div>
            <ValueBox value={E} color="red" large />
         </div>
      </div>

      <div className="space-y-3 border-t border-red-900/50 pt-3">
         <Label>Перехоплення та підміна</Label>
         <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-slate-900 border border-slate-800 rounded p-2 text-center">
               <span className="text-slate-400 block mb-1">Від Аліси отримано:</span>
               <span className="text-purple-400 font-mono font-bold text-lg">{A || '—'}</span>
               <div className="mt-2 text-slate-400">Відправляє Бобу: <br/><span className="text-red-400 font-mono font-bold">E ({E || '—'})</span></div>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded p-2 text-center">
               <span className="text-slate-400 block mb-1">Від Боба отримано:</span>
               <span className="text-blue-400 font-mono font-bold text-lg">{B || '—'}</span>
               <div className="mt-2 text-slate-400">Відправляє Алісі: <br/><span className="text-red-400 font-mono font-bold">E ({E || '—'})</span></div>
            </div>
         </div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Головний компонент App
// ─────────────────────────────────────────────────────────────────────────────
export default function App() {
  const [isAttackMode, setIsAttackMode] = useState(false)

  const [P, setP] = useState('23')
  const [G, setG] = useState('5')
  const [a, setA] = useState('6')
  const [b, setB] = useState('15')
  const [e, setE] = useState('5') // Секрет Єви

  const computed = useMemo(() => {
    try {
      const pn = BigInt(P || 0)
      const gn = BigInt(G || 0)
      const an = BigInt(a || 0)
      const bn = BigInt(b || 0)
      const en = BigInt(e || 0)

      if (pn < 2n || gn < 2n || an < 1n || bn < 1n || (isAttackMode && en < 1n)) return null

      const A = modPow(gn, an, pn)
      const B = modPow(gn, bn, pn)
      const E = modPow(gn, en, pn)

      if (isAttackMode) {
        const Sa = modPow(E, an, pn) // Аліса думає, що отримала ключ Боба
        const Sb = modPow(E, bn, pn) // Боб думає, що отримав ключ Аліси
        const SEa = modPow(A, en, pn) // Єва обчислює секрет з Алісою
        const SEb = modPow(B, en, pn) // Єва обчислює секрет з Бобом
        return { A: String(A), B: String(B), E: String(E), Sa: String(Sa), Sb: String(Sb), SEa: String(SEa), SEb: String(SEb), match: false }
      } else {
        const Sa = modPow(B, an, pn)
        const Sb = modPow(A, bn, pn)
        return { A: String(A), B: String(B), Sa: String(Sa), Sb: String(Sb), match: Sa === Sb }
      }
    } catch {
      return null
    }
  }, [P, G, a, b, e, isAttackMode])

  const keysMatch = !isAttackMode && computed?.match === true

  return (
    <div className="min-h-screen bg-[#080b14] text-slate-200 py-8 px-4">
      {/* Шапка */}
      <header className="max-w-6xl mx-auto mb-6 text-center">
        <div className="inline-flex items-center gap-2 text-xs font-mono text-slate-600 mb-3
                        bg-slate-900 border border-slate-800 px-3 py-1 rounded-full">
          <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse inline-block"></span>
          Курсова робота · Криптографічні системи та протоколи
        </div>
        <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-purple-400 via-blue-400 to-cyan-400
                       bg-clip-text text-transparent mb-2">
          Протокол обміну ключами Діффі–Хеллмана
        </h1>
        <p className="text-slate-500 text-sm max-w-xl mx-auto">
          Інтерактивний симулятор. Змінюйте параметри та спостерігайте як два учасники
          отримують спільний секрет, не передаючи його через канал.
        </p>
      </header>

      {/* Перемикач режимів */}
      <div className="flex justify-center mb-8">
        <div className="bg-slate-900 border border-slate-800 p-1 rounded-xl flex gap-1 shadow-lg">
          <button
            onClick={() => setIsAttackMode(false)}
            className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-all ${
              !isAttackMode ? 'bg-slate-700 text-white shadow-md' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            🛡️ Нормальний режим
          </button>
          <button
            onClick={() => setIsAttackMode(true)}
            className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-all ${
              isAttackMode ? 'bg-red-900/80 text-red-100 shadow-md border border-red-700/50' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            🦹 Режим атаки (MitM)
          </button>
        </div>
      </div>

      {/* Публічні параметри */}
      <div className="max-w-6xl mx-auto mb-6">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 backdrop-blur-sm">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-xl">⚙️</span>
            <h2 className="font-bold text-slate-300">Спільні публічні параметри</h2>
            <span className="text-xs text-slate-600 font-mono ml-2">— відомі всім</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-md">
            <NumberInput label="P — просте число (модуль)" value={P} onChange={setP} min={2} formula="P prime" />
            <NumberInput label="G — генератор (основа)"    value={G} onChange={setG} min={2} formula="G generator" />
          </div>
        </div>
      </div>

      {/* Три колонки */}
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <ParticipantPanel
          name="Аліса" color="purple"
          secret={a} onSecretChange={setA}
          publicKey={computed?.A} sharedSecret={computed?.Sa}
          P={P} G={G} isAttackMode={isAttackMode}
        />
        <ChannelPanel 
          isAttackMode={isAttackMode}
          P={P} G={G} A={computed?.A} B={computed?.B} E={computed?.E}
          eSecret={e} setESecret={setE}
        />
        <ParticipantPanel
          name="Боб" color="blue"
          secret={b} onSecretChange={setB}
          publicKey={computed?.B} sharedSecret={computed?.Sb}
          P={P} G={G} isAttackMode={isAttackMode}
        />
      </div>

      {/* Блок спільного секрету */}
      <div className="max-w-6xl mx-auto">
        <div className={`rounded-2xl border p-6 transition-all duration-500 backdrop-blur-sm
          ${isAttackMode 
            ? 'border-red-700/60 bg-red-950/20 shadow-[0_0_20px_rgba(239,68,68,0.1)]' 
            : keysMatch ? 'border-green-700/60 bg-green-900/10 shadow-[0_0_20px_rgba(34,197,94,0.15)]' : 'border-slate-800 bg-slate-900/40'}`}>

          <div className="flex items-center gap-3 mb-4">
            <span className="text-2xl">{isAttackMode ? '⚠️' : keysMatch ? '🔑' : '⏳'}</span>
            <h2 className="text-xl font-bold text-slate-200">
               {isAttackMode ? 'Спільні секретні ключі (Скомпрометовано!)' : 'Спільний секретний ключ'}
            </h2>
            {!isAttackMode && keysMatch && (
              <span className="ml-auto text-xs font-mono px-3 py-1 rounded-full
                               bg-green-900/50 text-green-300 border border-green-700/50 animate-pulse">
                ✓ Ключі збіглися!
              </span>
            )}
            {isAttackMode && computed && (
              <span className="ml-auto text-xs font-mono px-3 py-1 rounded-full
                               bg-red-900/50 text-red-300 border border-red-700/50 animate-pulse">
                Трафік розшифровується
              </span>
            )}
          </div>

          {computed ? (
            isAttackMode ? (
              // Attack Mode Results
              <div className="space-y-4">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Alice-Eve link */}
                    <div className="bg-slate-900/50 border border-slate-700 rounded-xl p-4">
                       <h3 className="text-purple-300 text-sm font-bold mb-3 flex items-center justify-between">
                          Зв'язок: Аліса ↔ Єва
                       </h3>
                       <div className="grid grid-cols-2 gap-2 mb-2">
                          <div>
                             <Label>Аліса обчислює S</Label>
                             <ValueBox value={computed.Sa} color="purple" />
                          </div>
                          <div>
                             <Label>Єва обчислює S з Алісою</Label>
                             <ValueBox value={computed.SEa} color="red" />
                          </div>
                       </div>
                       <FormulaTag>S = Eᵃ mod P = Aᵉ mod P</FormulaTag>
                    </div>

                    {/* Bob-Eve link */}
                    <div className="bg-slate-900/50 border border-slate-700 rounded-xl p-4">
                       <h3 className="text-blue-300 text-sm font-bold mb-3 flex items-center justify-between">
                          Зв'язок: Боб ↔ Єва
                       </h3>
                       <div className="grid grid-cols-2 gap-2 mb-2">
                          <div>
                             <Label>Боб обчислює S</Label>
                             <ValueBox value={computed.Sb} color="blue" />
                          </div>
                          <div>
                             <Label>Єва обчислює S з Бобом</Label>
                             <ValueBox value={computed.SEb} color="red" />
                          </div>
                       </div>
                       <FormulaTag>S = Eᵇ mod P = Bᵉ mod P</FormulaTag>
                    </div>
                 </div>

                 <div className="rounded-xl bg-red-950/60 border border-red-800/60 p-4 text-sm text-red-200">
                   <strong>🚨 Увага!</strong> Аліса і Боб думають, що спілкуються один з одним, використовуючи безпечні ключі. 
                   Але насправді утворилося <strong>два різні канали</strong>. Єва може розшифровувати повідомлення від Аліси (використовуючи ключ {computed.Sa}), 
                   читати їх, можливо змінювати, і пересилати Бобу (зашифрувавши ключем {computed.Sb}).
                 </div>
              </div>
            ) : (
              // Normal Mode Results
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                  <div>
                    <Label>Аліса обчислює: S = B^a mod P</Label>
                    <ValueBox value={computed.Sa} color={keysMatch ? 'green' : 'slate'} large />
                  </div>
                  <div>
                    <Label>Боб обчислює: S = A^b mod P</Label>
                    <ValueBox value={computed.Sb} color={keysMatch ? 'green' : 'slate'} large />
                  </div>
                </div>
                {keysMatch ? (
                  <div className="rounded-xl bg-green-950/40 border border-green-800/50 p-4 text-sm text-green-300">
                    <strong>🎉 Обмін ключами успішний!</strong> Аліса і Боб отримали однаковий
                    спільний секрет <code className="font-mono text-green-200 text-base font-bold">S = {computed.Sa}</code>,
                    не передаючи секретних ключів через канал зв'язку.
                  </div>
                ) : (
                  <div className="rounded-xl bg-slate-900 border border-slate-800 p-4 text-sm text-slate-500">
                    Перевірте правильність параметрів (P ≥ 2, G ≥ 2, a ≥ 1, b ≥ 1).
                  </div>
                )}
              </>
            )
          ) : (
            <div className="text-slate-600 text-sm">
              Введіть коректні значення параметрів
            </div>
          )}
        </div>
      </div>

      {/* Кроки протоколу */}
      <div className="max-w-6xl mx-auto mt-6">
        <div className={`rounded-2xl border ${isAttackMode ? 'border-red-900/50 bg-red-950/10' : 'border-slate-800 bg-slate-900/40'} p-5`}>
          <h3 className={`text-sm font-bold uppercase tracking-wider mb-4 ${isAttackMode ? 'text-red-400' : 'text-slate-400'}`}>
            {isAttackMode ? '📖 Кроки протоколу (при атаці MitM)' : '📖 Кроки протоколу (Нормальний режим)'}
          </h3>
          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs text-slate-500">
            {isAttackMode ? [
              { n: 1, text: 'Узгоджують публічні параметри P та G' },
              { n: 2, text: 'Аліса обчислює A. Боб обчислює B. Єва обчислює свій ключ E.' },
              { n: 3, text: 'Єва перехоплює A та B, а учасникам відправляє свій E.' },
              { n: 4, text: 'Аліса та Боб обчислюють спільні секрети з Євою (думаючи, що один з одним).' },
              { n: 5, text: 'Єва обчислює обидва секрети та може розшифровувати весь трафік.' },
            ].map(({ n, text }) => (
              <li key={n} className="flex gap-2 items-start text-red-200/70">
                <span className="text-xs w-5 h-5 rounded-full bg-red-900/50 border border-red-800
                                 flex items-center justify-center shrink-0 text-red-300 font-mono">
                  {n}
                </span>
                <span>{text}</span>
              </li>
            )) : [
              { n: 1, text: 'Узгоджують публічні параметри P та G' },
              { n: 2, text: 'Аліса обирає секрет a, обчислює A = Gᵃ mod P' },
              { n: 3, text: 'Боб обирає секрет b, обчислює B = Gᵇ mod P' },
              { n: 4, text: 'Обмінюються A та B через публічний канал' },
              { n: 5, text: 'Кожен обчислює S: Аліса → Bᵃ mod P, Боб → Aᵇ mod P' },
            ].map(({ n, text }) => (
              <li key={n} className="flex gap-2 items-start">
                <span className="text-xs w-5 h-5 rounded-full bg-slate-800 border border-slate-700
                                 flex items-center justify-center shrink-0 text-slate-400 font-mono">
                  {n}
                </span>
                <span>{text}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <footer className="text-center text-xs text-slate-700 mt-8 font-mono pb-8">
        Діффі–Хеллман · W. Diffie &amp; M. Hellman · 1976
      </footer>
    </div>
  )
}
