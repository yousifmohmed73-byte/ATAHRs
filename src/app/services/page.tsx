import Link from "next/link";
import Page from "@/components/Page";
export default function P(){return <Page title="خدماتنا"><div className="grid gap-3 md:grid-cols-2">{["مواقع تعريفية","متاجر إلكترونية","مواقع تعليمية","منصات إلكترونية","أنظمة إدارة","لوحات تحكم","مواقع شخصية","مشاريع مخصصة"].map(s=><p key={s} className="card">{s}</p>)}</div><Link href="/register" className="btn">اطلب مشروعك</Link></Page>}
