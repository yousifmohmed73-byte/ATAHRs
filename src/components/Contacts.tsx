"use client";
import {useContacts} from "@/lib/contact";
export default function Contacts(){
const {list}=useContacts();
return <div className="flex flex-wrap gap-3">{list.map(c=><a key={c.phone} className="btn" href={`https://wa.me/${c.phone}`} target="_blank" rel="noreferrer">{c.label}: <bdi dir="ltr">+{c.phone}</bdi></a>)}</div>}
