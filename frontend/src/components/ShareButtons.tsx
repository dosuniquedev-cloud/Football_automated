import { motion } from 'framer-motion';
import { useMatchStore } from '../store';

interface ShareButtonsProps {
  matchId: string;
  matchName: string;
}

export default function ShareButtons({ matchId, matchName }: ShareButtonsProps) {
  const { shareMatch } = useMatchStore();

  const handleShare = async (platform: string, e: React.MouseEvent) => {
    e.stopPropagation();
    await shareMatch(matchId, platform, matchName);
  };

  return (
    <div className="flex gap-2">
      {/* WhatsApp */}
      <motion.button
        whileHover={{ scale: 1.15 }}
        whileTap={{ scale: 0.85 }}
        onClick={(e) => handleShare('whatsapp', e)}
        className="group relative w-9 h-9 rounded-full bg-[#25D366]/20 border border-[#25D366]/40 flex items-center justify-center overflow-hidden transition-all hover:bg-[#25D366]/40 hover:shadow-[0_0_16px_rgba(37,211,102,0.4)]"
        title="Share to WhatsApp"
      >
        <motion.span
          className="absolute inset-0 rounded-full bg-[#25D366]/20"
          initial={{ scale: 0, opacity: 1 }}
          whileTap={{ scale: 2.5, opacity: 0 }}
          transition={{ duration: 0.4 }}
        />
        <svg className="w-4 h-4 text-[#25D366]" viewBox="0 0 24 24" fill="currentColor">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347"/>
        </svg>
      </motion.button>

      {/* Facebook */}
      <motion.button
        whileHover={{ scale: 1.15 }}
        whileTap={{ scale: 0.85 }}
        onClick={(e) => handleShare('facebook', e)}
        className="group relative w-9 h-9 rounded-full bg-[#1877F2]/20 border border-[#1877F2]/40 flex items-center justify-center overflow-hidden transition-all hover:bg-[#1877F2]/40 hover:shadow-[0_0_16px_rgba(24,119,242,0.4)]"
        title="Share to Facebook"
      >
        <motion.span
          className="absolute inset-0 rounded-full bg-[#1877F2]/20"
          initial={{ scale: 0, opacity: 1 }}
          whileTap={{ scale: 2.5, opacity: 0 }}
          transition={{ duration: 0.4 }}
        />
        <svg className="w-4 h-4 text-[#1877F2]" viewBox="0 0 24 24" fill="currentColor">
          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
        </svg>
      </motion.button>
    </div>
  );
}
