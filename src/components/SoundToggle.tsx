import { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

interface SoundToggleProps {
  showLabel?: boolean;
}

export function SoundToggle({ showLabel = false }: SoundToggleProps) {
  const [isMuted, setIsMuted] = useState(() => soundEngine.getMuted());

  useEffect(() => {
    return soundEngine.subscribe(setIsMuted);
  }, []);

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    soundEngine.toggleMute();
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={isMuted ? 'تشغيل الصوت الهادئ' : 'كتم الصوت'}
      title={isMuted ? 'تشغيل الصوت الهادئ' : 'كتم الصوت'}
      className="inline-flex items-center gap-1.5 px-2 py-1 text-xs font-medium text-[#CBBAC2] transition-colors hover:text-[#FAF3F5] cursor-pointer"
    >
      {isMuted ? (
        <VolumeX className="h-4 w-4 text-[#CBBAC2]" aria-hidden="true" />
      ) : (
        <Volume2 className="h-4 w-4 text-[#EDD194]" aria-hidden="true" />
      )}
      {showLabel && <span>{isMuted ? 'الصوت مكتوم' : 'نغمة هادئة'}</span>}
    </button>
  );
}
