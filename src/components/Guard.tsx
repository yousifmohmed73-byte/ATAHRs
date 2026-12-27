"use client";
import {OWNER_UID} from "@/lib/owner";
import Link from "next/link";
import {useEffect,useState} from "react";
import {useRouter} from "next/navigation";
import {onAuthStateChanged,signOut,User} from "firebase/auth";
import {doc,getDoc} from "firebase/firestore";
import {auth,db} from "@/lib/firebase";
export default function Guard({role,title,children}:{role:"admin"|"client";title:string;children:(u:User)=>React.ReactNode}){
const router=useRouter();const [user,setUser]=useState<User|null>(null);
useEffect(()=>onAuthStateChanged(auth,async u=>{setUser(null);if(!u)return router.replace("/login");
const r=u.uid===OWNER_UID?"admin":(await getDoc(doc(db,"users",u.uid))).data()?.role;
if(r!==role)return router.replace(r==="admin"?"/admin":r==="client"?"/client":"/login");setUser(u)}),[role,router]);
if(!user)return <p className="p-8">جارٍ التحميل…</p>;
return <main className="mx-auto max-w-4xl space-y-5 p-5"><header className="flex justify-between"><h1 className="text-2xl font-bold">{title}</h1><button onClick={()=>signOut(auth)} className="text-violet">خروج</button></header>{role==="admin"&&<nav className="flex flex-wrap gap-4 text-violet print:hidden"><Link href="/admin">الطلبات والمشاريع</Link><Link href="/admin/clients">العملاء</Link><Link href="/admin/search">بحث شامل</Link><Link href="/admin/support">الدعم</Link><Link href="/admin/finance">المالية</Link><Link href="/admin/log">سجل المالية</Link><Link href="/admin/tasks">المهام</Link><Link href="/admin/calendar">التقويم</Link><Link href="/admin/reports">التقارير</Link><Link href="/admin/portfolio">المعرض</Link><Link href="/admin/settings">الإعدادات</Link></nav>}{role==="client"&&<nav className="flex flex-wrap gap-4 text-violet"><Link href="/client/profile">الملف الشخصي</Link><Link href="/client">لوحتي</Link></nav>}{children(user)}</main>}
