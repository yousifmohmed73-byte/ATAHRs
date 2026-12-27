"use client";
import {useEffect,useState} from "react";
export default function Theme(){
const [light,setLight]=useState(false);
function apply(v:boolean){setLight(v);document.documentElement.classList.toggle("light",v)}
useEffect(()=>{try{apply(localStorage.getItem("athar-theme")==="light")}catch{}},[]);
function toggle(){apply(!light);try{localStorage.setItem("athar-theme",light?"dark":"light")}catch{}}
return <button onClick={toggle} className="fixed bottom-4 left-4 z-10 rounded-full bg-royal px-4 py-2 text-sm text-white print:hidden">{light?"الوضع الداكن":"الوضع الفاتح"}</button>}
