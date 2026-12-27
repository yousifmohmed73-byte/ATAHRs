"use client";
import {useState} from "react";
import Link from "next/link";
import Guard from "@/components/Guard";
import {money,useRows} from "@/lib/data";
import {normalize} from "@/lib/contact";
import {OWNER_UID} from "@/lib/owner";
function Clients(){
const users=useRows("users"),projects=useRows("projects"),pay=useRows("transactions"),reviews=useRows("reviews");
const [search,setSearch]=useState("");
const all=[users,projects,pay,reviews];
if(all.some(x=>x.error))return <p>تعذر تحميل العملاء.</p>;
if(!all.every(x=>x.ready))return <p>جارٍ التحميل…</p>;
const term=search.trim().toLowerCase();
const list=users.rows.filter(u=>u.id!==OWNER_UID&&u.data.role==="client"&&[u.data.name,u.data.email,u.data.phone,u.data.company].join(" ").toLowerCase().includes(term));
return <><input aria-label="بحث" className="input" placeholder="ابحث بالاسم أو الرقم أو البريد" value={search} onChange={e=>setSearch(e.target.value)}/>
<p>العملاء: {list.length}</p>{!list.length&&<p>لا توجد نتائج.</p>}
{list.map(({id,data:c})=>{const mine=projects.rows.filter(p=>p.data.customerId===id);
const due=mine.filter(p=>p.data.status!=="cancelled").reduce((a,p)=>a+p.data.price,0);
const paid=pay.rows.filter(t=>t.data.customerId===id).reduce((a,t)=>a+t.data.amount,0);
const rated=reviews.rows.filter(r=>r.data.customerId===id);
return <article key={id} className="card space-y-1"><Link href={`/admin/clients/${id}`} className="font-bold underline">{c.name||"بدون اسم"}</Link>{c.company&&<span className="text-white/60"> ({c.company})</span>}
<p><bdi dir="ltr">{c.email}</bdi></p><p>المدفوع {money(paid)} | المتبقي {money(Math.max(0,due-paid))}</p>
{rated.length>0&&<p>متوسط تقييمه: {(rated.reduce((a,r)=>a+r.data.rating,0)/rated.length).toFixed(1)} من 5</p>}
{mine.map(p=><Link key={p.id} className="block text-violet" href={`/project/${p.id}`}>{p.data.name}</Link>)}
{c.phone&&<a className="btn" href={`https://wa.me/${normalize(c.phone)}`} target="_blank" rel="noreferrer">واتساب</a>}</article>})}</>}
export default function P(){return <Guard role="admin" title="العملاء">{()=><Clients/>}</Guard>}
