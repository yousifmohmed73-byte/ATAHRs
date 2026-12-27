import Link from "next/link";
import Contacts from "@/components/Contacts";
import {links} from "@/components/Page";
const services=[["مواقع تعريفية","واجهة واضحة تعرّف بنشاطك."],["متاجر إلكترونية","عرض المنتجات واستقبال الطلبات."],["أنظمة إدارة","لوحات تحكم تناسب طريقة عملك."]];
export default function Home(){return <main className="mx-auto max-w-5xl px-5">
<nav className="flex items-center justify-between py-5"><b className="text-xl" dir="ltr">ATHAR</b><Link href="/login">تسجيل الدخول</Link></nav>
<section className="py-20"><h1 dir="ltr" className="text-right text-5xl font-bold leading-tight md:text-7xl">Manage.<br/>Create.<br/>Grow.</h1>
<p className="my-6 max-w-lg text-white/70">نصمم ونبرمج المواقع والأنظمة، وتتابع مشروعك من حسابك.</p><Link href="/register" className="btn">اطلب مشروعك</Link></section>
<section className="grid gap-4 pb-16 md:grid-cols-3">{services.map(([t,d])=><div key={t} className="card"><h2 className="font-bold text-violet">{t}</h2><p className="mt-2 text-white/70">{d}</p></div>)}</section>
<section className="space-y-3 pb-10"><h2 className="font-bold">تواصل معنا</h2><Contacts/></section>
<footer className="flex flex-wrap gap-4 border-t border-white/10 py-6 text-white/50">{links.map(([h,t])=><Link key={h} href={h}>{t}</Link>)}<span>© ATHAR</span></footer></main>}
