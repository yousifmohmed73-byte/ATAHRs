"use client";
import {useEffect,useState} from "react";
import {useParams} from "next/navigation";
import {addDoc,collection,onSnapshot,query,where,serverTimestamp,DocumentData} from "firebase/firestore";
import {db} from "@/lib/firebase";
import {useProject} from "@/lib/project";
export default function Chat(){
const {id}=useParams<{id:string}>();const {project:p,uid,error}=useProject(id);
const [list,setList]=useState<DocumentData[]>([]);const [text,setText]=useState("");const [msg,setMsg]=useState("");
useEffect(()=>{if(!p)return;return onSnapshot(query(collection(db,"messages"),where("customerId","==",p.customerId),where("projectId","==",id)),
s=>setList(s.docs.map(d=>({key:d.id,...d.data({serverTimestamps:"estimate"})} as DocumentData)).sort((a,b)=>a.createdAt.toMillis()-b.createdAt.toMillis())),()=>setMsg("تعذر تحميل الرسائل."))},[p,id]);
if(error)return <p className="p-8">{error}</p>;
if(!p)return <p className="p-8">جارٍ التحميل…</p>;
async function send(e:React.FormEvent){e.preventDefault();const value=text.trim();if(!value)return;setText("");
try{await addDoc(collection(db,"messages"),{projectId:id,customerId:p!.customerId,senderId:uid,text:value,createdAt:serverTimestamp()});setMsg("")}catch{setText(value);setMsg("لم تُرسل الرسالة.")}}
return <main className="mx-auto max-w-2xl space-y-3 p-5"><h1 className="text-xl font-bold">محادثة {p.name}</h1>
{list.map(m=><p key={m.key} className={`card whitespace-pre-wrap ${m.senderId===uid?"bg-royal/40":""}`}>{m.text}</p>)}
<form onSubmit={send} className="flex gap-2"><input aria-label="الرسالة" className="input" value={text} onChange={e=>setText(e.target.value)} maxLength={2000}/><button className="btn">إرسال</button></form><p role="status">{msg}</p></main>}
