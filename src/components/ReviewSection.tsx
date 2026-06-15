import { useState } from 'react';
import { useReviews } from '@/hooks/useReviews';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { MessageSquare, Trash2, User, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ReviewSectionProps {
  mediaId: number;
  mediaType: 'movie' | 'tv';
  className?: string;
}

const ReviewSection = ({ mediaId, mediaType, className }: ReviewSectionProps) => {
  const { reviews, isLoading, addReview, deleteReview } = useReviews(mediaId, mediaType);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    setIsSubmitting(true);
    const success = await addReview(title, content);
    if (success) {
      setTitle('');
      setContent('');
      setShowForm(false);
    }
    setIsSubmitting(false);
  };

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <div className={cn('space-y-6', className)}>
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-display tracking-wide text-foreground flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-primary" />
          Reviews ({reviews.length})
        </h3>
        {!showForm && (
          <Button onClick={() => setShowForm(true)} variant="outline" size="sm" className="border-primary/30 text-primary hover:bg-primary/10">
            Write a Review
          </Button>
        )}
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="p-4 rounded-xl bg-secondary/30 border border-border/50 space-y-4">
          <Input placeholder="Review title" value={title} onChange={(e) => setTitle(e.target.value)} className="bg-background/50 border-border/50" maxLength={100} />
          <Textarea placeholder="Share your thoughts..." value={content} onChange={(e) => setContent(e.target.value)} className="bg-background/50 border-border/50 min-h-[100px]" maxLength={1000} />
          <div className="flex items-center gap-2 justify-end">
            <Button type="button" variant="ghost" onClick={() => { setShowForm(false); setTitle(''); setContent(''); }}>Cancel</Button>
            <Button type="submit" disabled={isSubmitting || !title.trim() || !content.trim()} className="bg-primary hover:bg-primary/90">
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Submit Review'}
            </Button>
          </div>
        </form>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center py-8"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
      ) : reviews.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          <MessageSquare className="w-10 h-10 mx-auto mb-2 opacity-30" />
          <p>No reviews yet. Be the first to review!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <div key={review.id} className="p-4 rounded-xl bg-secondary/20 border border-border/30 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center"><User className="w-4 h-4 text-primary" /></div>
                  <div>
                    <p className="font-medium text-foreground">{review.displayName}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(review.createdAt)}</p>
                  </div>
                </div>
                {review.isOwn && (
                  <Button variant="ghost" size="icon" onClick={() => deleteReview(review.id)} className="text-muted-foreground hover:text-destructive">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                )}
              </div>
              <h4 className="font-semibold text-foreground">{review.title}</h4>
              <p className="text-foreground/80 text-sm leading-relaxed">{review.content}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ReviewSection;
