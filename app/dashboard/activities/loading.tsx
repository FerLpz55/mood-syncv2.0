export default function ActivitiesLoading() {
  return (
    <div className="flex items-center justify-center py-20">
      <div className="flex flex-col items-center gap-3">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-violet-200 border-t-violet-600" />
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Cargando...
        </p>
      </div>
    </div>
  );
}
