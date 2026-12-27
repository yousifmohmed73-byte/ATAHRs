import "./globals.css";
import Theme from "@/components/Theme";
export const metadata={title:"ATHAR",description:"Manage. Create. Grow."};
export default function Layout({children}:{children:React.ReactNode}){
return <html lang="ar" dir="rtl"><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;600;700&display=swap"/></head><body>{children}<Theme/></body></html>}
