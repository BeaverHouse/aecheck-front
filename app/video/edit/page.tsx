"use client";

import { notFound } from "next/navigation";
import VideoEditPage from "@/components/pages/VideoEdit";

// Editing writes to the database the API serves, so it ships only with `next dev`. The API also
// registers its edit routes only on a local server, because the service token is public.
export default function Page() {
  if (process.env.NODE_ENV !== "development") notFound();
  return <VideoEditPage />;
}
