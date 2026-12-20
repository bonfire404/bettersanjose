import { cn } from '@/lib/utils';

interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      aria-hidden='true'
      className={cn(
        'bg-kapwa-bg-active/80 animate-pulse rounded-md',
        className
      )}
    />
  );
}

export function CardSkeleton() {
  return (
    <div
      aria-hidden='true'
      className='border-kapwa-border-weak bg-kapwa-bg-surface animate-pulse rounded-xl border p-6'
    >
      <div className='mb-6 flex items-start justify-between'>
        <div className='bg-kapwa-bg-active h-12 w-12 rounded-lg' />
        <div className='bg-kapwa-bg-active h-4 w-4 rounded-full' />
      </div>
      <div className='bg-kapwa-bg-active mb-2 h-5 w-3/4 rounded' />
      <div className='bg-kapwa-bg-hover h-3 w-1/2 rounded' />
    </div>
  );
}

export function DirectoryGridSkeleton() {
  return (
    <div
      role='status'
      aria-label='Loading content'
      className='grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3'
    >
      {[...Array(6)].map((_, i) => (
        <CardSkeleton key={i} />
      ))}
    </div>
  );
}

export function ListSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div
      role='status'
      aria-label='Loading list'
      className='space-y-3 py-2'
    >
      {[...Array(rows)].map((_, i) => (
        <div
          key={i}
          className='border-kapwa-border-weak bg-kapwa-bg-surface flex items-center justify-between gap-4 rounded-xl border p-4'
        >
          <div className='min-w-0 flex-1 space-y-2'>
            <Skeleton className='h-4 w-2/3' />
            <Skeleton className='bg-kapwa-bg-hover h-3 w-1/2' />
          </div>
          <Skeleton className='h-8 w-20 shrink-0 rounded-lg' />
        </div>
      ))}
    </div>
  );
}

export function WeatherWidgetSkeleton() {
  return (
    <div role='status' aria-label='Loading weather' className='space-y-5'>
      <div className='flex items-center gap-4'>
        <Skeleton className='h-14 w-14 shrink-0 rounded-full' />
        <div className='flex-1 space-y-2'>
          <Skeleton className='h-10 w-24 rounded-lg' />
          <Skeleton className='bg-kapwa-bg-hover h-4 w-32' />
          <Skeleton className='bg-kapwa-bg-hover h-3 w-44' />
        </div>
      </div>
      <div className='bg-kapwa-bg-surface-raised flex justify-center gap-8 rounded-xl py-3'>
        <Skeleton className='h-4 w-14' />
        <Skeleton className='h-4 w-16' />
      </div>
      <div className='grid grid-cols-4 gap-2'>
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            className='bg-kapwa-bg-hover/60 flex flex-col items-center gap-2 rounded-xl p-3'
          >
            <Skeleton className='h-6 w-6 rounded-full' />
            <Skeleton className='h-4 w-8' />
            <Skeleton className='bg-kapwa-bg-hover h-3 w-10' />
          </div>
        ))}
      </div>
    </div>
  );
}

export function TickerSkeleton() {
  return (
    <div
      role='status'
      aria-label='Loading live ticker'
      className='bg-kapwa-blue-950 py-1.5'
    >
      <div className='container mx-auto flex items-center justify-end gap-4 px-4'>
        <div className='h-5 w-24 animate-pulse rounded bg-white/15' />
        <div className='h-4 w-px bg-white/20' />
        <div className='h-5 w-28 animate-pulse rounded bg-white/15' />
      </div>
    </div>
  );
}

export function InlineSkeleton({ className }: SkeletonProps) {
  return (
    <span
      aria-hidden='true'
      className={cn(
        'bg-kapwa-bg-active/80 inline-block h-4 w-12 animate-pulse rounded align-middle',
        className
      )}
    />
  );
}

interface PageLoadingStateProps {
  message?: string;
}

export function PageLoadingState({
  message = 'Loading content',
}: PageLoadingStateProps) {
  return (
    <div
      role='status'
      aria-label={message}
      className='container mx-auto min-h-[50vh] flex-1 space-y-6 px-4 py-8 md:py-12'
    >
      <div className='space-y-3'>
        <Skeleton className='h-8 w-64 max-w-[80%] rounded-lg' />
        <Skeleton className='bg-kapwa-bg-hover h-4 w-96 max-w-full' />
      </div>
      <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'>
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
      </div>
      <div className='space-y-3 pt-2'>
        <Skeleton className='h-4 w-full' />
        <Skeleton className='h-4 w-5/6' />
        <Skeleton className='h-4 w-2/3' />
      </div>
      <span className='sr-only'>{message}</span>
    </div>
  );
}
