import { motion } from 'framer-motion';

interface ShimmerCardProps {
  index?: number;
}

export function ShimmerCard({ index = 0 }: ShimmerCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: index * 0.05 }}
      className="flex-shrink-0 w-[180px]"
    >
      <div className="relative aspect-[2/3] rounded-lg overflow-hidden bg-gray-800">
        {/* Shimmer effect */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-gray-800 via-gray-700 to-gray-800"
          animate={{
            x: ['-100%', '100%'],
          }}
          transition={{
            repeat: Infinity,
            duration: 1.5,
            ease: 'linear',
          }}
        />
      </div>
    </motion.div>
  );
}

interface ShimmerRowProps {
  count?: number;
  title?: string;
}

export function ShimmerRow({ count = 6, title = 'Loading...' }: ShimmerRowProps) {
  return (
    <div className="py-4">
      <div className="h-8 w-48 bg-gray-800 rounded mb-4 mx-4 md:mx-12 animate-pulse" />
      <div className="flex gap-4 px-4 md:px-12">
        {Array.from({ length: count }).map((_, i) => (
          <ShimmerCard key={i} index={i} />
        ))}
      </div>
    </div>
  );
}

export function ShimmerBanner() {
  return (
    <div className="relative h-[70vh] w-full overflow-hidden bg-gray-900">
      {/* Background shimmer */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900"
        animate={{
          x: ['-100%', '100%'],
        }}
        transition={{
          repeat: Infinity,
          duration: 2,
          ease: 'linear',
        }}
      />
      
      {/* Content shimmer */}
      <div className="absolute bottom-0 left-0 right-0 px-4 md:px-12 pb-20">
        <div className="max-w-2xl space-y-4">
          <div className="h-16 w-3/4 bg-gray-800 rounded animate-pulse" />
          <div className="h-4 w-1/2 bg-gray-800 rounded animate-pulse" />
          <div className="h-4 w-2/3 bg-gray-800 rounded animate-pulse" />
          <div className="flex gap-4 pt-4">
            <div className="h-12 w-32 bg-gray-800 rounded animate-pulse" />
            <div className="h-12 w-32 bg-gray-800 rounded animate-pulse" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function ShimmerModal() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80">
      <div className="bg-[#181818] rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Hero shimmer */}
        <div className="relative h-[400px] bg-gray-800 overflow-hidden">
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-gray-800 via-gray-700 to-gray-800"
            animate={{ x: ['-100%', '100%'] }}
            transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }}
          />
        </div>
        
        {/* Content shimmer */}
        <div className="p-8 space-y-4">
          <div className="h-8 w-3/4 bg-gray-800 rounded animate-pulse" />
          <div className="h-4 w-1/2 bg-gray-800 rounded animate-pulse" />
          <div className="h-4 w-full bg-gray-800 rounded animate-pulse" />
          <div className="h-4 w-5/6 bg-gray-800 rounded animate-pulse" />
        </div>
      </div>
    </div>
  );
}
