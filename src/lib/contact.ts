"use client";
import {useEffect,useState} from "react";
import {doc,onSnapshot} from "firebase/firestore";
import {db} from "@/lib/firebase";
export type Contact={label:string;phone:string};
export const DEFAULT:Contact[]=[{label:"واتساب",phone:"201035649512"}];
export function normalize(v:string){
let n=v.replace(/[٠-٩]/g,d=>String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/\D/g,"").replace(/^00/,"");
if(/^01\d{9}$/.test(n))n="2"+n;
return n}
export function useContacts(){
const [state,setState]=useState<{list:Contact[];ready:boolean}>({list:DEFAULT,ready:false});
useEffect(()=>onSnapshot(doc(db,"settings","contact"),s=>setState({list:s.data()?.numbers??DEFAULT,ready:true}),()=>setState({list:DEFAULT,ready:false})),[]);
return state}
