// app/layout.js
import Script from 'next/script';
import "./globals.css";
import ScriptLoader from './ScriptLoader';
import { Toaster } from 'react-hot-toast';
import TitleManager from '@/components/Admin/TitleManager';

export const metadata = {
  title: "ATD Money", 
  description: "Get instant payday loans & salary advance for salaried employees. Quick approval, minimal documentation, flexible repayment. Perfect for unexpected expenses before payday.",
  keywords: "payday loans, salary advance, instant loans, salaried persons loans, emergency cash, short term loans, quick loans, online loan app"
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="user-scalable=no, width=device-width, initial-scale=1" />
        <Script
          id="google-tag-manager"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
              new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
              j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
              'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
              })(window,document,'script','dataLayer','GTM-W36NKRTR');
            `,
          }}
        />
      </head>
      <body>
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-W36NKRTR"
            height="0"
            width="0"
            style={{ display: 'none', visibility: 'hidden' }}
          />
        </noscript>
        <ScriptLoader />
        <TitleManager /> 
        {children}
        <Toaster 
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#363636',
              color: '#fff',
            },
            success: {
              duration: 3000,
              theme: {
                primary: 'green',
                secondary: 'black',
              },
            },
          }}
        />
      </body>

    </html>
  );
}
