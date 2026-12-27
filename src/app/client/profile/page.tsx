
"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {doc,getDoc,updateDoc,DocumentData} from "firebase/firestore";
import {sendPasswordResetEmail,User} from "firebase/auth";
import Guard from "@/components/Guard";
import {auth,db} from "@/lib/firebase";

function Profile({user}:{user:User}){
const [data,setData]=useState<DocumentData|null>(null);
const [msg,setMsg]=useState("");

useEffect(()=>{
getDoc(doc(db,"users",user.uid))
.then(s=>setData(s.data()??{}))
.catch(()=>setMsg("تعذر التحميل."));
},[user.uid]);

if(!data)return <p>{msg||"جارٍ التحميل…"}</p>;

async function save(e:React.FormEvent<HTMLFormElement>){
e.preventDefault();

const form=e.currentTarget;
const f:Record<string,string>={};

new FormData(form).forEach((value,key)=>{
f[key]=String(value);
});

try{
await updateDoc(doc(db,"users",user.uid),f);
setMsg("تم الحفظ.");
}catch{
setMsg("لم يتم الحفظ.");
}
}

return <>
<Link className="text-violet" href="/client">رجوع للوحة</Link>

<form onSubmit={save} className="card space-y-2">
<p dir="ltr">{user.email}</p>

<input aria-label="الاسم" name="name" className="input" defaultValue={data.name} required/>

<input aria-label="الهاتف" name="phone" className="input" defaultValue={data.phone} required/>

<input aria-label="الشركة" name="company" className="input" defaultValue={data.company} placeholder="الشركة"/>

<button className="btn">حفظ</button>
</form>

<button className="text-violet" onClick={()=>
sendPasswordResetEmail(auth,user.email!)
.then(()=>setMsg("أرسلنا رابط تغيير كلمة المرور لبريدك."))
.catch(()=>setMsg("تعذر الإرسال."))
}>تغيير كلمة المرور</button>

<p role="status">{msg}</p>
</>
}

export default function P(){
return <Guard role="client" title="الملف الشخصي">{u=><Profile user={u}/>}</Guard>
}
