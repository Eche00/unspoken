"use client";

import { Dashboard, Forum, Person2Sharp } from "@mui/icons-material";
import { usePathname } from "next/navigation";
import Link from "next/link";

function Navigation() {
  const pathname = usePathname();
  const isOverview = pathname === "/overview";
  const isMessages = pathname.startsWith("/all-messages");
  const isUsers = pathname.startsWith("/users");

  return (
    <nav aria-label="Mobile navigation" className="fixed inset-x-0 bottom-0 z-50 px-5 pb-2 pt-2 lg:hidden">
      <div className="relative mx-auto flex h-[76px] max-w-[430px] items-center justify-between rounded-[26px] border border-white/10 bg-[#171127] px-3 shadow-[0_18px_50px_rgba(25,15,48,0.3)]">
        {/* overview */}
        <Link href="/overview" aria-current={isOverview ? "page" : undefined} className="group relative flex h-full flex-1 flex-col items-center justify-center gap-1 text-[#B9AECF]">
          {isOverview && <span className="absolute top-0 h-[3px] w-7 rounded-b-full bg-[#A78BFA] shadow-[0_0_12px_#A78BFA]" />}
          <Dashboard fontSize="medium" className="text-[23px] text-[#C4A9FF]" />
          <span className={`text-[9px] font-bold tracking-wide ${isOverview ? "text-white" : "text-[#B9AECF]"}`}>Home</span>
        </Link>

        {/* messages */}
        <Link
          href="/all-messages"
          aria-current={isMessages ? "page" : undefined}
          className="group relative -mt-8 flex h-[66px] w-[66px] shrink-0 flex-col items-center justify-center rounded-[22px] border border-[#A78BFA]/50 bg-gradient-to-br from-[#9067FF] via-[#7957F5] to-[#633DDE] text-white shadow-[0_8px_25px_rgba(121,87,245,0.45)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_30px_rgba(121,87,245,0.55)]">
          <Forum fontSize="medium" className="relative text-[26px]" />
          <span className="relative mt-0.5 text-[8px] font-bold tracking-wider">INBOX</span>
          <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-[2px] border-[#171127] bg-[#D8C6FF]" />
        </Link>

        {/* users */}
        <Link href="/users" aria-current={isUsers ? "page" : undefined} className="group relative flex h-full flex-1 flex-col items-center justify-center gap-1 text-[#8E849F] transition-colors hover:text-white">
          {isUsers && <span className="absolute top-0 h-[3px] w-7 rounded-b-full bg-[#A78BFA] shadow-[0_0_12px_#A78BFA]" />}
          <Person2Sharp fontSize="medium" />
          <span className={`text-[9px] font-medium tracking-wide ${isUsers ? "text-white" : ""}`}>Users</span>
        </Link>
      </div>
    </nav>
  );
}

export default Navigation;
