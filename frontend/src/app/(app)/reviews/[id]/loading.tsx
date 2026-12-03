import { Skeleton } from "@/components/ui/skeleton";

export default function LoadingReview() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-10 w-80" />
      <Skeleton className="h-24" />
      <Skeleton className="h-64" />
    </div>
  );
}
