import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Copy, Check, Link2, Mail } from 'lucide-react';
import { toast } from 'sonner';

interface ShareModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  mediaType: 'movie' | 'tv';
  mediaId: number;
}

const ShareModal = ({ open, onOpenChange, title, mediaType, mediaId }: ShareModalProps) => {
  const [copied, setCopied] = useState(false);

  const shareUrl = `${window.location.origin}/${mediaType}/${mediaId}`;
  const shareText = `Check out "${title}" on Streamflix!`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast.success('Link copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Failed to copy link');
    }
  };

  const shareToTwitter = () => {
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`;
    window.open(url, '_blank', 'width=600,height=400');
  };

  const shareToFacebook = () => {
    const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
    window.open(url, '_blank', 'width=600,height=400');
  };

  const shareToWhatsApp = () => {
    const url = `https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`;
    window.open(url, '_blank');
  };

  const shareToEmail = () => {
    const url = `mailto:?subject=${encodeURIComponent(`Check out: ${title}`)}&body=${encodeURIComponent(`${shareText}\n\n${shareUrl}`)}`;
    window.location.href = url;
  };

  const socialPlatforms = [
    {
      name: 'Twitter',
      icon: (
        <svg viewBox="0 0 24 24" className="w-5 h-5 sm:w-6 sm:h-6 fill-current">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      ),
      color: 'hover:bg-white/10 hover:border-white/40',
      textColor: 'group-hover:text-white',
      bgColor: 'bg-black',
      onClick: shareToTwitter,
    },
    {
      name: 'Facebook',
      icon: (
        <svg viewBox="0 0 24 24" className="w-5 h-5 sm:w-6 sm:h-6 fill-current">
          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
        </svg>
      ),
      color: 'hover:bg-[#1877F2]/20 hover:border-[#1877F2]/50',
      textColor: 'group-hover:text-[#1877F2]',
      bgColor: 'bg-[#1877F2]',
      onClick: shareToFacebook,
    },
    {
      name: 'WhatsApp',
      icon: (
        <svg viewBox="0 0 24 24" className="w-5 h-5 sm:w-6 sm:h-6 fill-current">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
        </svg>
      ),
      color: 'hover:bg-[#25D366]/20 hover:border-[#25D366]/50',
      textColor: 'group-hover:text-[#25D366]',
      bgColor: 'bg-[#25D366]',
      onClick: shareToWhatsApp,
    },
    {
      name: 'Email',
      icon: <Mail className="w-5 h-5 sm:w-6 sm:h-6" />,
      color: 'hover:bg-amber-500/20 hover:border-amber-500/50',
      textColor: 'group-hover:text-amber-500',
      bgColor: 'bg-amber-500',
      onClick: shareToEmail,
    },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-black/90 border-white/10 backdrop-blur-2xl max-w-[calc(100vw-2rem)] sm:max-w-md mx-auto rounded-2xl sm:rounded-3xl p-0 overflow-hidden data-[state=open]:animate-scale-in data-[state=closed]:animate-scale-out">
        {/* Gradient accent */}
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-400/50 to-transparent" />
        
        <div className="p-5 sm:p-6 lg:p-8">
          <DialogHeader className="pb-4 sm:pb-6">
            <DialogTitle className="font-display text-lg sm:text-xl lg:text-2xl tracking-wide text-white text-center">
              Share
            </DialogTitle>
            <p className="text-white/50 text-xs sm:text-sm text-center mt-1 line-clamp-1">"{title}"</p>
          </DialogHeader>

          <div className="space-y-5 sm:space-y-6">
            {/* Social Share Buttons - Grid Layout */}
            <div className="grid grid-cols-4 gap-3 sm:gap-4">
              {socialPlatforms.map((platform, index) => (
                <button
                  key={platform.name}
                  onClick={platform.onClick}
                  className="group flex flex-col items-center gap-2 sm:gap-3 opacity-0 animate-fade-in"
                  style={{ animationDelay: `${index * 0.05}s`, animationFillMode: 'forwards' }}
                >
                  <div className={`w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 rounded-2xl sm:rounded-xl flex items-center justify-center bg-white/5 border border-white/10 ${platform.color} transition-all duration-300 group-hover:scale-110 group-active:scale-95`}>
                    <span className={`text-white/70 ${platform.textColor} transition-colors duration-300`}>
                      {platform.icon}
                    </span>
                  </div>
                  <span className="text-[10px] sm:text-xs text-white/50 group-hover:text-white/80 transition-colors duration-300">
                    {platform.name}
                  </span>
                </button>
              ))}
            </div>

            {/* Divider */}
            <div className="flex items-center gap-3 opacity-0 animate-fade-in" style={{ animationDelay: '0.2s', animationFillMode: 'forwards' }}>
              <div className="flex-1 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
              <span className="text-xs text-white/30 uppercase tracking-wider">or copy link</span>
              <div className="flex-1 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
            </div>

            {/* Copy Link */}
            <div className="opacity-0 animate-fade-in" style={{ animationDelay: '0.25s', animationFillMode: 'forwards' }}>
              <div className="flex gap-2 sm:gap-3 items-center p-2 sm:p-3 rounded-xl sm:rounded-2xl bg-white/5 border border-white/10">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                  <Link2 className="w-4 h-4 sm:w-5 sm:h-5 text-white/50" />
                </div>
                <Input
                  value={shareUrl}
                  readOnly
                  className="flex-1 bg-transparent border-0 text-xs sm:text-sm text-white/70 focus-visible:ring-0 focus-visible:ring-offset-0 p-0 h-auto truncate"
                />
                <Button
                  onClick={handleCopy}
                  size="sm"
                  className={`shrink-0 h-8 sm:h-10 px-3 sm:px-4 rounded-lg sm:rounded-xl transition-all duration-300 ${
                    copied 
                      ? 'bg-green-500 hover:bg-green-500 text-white' 
                      : 'bg-white/10 hover:bg-white/20 text-white border-0'
                  }`}
                >
                  {copied ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <>
                      <Copy className="w-4 h-4 sm:mr-2" />
                      <span className="hidden sm:inline text-xs">Copy</span>
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ShareModal;
