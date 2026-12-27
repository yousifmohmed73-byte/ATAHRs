
"use client";
import {useState} from "react";
import {addDoc,collection,serverTimestamp} from "firebase/firestore";
import Guard from "@/components/Guard";
import Works from "@/components/Works";
import {db} from "@/lib/firebase";

function Manage(){
const [msg,setMsg]=useState("");

async function add(e:React.FormEvent<HTMLFormElement>){
e.preventDefault();
const form=e.currentTarget;

const f:Record<string,string>={};
new FormData(form).forEach((value,key)=>{
  f[key]=String(value);
});

if([f.image,f.url].some(u=>u&&!u.startsWith("https://"))){
  setMsg("الروابط لازم تبدأ بـ https://");
  return;
}

try{
  await addDoc(collection(db,"portfolio"),{
    ...f,
    createdAt:serverTimestamp()
  });
  form.reset();
  setMsg("تمت الإضافة.");
}catch{
  setMsg("لم تتم الإضافة.");
}
}

return <>
<form onSubmit={add} className="card space-y-2">
<input name="title" className="input" placeholder="اسم العمل" required/>
<textarea name="description" className="input" placeholder="وصف العمل" required/>
<input name="image" type="url" className="input" placeholder="رابط الصورة (اختياري)"/>
<input name="url" type="url" className="input" placeholder="رابط الموقع (اختياري)"/>
<button className="btn">إضافة للمعرض</button>
</form>
<p role="status">{msg}</p>
<Works admin/>
</>
}

export default function P(){
return <Guard role="admin" title="معرض الأعمال">{()=><Manage/>}</Guard>
}
