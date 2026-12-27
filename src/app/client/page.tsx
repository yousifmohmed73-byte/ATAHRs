"use client";
import Guard from "@/components/Guard";
import Requests from "@/components/Requests";
import Deals from "@/components/Deals";
import Payments from "@/components/Payments";
import Overview from "@/components/Overview";
export default function P(){return <Guard role="client" title="لوحة العميل">{u=><><Overview uid={u.uid}/><Requests uid={u.uid}/><Deals uid={u.uid}/><Payments uid={u.uid}/></>}</Guard>}
