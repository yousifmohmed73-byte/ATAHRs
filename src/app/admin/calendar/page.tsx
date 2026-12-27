
"use client";
import {useState} from "react";
import Guard from "@/components/Guard";
import {addDoc,collection,deleteDoc,doc} from "firebase/firestore";
import {db} from "@/lib/firebase";
import {useRows} from "@/lib/data";

function Calendar(){
  const tasks=useRows("tasks"),
    requests=useRows("projectRequests"),
    meetings=useRows("meetings"),
    projects=useRows("projects");

  const [msg,setMsg]=useState("");
  const [month,setMonth]=useState(new Date().toLocaleDateString("en-CA").slice(0,7));

  async function add(e:React.FormEvent<HTMLFormElement>){
    e.preventDefault();
    const form=e.currentTarget;

    try{
      const data:Record<string,FormDataEntryValue>={};
      new FormData(form).forEach((value,key)=>{
        data[key]=value;
      });

      await addDoc(collection(db,"meetings"),data);
      form.reset();
      setMsg("تمت الإضافة.");
    }catch{
      setMsg("لم تتم الإضافة.");
    }
  }

  const events=[
    ...projects.rows.filter(x=>x.data.dueDate).map(x=>({
      key:"p"+x.id,
      date:x.data.dueDate as string,
      text:"تسليم: "+x.data.name
    })),
    ...meetings.rows.map(m=>({
      key:m.id,
      date:m.data.date as string,
      text:"اجتماع "+m.data.time+": "+m.data.title
    })),
    ...tasks.rows.map(t=>({
      key:t.id,
      date:t.data.due as string,
      text:"مهمة: "+t.data.title
    })),
    ...requests.rows.filter(r=>r.data.deadline).map(r=>({
      key:r.id,
      date:r.data.deadline as string,
      text:"موعد مطلوب: "+r.data.name
    }))
  ]
  .filter(e=>e.date.startsWith(month))
  .sort((a,b)=>a.date.localeCompare(b.date));

  return <>
    <form onSubmit={add} className="card space-y-2">
      <input name="title" className="input" placeholder="عنوان الاجتماع" required/>
      <input aria-label="التاريخ" name="date" type="date" className="input" required/>
      <input aria-label="الوقت" name="time" type="time" className="input" required/>
      <button className="btn">إضافة اجتماع</button>
    </form>

    <p>{msg||meetings.error}</p>

    <input
      aria-label="الشهر"
      type="month"
      className="input"
      value={month}
      onChange={e=>setMonth(e.target.value)}
    />

    <p role="status">{tasks.error||requests.error}</p>

    {!events.length&&<p>لا توجد مواعيد في هذا الشهر.</p>}

    {events.map(e=><p key={e.key} className="card">
      {e.date} | {e.text}
      {meetings.rows.some(m=>m.id===e.key)&&
        <button
          className="ms-3 text-red-400"
          onClick={()=>confirm("حذف الاجتماع؟")&&
            deleteDoc(doc(db,"meetings",e.key))
              .catch(()=>setMsg("لم يتم الحذف."))
          }
        >
          حذف
        </button>
      }
    </p>)}
  </>;
}

export default function P(){
  return <Guard role="admin" title="التقويم">{()=><Calendar/>}</Guard>;
}
