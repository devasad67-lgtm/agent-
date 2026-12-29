import type { Metadata } from 'next';
import './globals.css';
export const metadata:Metadata = {icons:{icon:'/mark.svg'},formatDetection:{telephone:false}};
export default function Layout({children}:{children:React.ReactNode}) {
  return <html lang="en-US"><body><a href="#main" className="skip">Skip to content</a>{children}</body></html>;
}
