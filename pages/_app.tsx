import "@/styles/globals.css";
import Navbar from "@/components/Navbar"
import type { AppProps } from "next/app";
import { useRouter } from "next/router";

import { ThemeProvider } from 'next-themes';
//import ThemeToggle from '@/components/ThemeToggle';
import AmbientMixer from "@/components/ambient/AmbientMixer";
import Iconset from "@/components/Iconset";

export default function App({ Component, pageProps }: AppProps) {
  const router = useRouter();
  const hideChrome =
    router.pathname === "/login" ||
    router.pathname === "/signup" ||
    router.pathname === "/forgot-password" ||
    router.pathname === "/reset-password";

  return (
    <ThemeProvider attribute="class"> 
      {!hideChrome && <Navbar />}
      {!hideChrome && (
        <div className="fixed bottom-[max(16px,env(safe-area-inset-bottom))] right-4 z-50 sm:bottom-6">
          <Iconset />
        </div>
      )}
      <AmbientMixer />
      <Component {...pageProps} />
    </ThemeProvider>
  );
}
