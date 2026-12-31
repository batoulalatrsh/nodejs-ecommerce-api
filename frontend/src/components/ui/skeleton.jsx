// @desc A grey shape that holds the place of something still loading.
//       Give it the size of the real thing: <Skeleton className="h-6 w-40" />
export function Skeleton({ className = "" }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-control bg-line ${className}`}
    />
  );
}
