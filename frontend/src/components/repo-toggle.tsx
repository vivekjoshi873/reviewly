"use client";

export function RepoToggle({ id, enabled }: { id: number; enabled: boolean }) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <input
        type="checkbox"
        defaultChecked={enabled}
        aria-label={`Enable reviews for repository ${id}`}
        className="h-4 w-4"
      />
      Reviews
    </label>
  );
}
