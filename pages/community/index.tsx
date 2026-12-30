import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { getImage } from "@/lib/getUrl";

const COMMUNITY_INDEX_IMAGE = getImage("assets", "community_index.jpg");

export default function Community() {
  return (
    <main className="pb-24">
      <h1 className="sr-only">Community</h1>
      <div className="relative isolate overflow-hidden">
        {/* Both banners reveal the same continuous image; the separator masks the gap. */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          className="pointer-events-none absolute inset-0 -z-10"
          aria-hidden="true"
        >
          <Image
            src={COMMUNITY_INDEX_IMAGE}
            alt=""
            fill
            className="object-cover object-center lg:object-[left_75%]"
            sizes="100vw"
            priority
          />
        </motion.div>
        <Link href="/community/board" className="group relative block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
          <div className="relative flex min-h-[220px] w-full items-center overflow-hidden py-8 sm:min-h-[280px] sm:py-10 lg:h-[40vh] lg:min-h-[280px]">
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0a0a0a]/60 via-[#0a0a0a]/25 to-transparent lg:w-[800px] lg:from-[#0a0a0a] lg:via-transparent lg:opacity-50"
            />

            {/* 텍스트 영역 */}
            <motion.div
              className="relative z-10 w-full min-w-0 page-gutter text-white lg:px-30"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, ease: "easeOut" }}
            >
              <h2 className="w-full max-w-[500px] text-[26px] leading-tight font-bold relative sm:text-[32px] lg:text-4xl
                after:content-[''] after:block after:w-full after:h-[1.1px]
                after:bg-gradient-to-r
                after:from-white after:to-transparent after:mt-3 after:rounded-full">
                자유게시판
                <span className="mt-2 block text-[13px] leading-5 font-normal opacity-90 sm:ml-4 sm:mt-0 sm:inline-block sm:text-[14px] lg:ml-6 lg:text-base">Bulletin Board</span>
              </h2>
              <p className="mt-4 max-w-[500px] break-keep text-[14px] leading-6 text-white/85 sm:text-[15px] lg:mt-5 lg:text-sm">
                어떤 말이라도 좋아요. 이곳은 당신의 여백이니까요.
              </p>
            </motion.div>
          </div>
        </Link>

        <div aria-hidden="true" className="h-4 bg-[var(--background)] sm:h-6 lg:h-10" />

        <Link href="/community/request" className="group relative block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
          <div className="relative flex min-h-[220px] w-full items-center overflow-hidden py-8 sm:min-h-[280px] sm:py-10 lg:h-[40vh] lg:min-h-[280px]">
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0a0a0a]/60 via-[#0a0a0a]/25 to-transparent lg:w-[800px] lg:from-[#0a0a0a] lg:via-transparent lg:opacity-50"
            />

            {/* 텍스트 영역 */}
            <motion.div
              className="relative z-10 w-full min-w-0 page-gutter text-white lg:px-30"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, ease: "easeOut", delay: 0.8 }}
            >
              <h2 className="w-full max-w-[500px] text-[26px] leading-tight font-bold relative sm:text-[32px] lg:text-4xl
                after:content-[''] after:block after:w-full after:h-[1.1px]
                after:bg-gradient-to-r
                after:from-white after:to-transparent after:mt-3 after:rounded-full">
                곡 신청
                <span className="mt-2 block text-[13px] leading-5 font-normal opacity-90 sm:ml-4 sm:mt-0 sm:inline-block sm:text-[14px] lg:ml-6 lg:text-base">Track Request</span>
              </h2>
              <p className="mt-4 max-w-[500px] break-keep text-[14px] leading-6 text-white/85 sm:text-[15px] lg:mt-5 lg:text-sm">
                원하시는 곡과 분위기를 자유롭게 신청하세요.
              </p>
            </motion.div>
          </div>
        </Link>
      </div>
    </main>
  );
}
