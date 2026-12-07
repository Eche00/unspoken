import { Suspense } from "react";
import MessageDetail from "./MessageDetail";

export default function Page() {
  return (
    <Suspense fallback={<div className="px-4 pt-20 text-center text-sm text-[#A49BBE]">Loading...</div>}>
      <MessageDetail />
    </Suspense>
  );
}
