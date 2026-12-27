import Link from "next/link";
export const links=[["/","الرئيسية"],["/services","الخدمات"],["/portfolio","أعمالنا"],["/about","من نحن"],["/contact","تواصل معنا"],["/terms","الشروط والخصوصية"]];
export default function Page({title,children}:{title:string;children:React.ReactNode}){
return <main className="mx-auto max-w-3xl space-y-4 p-5"><nav className="flex flex-wrap gap-4 text-violet">{links.map(([h,t])=><Link key={h} href={h}>{t}</Link>)}</nav><h1 className="text-3xl font-bold">{title}</h1>{children}</main>}
