"use client";
import {useMemo,useState} from "react";
import Link from "next/link";
import Guard from "@/components/Guard";
import {useRows} from "@/lib/data";

function Search(){
 const [term,setTerm]=useState("");
 const projects=useRows("projects"),requests=useRows("projectRequests"),quotes=useRows("quotes"),users=useRows("users"),payments=useRows("transactions"),expenses=useRows("expenses");
 const all=[projects,requests,quotes,users,payments,expenses];
 const results=useMemo(()=>{
  const q=term.trim().toLocaleLowerCase();if(q.length<2)return [];
  const has=(...v:unknown[])=>v.filter(x=>x!==undefined&&x!==null).join(" ").toLocaleLowerCase().includes(q);
  return [
   ...projects.rows.filter(x=>has(x.data.name,x.data.customerName,x.id)).map(x=>({key:"p"+x.id,title:"مشروع: "+x.data.name,detail:x.data.customerName||"",href:"/project/"+x.id})),
   ...requests.rows.filter(x=>has(x.data.name,x.data.type,x.data.description,x.id)).map(x=>({key:"r"+x.id,title:"طلب: "+x.data.name,detail:x.data.type||"",href:"/admin"})),
   ...quotes.rows.filter(x=>has(x.data.projectName,x.data.customerName,x.data.number,x.id)).map(x=>({key:"q"+x.id,title:"عرض سعر: "+x.data.projectName,detail:x.data.number||"",href:"/admin"})),
   ...users.rows.filter(x=>x.data.role==="client"&&has(x.data.name,x.data.email,x.data.phone,x.data.company,x.id)).map(x=>({key:"u"+x.id,title:"عميل: "+(x.data.name||"بدون اسم"),detail:x.data.email||x.data.phone||"",href:"/admin/clients/"+x.id})),
   ...payments.rows.filter(x=>has(x.data.reference,x.data.method,x.id)).map(x=>({key:"t"+x.id,title:"دفعة: "+x.data.reference,detail:x.data.method||"",href:"/admin/finance"})),
   ...expenses.rows.filter(x=>has(x.data.name,x.data.type,x.id)).map(x=>({key:"e"+x.id,title:"مصروف: "+x.data.name,detail:x.data.type||"",href:"/admin/finance"}))
  ].slice(0,100);
 },[term,projects.rows,requests.rows,quotes.rows,users.rows,payments.rows,expenses.rows]);
 if(all.some(x=>x.error))return <p>تعذر تحميل بيانات البحث. راجع صلاحيات Firestore.</p>;
 if(!all.every(x=>x.ready))return <p>جارٍ تجهيز البحث…</p>;
 return <section className="space-y-3"><input autoFocus className="input" value={term} onChange={e=>setTerm(e.target.value)} placeholder="ابحث عن عميل أو مشروع أو طلب أو دفعة أو مصروف…"/><p className="text-sm text-white/60">اكتب حرفين على الأقل. النتائج تقتصر على البيانات التي تسمح لك صلاحيات الإدارة بقراءتها.</p>{term.trim().length<2?<p>ابدأ بكتابة كلمة البحث.</p>:!results.length?<p>لا توجد نتائج مطابقة.</p>:<><p>النتائج: {results.length}</p>{results.map(x=><Link key={x.key} href={x.href} className="card block"><b>{x.title}</b><p className="text-sm text-white/60">{x.detail}</p></Link>)}</>}</section>
}
export default function P(){return <Guard role="admin" title="البحث الشامل">{()=> <Search/>}</Guard>}
