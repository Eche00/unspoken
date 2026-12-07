// app/u/[username]/page.tsx
import { Suspense } from "react";
import ProfileClient from "../ProfileClient";

export default function Page() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ProfileClient />
    </Suspense>
  );
}
