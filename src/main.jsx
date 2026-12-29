import {useEffect,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {topics,lessons} from './data.js'
import './style.css'
const load=id=>{try{return Number(localStorage.getItem('best'+id))||0}catch{return 0}}
const norm=s=>s.toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/[.!?]/g,'').trim().replace(/\s+/g,' ')
const De=({children})=><bdi dir="auto">{children}</bdi>

function Quiz({quiz,onDone}){
 const [i,setI]=useState(0),[val,setVal]=useState(''),[res,setRes]=useState(null),[n,setN]=useState(0)
 if(i===quiz.length) return <div className="card"><h3>النتيجة: {n} / {quiz.length}</h3><button className="main" onClick={()=>{setI(0);setN(0)}}>عاود</button></div>
 const q=quiz[i]
 const answer=v=>{if(res!==null||!v.trim())return;const ok=q.a.map(norm).includes(norm(v));setVal(v);setRes(ok);if(ok)setN(n+1)}
 const next=()=>{if(i+1===quiz.length)onDone(n);setI(i+1);setVal('');setRes(null)}
 return <div className="card">
  <progress value={i} max={quiz.length}/>
  <h3><De>{q.q}</De></h3>
  {q.o? <div className="opts" dir="ltr">{q.o.map(o=><button key={o} disabled={res!==null} className={res!==null&&o===q.a[0]?'good':o===val?'bad':''} onClick={()=>answer(o)}>{o}</button>)}</div>
  : <div className="type"><input dir="ltr" aria-label="الجواب" autoCapitalize="off" value={val} readOnly={res!==null} onChange={e=>setVal(e.target.value)} onKeyDown={e=>e.key==='Enter'&&answer(val)}/>{res===null&&<button onClick={()=>answer(val)}>صحح</button>}</div>}
  {res!==null&&<div className={'feedback '+(res?'ok':'no')}><p role="status">{res?'مزيان! وصلتي':<>الجواب: <De>{q.a[0]}</De></>}</p><button className="main" onClick={next}>{i+1===quiz.length?'شوف النتيجة':'السؤال الجاي'}</button></div>}
 </div>
}

function Lesson({id}){
 const {parts,quiz}=lessons[id]
 const [step,setStep]=useState(0),[best,setBest]=useState(()=>load(id))
 const done=s=>{const b=Math.max(s,best);setBest(b);try{localStorage.setItem('best'+id,b)}catch{}}
 const tabs=[...parts.map(p=>p.t),'تمارين'],p=parts[step]
 return <>
  <div className="stats"><a className="close" href="#map" aria-label="سد الدرس">✕</a><div className="ride" dir="ltr" role="img" aria-label={`المحطة ${step+1} من ${tabs.length}`}>{tabs.map((t,k)=><i key={t} className={k<=step?'on':''}>{k===step?'🚇':''}</i>)}</div></div>
  <div className="tabs">{tabs.map((t,k)=><button key={t} aria-pressed={k===step} onClick={()=>setStep(k)}>{t}</button>)}</div>
  {p? <div className="card"><h2>{p.t}</h2><p>{p.p}</p><div className="wrap"><table><thead><tr>{p.h.map(h=><th key={h}><De>{h}</De></th>)}</tr></thead><tbody>{p.r.map(r=><tr key={r[0]}>{r.map((c,k)=><td key={k}><De>{c}</De></td>)}</tr>)}</tbody></table></div><button className="main" onClick={()=>setStep(step+1)}>كمل</button></div>
  : <><Quiz quiz={quiz} onDone={done}/><p>أحسن نتيجة: {best} / {quiz.length}</p></>}
 </>
}

const colors=['#c0262c','#1d6b35','#1460a8','#7a2e86','#a34a00','#00707a','#8a5a2b','#b01f6b']

function Home(){
 const [line,setLine]=useState(0)
 const [name,list]=topics[line],stations=list.split(' · ')
 return <>
  <div className="sign"><h1>Deutsch-Metro</h1><span>الكرامير بالدارجة</span></div>
  <p>كل محور خط، وكل درس محطة. ختار الخط:</p>
  <div className="lines">{topics.map(([n],k)=><button key={n} style={{'--c':colors[k]}} aria-pressed={k===line} onClick={()=>setLine(k)}><b>M{k+1}</b><De>{n}</De></button>)}</div>
  <h2><De>{'M'+(line+1)+' '+name}</De></h2>
  <ol className="track" dir="ltr" style={{'--c':colors[line]}}>{stations.map(st=>{
   const id=line===0?3+stations.indexOf(st):line===1?[2,12,13,14,15,16,17][stations.indexOf(st)]:line===2?18+stations.indexOf(st):line===3?[1,23,24,25,26,27,28,29,30][stations.indexOf(st)]:line===4?[31,32,33,34,10][stations.indexOf(st)]:line===5?35+stations.indexOf(st):line===6?43+stations.indexOf(st):line===7?50+stations.indexOf(st):0, best=id?load(id):0, change=st.startsWith('Verben mit')
   return <li key={st} className={id?'open':''}>{id
    ?<a href={'#dars-'+id}><strong>{st} 🚇</strong><small dir="rtl">{best?`أحسن نتيجة: ${best} / ${lessons[id].quiz.length}`:'دخل للدرس'}</small></a>
    :<span><strong>{st}</strong><small dir="rtl">{change?`تبديل مع M${line===0?5:1} · `:''}</small></span>}</li>})}</ol>
 </>
}

function App(){
 const [hash,setHash]=useState(location.hash)
 useEffect(()=>{const f=()=>{setHash(location.hash);scrollTo(0,0)};addEventListener('hashchange',f);return()=>removeEventListener('hashchange',f)},[])
 return <main>
  {(()=>{const d=Number(hash.slice(6));return hash.startsWith('#dars-')&&lessons[d]?<Lesson key={d} id={d}/>:<Home/>})()}
 </main>
}
createRoot(document.getElementById('root')).render(<App/>)
