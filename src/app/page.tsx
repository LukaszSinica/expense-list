import { Suspense } from "react";
import DayView from "@/components/dayView";
import LoadingCards from "@/components/loadingCards";

export default function Home() {
  return (
    <Suspense fallback={<LoadingCards />}>
      <DayView />
    </Suspense>
  );
}
