"use client";
import Link from "next/link";
import {deleteDoc,doc} from "firebase/firestore";
import {db} from "@/lib/firebase";
import {useRows} from "@/lib/data";
export default function Works({id,admin}:{id?:string;admin?:boolean}){
const works=useRows("portfolio");
if(works.error)return <p>{works.error}</p>;
if(!works.ready)return <p>جارٍ التحميل…</p>;
const list=id?works.rows.filter(w=>w.id===id):works.rows;
if(!list.length)return <p>{id?"العمل غير موجود.":"لا توجد أعمال معروضة بعد."}</p>;
return <div className={id?"space-y-3":"grid gap-4 md:grid-cols-2"}>{list.map(({id:key,data:w})=><article key={key} className="card space-y-2">
{w.image&&<img src={w.image} alt={w.title} className="w-full rounded-lg"/>}
<h2 className="font-bold">{id?w.title:<Link href={`/portfolio/${key}`}>{w.title}</Link>}</h2>
{id&&<p className="whitespace-pre-wrap text-white/70">{w.description}</p>}
{id&&w.url&&<a className="btn" href={w.url} target="_blank" rel="noreferrer">زيارة الموقع</a>}
{admin&&<button className="text-red-400" onClick={()=>confirm("حذف العمل من المعرض؟")&&deleteDoc(doc(db,"portfolio",key)).catch(()=>alert("لم يتم الحذف."))}>حذف</button>}</article>)}</div>}
