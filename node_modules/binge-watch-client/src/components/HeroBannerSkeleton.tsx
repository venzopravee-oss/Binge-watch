import { motion } from 'framer-motion';

interface HeroBannerSkeletonProps {
  isLoading?: boolean;
}

export default function HeroBannerSkeleton({ isLoading = true }: HeroBannerSkeletonProps) {
  if (!isLoading) return null;

  return (
    <div
      className="relative w-full overflow-hidden bg-[#141414]"
      style={{
        height: '85vh',
        minHeight: '500px',
        marginBottom: '60px',
      }}
    >
      {/* Shimmer Background */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-[#1f1f1f] via-[#2a2a2a] to-[#1f1f1f]"
          animate={{
            x: ['-100%', '100%'],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'linear',
          }}
          style={{
            backgroundSize: '200% 100%',
          }}
        />
      </div>

      {/* Content Skeleton */}
      <div className="absolute bottom-0 left-0 right-0 p-8 md:p-16 z-10">
        <div className="max-w-2xl space-y-4">
          {/* Title Skeleton */}
          <div className="h-12 bg-white/10 rounded w-3/4" />
          
          {/* Meta Info Skeleton */}
          <div className="flex gap-4">
            <div className="h-6 bg-white/10 rounded w-20" />
            <div className="h-6 bg-white/10 rounded w-16" />
            <div className="h-6 bg-white/10 rounded w-24" />
          </div>

          {/* Description Skeleton */}
          <div className="space-y-2">
            <div className="h-4 bg-white/10 rounded w-full" />
            <div className="h-4 bg-white/10 rounded w-5/6" />
            <div className="h-4 bg-white/10 rounded w-4/6" />
          </div>

          {/* Buttons Skeleton */}
          <div className="flex gap-4 pt-4">
            <div className="h-12 bg-white/10 rounded w-32" />
            <div className="h-12 bg-white/10 rounded w-32" />
          </div>
        </div>
      </div>
    </div>
  );
}
