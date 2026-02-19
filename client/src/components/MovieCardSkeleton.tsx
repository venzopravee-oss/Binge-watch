import { motion } from 'framer-motion';

interface MovieCardSkeletonProps {
  index?: number;
}

export default function MovieCardSkeleton({ index = 0 }: MovieCardSkeletonProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className="relative flex-shrink-0 w-[160px] md:w-[200px] lg:w-[240px]"
    >
      {/* Card Container with 2:3 Aspect Ratio */}
      <div className="relative aspect-[2/3] rounded-md overflow-hidden bg-[#1f1f1f]">
        {/* Shimmer Effect */}
        <div className="absolute inset-0 overflow-hidden">
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent"
            animate={{
              x: ['-100%', '100%'],
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: 'linear',
            }}
          />
        </div>

        {/* Placeholder Content */}
        <div className="absolute bottom-0 left-0 right-0 p-3 space-y-2">
          <div className="h-4 bg-white/10 rounded w-3/4" />
          <div className="h-3 bg-white/5 rounded w-1/2" />
        </div>
      </div>
    </motion.div>
  );
}

export function MovieGridSkeleton({ count = 12 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">
      {Array.from({ length: count }).map((_, index) => (
        <MovieCardSkeleton key={index} index={index} />
      ))}
    </div>
  );
}
