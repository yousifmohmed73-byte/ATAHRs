"use client";
import {useEffect,useState} from "react";
import {useRouter} from "next/navigation";
import {onAuthStateChanged} from "firebase/auth";
import {doc,getDoc,DocumentData} from "firebase/firestore";
import {auth,db} from "@/lib/firebase";
export function useProject(id:string){
const router=useRouter();const [state,setState]=useState<{project?:DocumentData;uid?:string;error?:string}>({});
useEffect(()=>onAuthStateChanged(auth,async u=>{setState({});if(!u)return router.replace(`/login?next=/project/${id}`);
try{const s=await getDoc(doc(db,"projects",id));setState(s.exists()?{project:s.data(),uid:u.uid}:{error:"المشروع غير موجود."})}catch{setState({error:"لا يمكنك فتح هذا المشروع."})}}),[id,router]);
return state}
