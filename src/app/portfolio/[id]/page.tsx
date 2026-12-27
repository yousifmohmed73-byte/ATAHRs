import Page from "@/components/Page";
import Works from "@/components/Works";
export default async function P({params}:{params:Promise<{id:string}>}){const {id}=await params;return <Page title="تفاصيل العمل"><Works id={id}/></Page>}
