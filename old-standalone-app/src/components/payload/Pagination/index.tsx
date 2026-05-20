'use client';
import { Button } from '@heroui/react';
import { ChevronLeft, ChevronRight, MoreHorizontal } from 'lucide-react';
import { useRouter } from 'next/navigation';
import type React from 'react';
import { cn } from '@/utilities/ui';

export const Pagination: React.FC<{
  className?: string;
  page: number;
  totalPages: number;
}> = (props) => {
  const router = useRouter();

  const { className, page, totalPages } = props;
  const hasNextPage = page < totalPages;
  const hasPrevPage = page > 1;

  const hasExtraPrevPages = page - 1 > 1;
  const hasExtraNextPages = page + 1 < totalPages;

  const goto = (p: number) => router.push(`/posts/page/${p}`);

  return (
    <div className={cn('my-12 flex items-center justify-center gap-2', className)}>
      <Button
        isIconOnly
        variant="secondary"
        isDisabled={!hasPrevPage}
        onPress={() => goto(page - 1)}
        aria-label="Previous page"
      >
        <ChevronLeft className="h-4 w-4" />
      </Button>

      {hasExtraPrevPages && (
        <Button isIconOnly isDisabled variant="ghost">
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      )}

      {hasPrevPage && (
        <Button isIconOnly variant="secondary" onPress={() => goto(page - 1)}>
          {page - 1}
        </Button>
      )}

      <Button isIconOnly variant="primary" onPress={() => goto(page)}>
        {page}
      </Button>

      {hasNextPage && (
        <Button isIconOnly variant="secondary" onPress={() => goto(page + 1)}>
          {page + 1}
        </Button>
      )}

      {hasExtraNextPages && (
        <Button isIconOnly isDisabled variant="ghost">
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      )}

      <Button
        isIconOnly
        variant="secondary"
        isDisabled={!hasNextPage}
        onPress={() => goto(page + 1)}
        aria-label="Next page"
      >
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  );
};
