"use client";
import {useEffect,useState} from "react";
import {collection,onSnapshot,query,where,DocumentData} from "firebase/firestore";
import {db} from "@/lib/firebase";
export type Row={id:string;data:DocumentData};
export const money=(p:number)=>(p/100).toLocaleString("ar-EG")+" ج.م";
export function useRows(name:string,uid?:string){
const [rows,setRows]=useState<Row[]|null>(null);const [error,setError]=useState("");
useEffect(()=>{const c=collection(db,name);
return onSnapshot(uid?query(c,where("customerId","==",uid)):c,s=>setRows(s.docs.map(d=>({id:d.id,data:d.data()}))),()=>setError("تعذر تحميل البيانات."))},[name,uid]);
return {rows:rows??[],ready:rows!==null,error}}
