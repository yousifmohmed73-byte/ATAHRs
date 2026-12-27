"use client";
import Guard from "@/components/Guard";
import Support from "@/components/Support";
export default function P(){return <Guard role="admin" title="الدعم الفني">{()=><Support admin/>}</Guard>}
