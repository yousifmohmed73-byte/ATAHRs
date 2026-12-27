"use client";
import {OWNER_UID} from "@/lib/owner";
import {useState} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {createUserWithEmailAndPassword,signInWithEmailAndPassword,sendPasswordResetEmail} from "firebase/auth";
import {doc,getDoc,setDoc,serverTimestamp} from "firebase/firestore";
import {auth,db} from "@/lib/firebase";
export default function AuthForm({register=false}:{register?:boolean}){
const router=useRouter();const [msg,setMsg]=useState("");const [busy,setBusy]=useState(false);
async function submit(e:React.FormEvent<HTMLFormElement>){e.preventDefault();setBusy(true);setMsg("");
const f=Object.fromEntries(new FormData(e.currentTarget)) as Record<string,string>;
try{
const {user}=register?await createUserWithEmailAndPassword(auth,f.email,f.password):await signInWithEmailAndPassword(auth,f.email,f.password);
const ref=doc(db,"users",user.uid);let snap=await getDoc(ref);
if(!snap.exists()){await setDoc(ref,{name:f.name||"",phone:f.phone||"",company:f.company||"",email:user.email,role:"client",createdAt:serverTimestamp()});snap=await getDoc(ref)}
const next=new URLSearchParams(window.location.search).get("next")??"";
if(/^\/project\/[\w-]+$/.test(next))return router.push(next);
router.push(user.uid===OWNER_UID||snap.data()?.role==="admin"?"/admin":"/client");
}catch{setMsg("تعذر إتمام العملية. راجع البيانات وحاول مرة أخرى.");setBusy(false)}}
async function reset(){const email=(document.getElementById("email") as HTMLInputElement).value;
if(!email)return setMsg("اكتب بريدك الإلكتروني أولاً.");
try{await sendPasswordResetEmail(auth,email);setMsg("إذا كان البريد مسجلاً فستصلك رسالة الاستعادة.")}catch{setMsg("تعذر الإرسال. راجع البريد.")}}
return <form onSubmit={submit} className="mx-auto mt-16 max-w-sm space-y-3 px-5">
<h1 className="text-2xl font-bold">{register?"إنشاء حساب":"تسجيل الدخول"}</h1>
{register&&<><input name="name" className="input" placeholder="الاسم" required/><input name="phone" className="input" placeholder="رقم الهاتف" required/><input name="company" className="input" placeholder="الشركة (اختياري)"/></>}
<input id="email" name="email" type="email" className="input" placeholder="البريد الإلكتروني" required/>
<input name="password" type="password" minLength={6} className="input" placeholder="كلمة المرور" required/>
<button className="btn w-full" disabled={busy}>{register?"إنشاء حساب":"دخول"}</button>
{!register&&<button type="button" onClick={reset} className="text-sm text-violet">نسيت كلمة المرور؟</button>}
<p role="status" className="text-sm text-white/70">{msg}</p>
<Link href={register?"/login":"/register"} className="text-violet">{register?"عندي حساب":"إنشاء حساب جديد"}</Link></form>}
