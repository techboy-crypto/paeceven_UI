export default function ProductSkeleton({ count = 5 }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-xl border border-gray-200 bg-white p-3.5 animate-pulse flex flex-col"
        >
          <div className="aspect-square rounded-lg bg-gray-100 mb-3" />
          <div className="h-3 w-1/2 bg-gray-200 rounded mb-2" />
          <div className="h-4 w-full bg-gray-200 rounded mb-1.5" />
          <div className="h-4 w-3/4 bg-gray-200 rounded mb-3" />
          <div className="h-3 w-1/3 bg-gray-100 rounded mb-4" />
          <div className="mt-auto flex items-center justify-between pt-2 border-t border-gray-100">
            <div className="h-5 w-24 bg-gray-200 rounded" />
            <div className="h-9 w-9 rounded-full bg-gray-200" />
          </div>
        </div>
      ))}
    </div>
  );
}
