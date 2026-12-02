'use client';

import { useEffect, useRef } from 'react';
import { trackEvent } from '@/lib/analytics';

interface BlogViewTrackerProps {
  itemId: string | number;
  itemTitle: string;
  brand?: string | null;
  path: string;
}

export default function BlogViewTracker({
  itemId,
  itemTitle,
  brand,
  path,
}: BlogViewTrackerProps) {
  const sentRef = useRef(false);

  useEffect(() => {
    if (sentRef.current) return;
    sentRef.current = true;
    trackEvent({
      eventType: 'blog_view',
      path,
      label: itemTitle,
      section: 'blog',
      itemId,
      itemTitle,
      brand: brand || undefined,
    });
  }, [itemId, itemTitle, brand, path]);

  return null;
}
