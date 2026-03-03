export default function DashboardLoading() {
  return (
    <div className="space-y-6">
      {/* Header skeleton */}
      <div>
        <div className="h-7 w-48 animate-pulse rounded-lg bg-gray-200 dark:bg-gray-700" />
        <div className="mt-2 h-4 w-72 animate-pulse rounded bg-gray-100 dark:bg-gray-800" />
      </div>

      {/* Quick actions skeleton */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-sm dark:bg-gray-800"
          >
            <div className="h-12 w-12 animate-pulse rounded-xl bg-gray-200 dark:bg-gray-700" />
            <div className="space-y-2">
              <div className="h-4 w-20 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
              <div className="h-3 w-28 animate-pulse rounded bg-gray-100 dark:bg-gray-800" />
            </div>
          </div>
        ))}
      </div>

      {/* Content skeleton */}
      <div className="h-52 animate-pulse rounded-2xl bg-white dark:bg-gray-800" />
    </div>
  );
}
