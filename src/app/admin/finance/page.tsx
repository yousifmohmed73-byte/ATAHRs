
"use client";
import {useState} from "react";
import {collection,doc,increment,runTransaction,writeBatch,serverTimestamp,Timestamp} from "firebase/firestore";
import Guard from "@/components/Guard";
import {auth,db} from "@/lib/firebase";
import {money,useRows} from "@/lib/data";
import Proofs from "@/components/Proofs";
import Withdrawals from "@/components/Withdrawals";

const methods=["تحويل بنكي","محفظة إلكترونية","InstaPay","نقدي"];
const types=["الاستضافة","الدومينات","الاشتراكات","البرامج والأدوات","الخدمات الخارجية","مصروفات التشغيل","مصروفات أخرى"];
const ledger=()=>doc(db,"settings","ledger");

function Finance(){
const projects=useRows("projects"),pay=useRows("transactions"),exp=useRows("expenses"),dist=useRows("profitDistributions");
const [msg,setMsg]=useState("");const [busy,setBusy]=useState(false);
const all=[projects,pay,exp,dist];

if(all.some(x=>x.error))return <p>تعذر تحميل البيانات المالية.</p>;
if(!all.every(x=>x.ready))return <p>جارٍ التحميل…</p>;

const sum=(r:{data:any}[],k="amount")=>r.reduce((a,x)=>a+x.data[k],0);
const paid=(id:string)=>sum(pay.rows.filter(p=>p.data.projectId===id));
const live=projects.rows.filter(p=>p.data.status!=="cancelled");
const income=sum(pay.rows),spent=sum(exp.rows),shared=sum(dist.rows);
const month=new Date().toISOString().slice(0,7);
const monthly=(r:typeof pay.rows)=>sum(r.filter(x=>x.data.date.toDate().toISOString().startsWith(month)));
const stats:[string,number][]=[["قيمة العقود",sum(live,"price")],["الإيرادات المحصلة",income],["المستحقات",live.reduce((a,p)=>a+Math.max(0,p.data.price-paid(p.id)),0)],["المصروفات",spent],["صافي الربح النقدي",income-spent],["الأرباح الموزعة",shared],["غير الموزع",income-spent-shared],["إيرادات الشهر",monthly(pay.rows)],["مصروفات الشهر",monthly(exp.rows)]];

function handler(run:(f:Record<string,string>,amount:number)=>Promise<unknown>){
return async(e:React.FormEvent<HTMLFormElement>)=>{
e.preventDefault();
const form=e.currentTarget;

const f:Record<string,string>={};
new FormData(form).forEach((value,key)=>{
f[key]=String(value);
});

setBusy(true);
setMsg("");

try{
await run(f,Math.round(Number(f.amount)*100));
form.reset();
setMsg("تم التسجيل.");
}catch(err){
setMsg(err instanceof Error&&err.message.startsWith("!")?err.message.slice(1):"لم يتم التسجيل.");
}
setBusy(false);
}
}

function record(name:string,data:object,delta:number){
const b=writeBatch(db);
b.set(doc(collection(db,name)),{...data,createdBy:auth.currentUser!.uid,createdAt:serverTimestamp()});
b.set(ledger(),{balance:increment(delta)},{merge:true});
return b.commit();
}

const payment=handler(async(f,amount)=>{
const p=projects.rows.find(x=>x.id===f.project)!;
if(paid(p.id)+amount>p.data.price)throw new Error("!المبلغ أكبر من المتبقي على المشروع.");
await record("transactions",{projectId:p.id,customerId:p.data.customerId,amount,method:f.method,reference:f.reference,date:Timestamp.fromDate(new Date(f.date))},amount);
});

const expense=handler((f,amount)=>record("expenses",{name:f.name,type:f.type,method:f.method,notes:f.notes,amount,date:Timestamp.fromDate(new Date(f.date))},-amount));

const distribute=handler((f,amount)=>runTransaction(db,async t=>{
const balance=(await t.get(ledger())).data()?.balance??0;
if(amount>balance)throw new Error("!المبلغ أكبر من الرصيد غير الموزع.");
const youssef=Math.round(amount*Number(f.share)/100);
t.set(doc(collection(db,"profitDistributions")),{amount,share:Number(f.share),youssef,partner:amount-youssef,createdBy:auth.currentUser!.uid,createdAt:serverTimestamp()});
t.set(ledger(),{balance:balance-amount},{merge:true});
}));

const common=<>
<input name="amount" type="number" min="0.01" step="0.01" className="input" placeholder="المبلغ (ج.م)" required/>
<input name="date" type="date" className="input" required/>
<select name="method" className="input [&>option]:text-navy">{methods.map(m=><option key={m}>{m}</option>)}</select>
</>;

return <>
<Proofs/>
<div className="grid grid-cols-2 gap-3 md:grid-cols-3">
{stats.map(([l,v])=><div key={l} className="card"><p className="text-sm text-white/60">{l}</p><b>{money(v)}</b></div>)}
</div>

<p role="status">{msg}</p>

<form onSubmit={payment} className="card space-y-2">
<h2 className="font-bold">تسجيل دفعة مؤكدة</h2>
<select name="project" className="input [&>option]:text-navy" required>
<option value="">اختر المشروع</option>
{live.map(p=><option key={p.id} value={p.id}>{p.data.name} (المتبقي {money(p.data.price-paid(p.id))})</option>)}
</select>
{common}
<input name="reference" className="input" placeholder="رقم العملية"/>
<button className="btn" disabled={busy}>تسجيل الدفعة</button>
</form>

<form onSubmit={expense} className="card space-y-2">
<h2 className="font-bold">تسجيل مصروف</h2>
<input name="name" className="input" placeholder="اسم المصروف" required/>
<select name="type" className="input [&>option]:text-navy">{types.map(t=><option key={t}>{t}</option>)}</select>
{common}
<input name="notes" className="input" placeholder="ملاحظات"/>
<button className="btn" disabled={busy}>تسجيل المصروف</button>
</form>

<form onSubmit={distribute} className="card space-y-2">
<h2 className="font-bold">توزيع أرباح</h2>
<input name="amount" type="number" min="0.01" step="0.01" className="input" placeholder="المبلغ الموزع (ج.م)" required/>
<label className="block text-sm">
نسبة يوسف %
<input name="share" type="number" min="0" max="100" defaultValue={50} className="input" required/>
</label>
<button className="btn" disabled={busy}>تسجيل التوزيع</button>
<p className="text-sm">إجمالي نصيب يوسف: {money(sum(dist.rows,"youssef"))} | الشريك: {money(sum(dist.rows,"partner"))}</p>
</form>

<Withdrawals/>
</>
}

export default function P(){
return <Guard role="admin" title="المالية">{()=><Finance/>}</Guard>
}
