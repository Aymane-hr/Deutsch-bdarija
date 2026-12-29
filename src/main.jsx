import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { topics, lessons } from './data.js'
import './style.css'

const load = id => {
  try {
    const saved = localStorage.getItem('best' + id)
    if (saved === null) return null
    const score = Number(saved)
    return Number.isFinite(score) ? score : null
  } catch {
    return null
  }
}

const norm = value =>
  value
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/[.!?]/g, '')
    .trim()
    .replace(/\s+/g, ' ')

const De = ({ children }) => <bdi dir="auto">{children}</bdi>

function Quiz({ quiz, onDone, lessonHint }) {
  const [index, setIndex] = useState(0)
  const [value, setValue] = useState('')
  const [result, setResult] = useState(null)
  const [score, setScore] = useState(0)

  if (index === quiz.length) {
    return (
      <div className="card">
        <h3>النتيجة: {score} / {quiz.length}</h3>
        <button
          className="main"
          onClick={() => {
            setIndex(0)
            setScore(0)
          }}
        >
          عاود
        </button>
      </div>
    )
  }

  const question = quiz[index]

  const answer = answerValue => {
    if (result !== null || !answerValue.trim()) return

    const isCorrect = question.a.map(norm).includes(norm(answerValue))
    setValue(answerValue)
    setResult(isCorrect)
    if (isCorrect) setScore(score + 1)
  }

  const next = () => {
    if (index + 1 === quiz.length) onDone(score)
    setIndex(index + 1)
    setValue('')
    setResult(null)
  }

  return (
    <div className="card">
      <progress value={index} max={quiz.length} />
      <h3><De>{question.q}</De></h3>
      {question.o ? (
        <div className="opts" dir="ltr">
          {question.o.map(option => (
            <button
              key={option}
              disabled={result !== null}
              className={
                result !== null && option === question.a[0]
                  ? 'good'
                  : option === value
                    ? 'bad'
                    : ''
              }
              onClick={() => answer(option)}
            >
              {option}
            </button>
          ))}
        </div>
      ) : (
        <div className="type">
          <input
            dir="ltr"
            aria-label="الجواب"
            autoCapitalize="off"
            value={value}
            readOnly={result !== null}
            onChange={event => setValue(event.target.value)}
            onKeyDown={event => event.key === 'Enter' && answer(value)}
          />
          {result === null && <button onClick={() => answer(value)}>صحح</button>}
        </div>
      )}
      {result !== null && (
        <div className={`feedback ${result ? 'ok' : 'no'}`}>
          {result ? (
            <p role="status">مزيان! وصلتي</p>
          ) : (
            <>
              <p role="status">الجواب الصحيح: <De>{question.a[0]}</De></p>
              <details className="explanation">
                <summary>
                  {question.explanation ? 'علاش هاد هو الجواب؟' : 'راجع القاعدة اللي تقدر تعاونك'}
                </summary>
                <p>{question.explanation || lessonHint}</p>
              </details>
            </>
          )}
          <button className="main" onClick={next}>
            {index + 1 === quiz.length ? 'شوف النتيجة' : 'السؤال الجاي'}
          </button>
        </div>
      )}
    </div>
  )
}

function Lesson({ id }) {
  const { parts, quiz } = lessons[id]
  const [step, setStep] = useState(0)
  const [best, setBest] = useState(() => load(id))
  const tabs = [...parts.map(part => part.t), 'تمارين']
  const part = parts[step]
  const lessonHint = parts
    .map(({ t, p }) => p && `${t}: ${p}`)
    .filter(Boolean)
    .join(' ')

  const done = score => {
    const newBest = Math.max(score, best ?? 0)
    setBest(newBest)
    try {
      localStorage.setItem('best' + id, newBest)
    } catch {}
  }

  return (
    <>
      <div className="stats">
        <a className="close" href="#map" aria-label="سد الدرس">✕</a>
        <div
          className="ride"
          dir="ltr"
          role="img"
          aria-label={`المحطة ${step + 1} من ${tabs.length}`}
        >
          {tabs.map((tab, index) => (
            <i key={tab} className={index <= step ? 'on' : ''}>
              {index === step ? '🚇' : ''}
            </i>
          ))}
        </div>
      </div>
      <div className="tabs">
        {tabs.map((tab, index) => (
          <button
            key={tab}
            aria-pressed={index === step}
            onClick={() => setStep(index)}
          >
            {tab}
          </button>
        ))}
      </div>
      {part ? (
        <div className="card">
          <h2>{part.t}</h2>
          <p>{part.p}</p>
          <div className="wrap">
            <table>
              <thead>
                <tr>
                  {part.h.map(heading => (
                    <th key={heading}><De>{heading}</De></th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {part.r.map(row => (
                  <tr key={row[0]}>
                    {row.map((cell, index) => (
                      <td key={index}><De>{cell}</De></td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button className="main" onClick={() => setStep(step + 1)}>كمل</button>
        </div>
      ) : (
        <>
          <Quiz quiz={quiz} onDone={done} lessonHint={lessonHint} />
          <p>أحسن نتيجة: {best ?? '—'} / {quiz.length}</p>
        </>
      )}
    </>
  )
}

const colors = [
  '#c0262c',
  '#1d6b35',
  '#1460a8',
  '#7a2e86',
  '#a34a00',
  '#00707a',
  '#8a5a2b',
  '#b01f6b',
]

const topicLessonIds = [
  [3, 4, 5, 6, 7, 8, 9, 10, 11],
  [2, 12, 13, 14, 15, 16, 17],
  [18, 19, 20, 21, 22],
  [1, 23, 24, 25, 26, 27, 28, 29, 30],
  [31, 32, 33, 34, 10],
  [35, 36, 37, 38, 39, 40, 41, 42],
  [43, 44, 45, 46, 47, 48, 49],
  [50, 51, 52, 53, 54],
]

function Home() {
  const [line, setLine] = useState(0)
  const [name, list] = topics[line]
  const stations = list.split(' · ')
  const lessonIds = topicLessonIds[line]
  const savedResults = lessonIds.filter(id => id && load(id) !== null).length

  return (
    <>
      <div className="sign">
        <div>
          <h1>Deutsch-Metro</h1>
          <span>الكرامير بالدارجة</span>
        </div>
        <span className="brand-mark" aria-hidden="true">DE <b>↔</b> Darija</span>
      </div>
      <section className="map-intro" aria-labelledby="map-title">
        <p className="eyebrow">رحلتك فالألمانية</p>
        <h2 id="map-title">تعلم محطة بمحطة</h2>
        <p>كل محور خط، وكل درس محطة. اختار الخط اللي بغيتي تبدا به.</p>
      </section>

      <section className="topic-picker" aria-labelledby="topics-title">
        <div className="section-heading">
          <h2 id="topics-title">خطوط الكرامير</h2>
          <span>اختار محور</span>
        </div>
        <div className="lines">
          {topics.map(([topicName], index) => (
            <button
              key={topicName}
              style={{ '--c': colors[index] }}
              aria-pressed={index === line}
              onClick={() => setLine(index)}
            >
              <b>M{index + 1}</b>
              <De>{topicName}</De>
            </button>
          ))}
        </div>
      </section>

      <section
        className="route-overview"
        style={{ '--c': colors[line] }}
        aria-labelledby="route-title"
      >
        <div className="route-heading">
          <span className="route-code">M{line + 1}</span>
          <div>
            <p className="eyebrow">الخط المختار</p>
            <h2 id="route-title"><De>{name}</De></h2>
          </div>
        </div>
        <div className="route-progress">
          <div>
            <span>محطات عندها نتيجة محفوظة</span>
            <strong>{savedResults} / {stations.length}</strong>
          </div>
          <progress
            value={savedResults}
            max={stations.length}
            aria-label={`نتائج محفوظة في ${savedResults} من ${stations.length} محطة`}
          />
        </div>
      </section>

      <div className="station-heading">
        <h2>خريطة المحطات</h2>
        <span>{stations.length} محطات</span>
      </div>
      <ol className="track" dir="ltr" style={{ '--c': colors[line] }}>
        {stations.map((station, index) => {
          const id = lessonIds[index] || 0
          const best = id ? load(id) : 0
          const change = station.startsWith('Verben mit')

          return (
            <li key={station} className={id ? 'open' : ''}>
              {id ? (
                <a href={`#dars-${id}`}>
                  <strong>{station} 🚇</strong>
                  <small dir="rtl">
                    {best !== null
                      ? `أفضل نتيجة: ${best} / ${lessons[id].quiz.length}`
                      : 'بدا هاد المحطة'}
                  </small>
                </a>
              ) : (
                <span>
                  <strong>{station}</strong>
                  <small dir="rtl">
                    {change ? `تبديل مع M${line === 0 ? 5 : 1} · ` : ''}
                  </small>
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </>
  )
}

function App() {
  const [hash, setHash] = useState(location.hash)

  useEffect(() => {
    const updateHash = () => {
      setHash(location.hash)
      scrollTo(0, 0)
    }

    addEventListener('hashchange', updateHash)
    return () => removeEventListener('hashchange', updateHash)
  }, [])

  const lessonId = Number(hash.slice(6))
  const page =
    hash.startsWith('#dars-') && lessons[lessonId]
      ? <Lesson key={lessonId} id={lessonId} />
      : <Home />

  return <main>{page}</main>
}

createRoot(document.getElementById('root')).render(<App />)
