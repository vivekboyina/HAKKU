import React,{useState} from 'react'
import data from '../data/workflows.json'
import {CarPlan,DuringPlan,AfterPlan} from '../Guides'
export default function GuideShelf({language}) {
 const L=language==='te'?'te':'en'
 const [topic,setTopic]=useState('car')
 const [type,setType]=useState('new')
 const [pay,setPay]=useState('cash')
 const [checked,setChecked]=useState({})
 const ui=Object.fromEntries(Object.entries(data.ui).map(([k,v])=>[k,Array.isArray(v)?v:v[L]]))
 const props={L,ui,checked,toggle:id=>setChecked(c=>({...c,[id]:!c[id]}))}
 return <details className="glass-card p-4"><summary className="cursor-pointer font-semibold text-amber-300">{L==='te'?'స్వయంసహాయ మార్గదర్శకాలు':'Self-guided checklists & complaint template'}</summary>
 <div className="flex gap-2 my-4 flex-wrap">
 <select aria-label="Guide" value={topic} onChange={e=>setTopic(e.target.value)}><option value="car">Vehicle purchase</option><option value="police">Police interaction</option><option value="refund">Consumer complaint</option></select>
 {topic==='car' && <><select aria-label="Vehicle condition" value={type} onChange={e=>setType(e.target.value)}><option value="new">New car</option><option value="used">Used car</option></select>
 <select aria-label="Payment method" value={pay} onChange={e=>setPay(e.target.value)}><option value="cash">Cash</option><option value="loan">Loan</option></select></>}</div>
 {topic==='car'?<CarPlan {...props} ans={{type,pay}}/>:topic==='police'?<DuringPlan {...props}/>:<AfterPlan {...props} ans={{}}/>}
 </details>
}
