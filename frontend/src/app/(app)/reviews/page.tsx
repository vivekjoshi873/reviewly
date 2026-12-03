import { EmptyState } from "@/components/empty-state";
import { ReviewsTable } from "@/components/reviews-table";
import { listReviews } from "@/lib/api";
import { apiHeaders, installationIdFromHeaders } from "@/lib/session";

export default async function ReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string; offset?: string }>;
}) {
  const sp = await searchParams;
  const headers = await apiHeaders();
  const limit = 20;
  const offset = Number(sp.offset ?? 0);
  const data = await listReviews(installationIdFromHeaders(headers), headers, {
    limit,
    offset,
    status: sp.status,
    q: sp.q,
  });

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-20 font-medium">Reviews</h1>
        <p className="text-13 text-muted-foreground">History for this GitHub App installation.</p>
      </div>
      {data.total === 0 ? (
        <EmptyState title="No reviews match these filters." actionHref="/repos" actionLabel="Open repos" />
      ) : (
        <ReviewsTable items={data.items} total={data.total} limit={limit} offset={offset} />
      )}
    </div>
  );
}
