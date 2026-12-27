"use client";
import Guard from "@/components/Guard";
import Requests from "@/components/Requests";
import Deals,{QuoteForm} from "@/components/Deals";
import Overview from "@/components/Overview";
export default function P(){return <Guard role="admin" title="لوحة الإدارة">{()=><><Overview/><Requests extra={(id,r)=><QuoteForm id={id} request={r}/>}/><Deals/></>}</Guard>}
