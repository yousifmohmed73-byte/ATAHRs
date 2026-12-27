
"use client";
import {useState} from "react";
import {addDoc,collection,doc,updateDoc,serverTimestamp} from "firebase/firestore";
import Guard from "@/components/Guard";
import {db} from "@/lib/firebase";
import {useRows} from "@/lib/data";
const states=["لم تبدأ","قيد التنفيذ","مكتملة"];
function Tasks(){
const tasks=useRows("tasks"),projects=useRows("projects");const [msg,setMsg]=useState("");const [editing,setEditing]=useState("");
const today=new Date().toLocaleDateString("en-CA");
const current=tasks.rows.find(t=>t.id===editing)?.data;
async function add(e:React.FormEvent<HTMLFormElement>){e.preventDefault();const form=e.currentTarget;
const f:Record<string,string>={};
new FormData(form).forEach((value,key)=>{
f[key]=String(value);
});
if(f.start&&f.start>f.due)return setMsg("تاريخ البداية بعد تاريخ التسليم.");
try{if(editing)await updateDoc(doc(db,"tasks",editing),f);else await addDoc(collection(db,"tasks"),{...f,status:states[0],createdAt:serverTimestamp()});form.reset();setEditing("");setMsg("تم الحفظ.")}catch{setMsg("لم يتم الحفظ.")}}
return <><form key={editing} onSubmit={add} className="card space-y-2"><input name="title" className="input" placeholder="اسم المهمة" defaultValue={current?.title} required/>
<textarea name="description" className="input" placeholder="الوصف والملاحظات" defaultValue={current?.description}/>
<select aria-label="المشروع" name="project" className="input [&>option]:text-navy" defaultValue={current?.project}>{projects.rows.map(p=><option key={p.id}>{p.data.name}</option>)}</select>
<input name="assignee" className="input" placeholder="المسؤول" defaultValue={current?.assignee} required/>
<select aria-label="الأولوية" name="priority" className="input [&>option]:text-navy" defaultValue={current?.priority??"متوسطة"}>{["عالية","متوسطة","منخفضة"].map(x=><option key={x}>{x}</option>)}</select>
<label className="block text-sm">تاريخ البداية<input name="start" type="date" className="input" defaultValue={current?.start}/></label>
<label className="block text-sm">تاريخ التسليم<input name="due" type="date" className="input" defaultValue={current?.due} required/></label>
<button className="btn">{editing?"حفظ التعديل":"إضافة مهمة"}</button>{editing&&<button type="button" className="ms-3" onClick={()=>setEditing("")}>إلغاء</button>}</form>
<p role="status">{msg||tasks.error}</p>
{[...tasks.rows].sort((a,b)=>a.data.due.localeCompare(b.data.due)).map(({id,data:t})=><article key={id} className="card space-y-2"><b>{t.title}</b><p className="text-white/70">{t.project} | {t.assignee} | {t.due}{t.priority&&" | أولوية "+t.priority}{t.status!==states[2]&&t.due<today&&<span className="text-red-400"> (متأخرة)</span>}</p>{t.description&&<p className="whitespace-pre-wrap text-sm">{t.description}</p>}
<button className="text-violet" onClick={()=>{setEditing(id);window.scrollTo(0,0)}}>تعديل</button>
<select aria-label="حالة المهمة" className="input [&>option]:text-navy" value={t.status} onChange={e=>updateDoc(doc(db,"tasks",id),{status:e.target.value}).catch(()=>setMsg("لم يتم الحفظ."))}>{states.map(s=><option key={s}>{s}</option>)}</select></article>)}</>}
export default function P(){return <Guard role="admin" title="المهام">{()=><Tasks/>}</Guard>}
