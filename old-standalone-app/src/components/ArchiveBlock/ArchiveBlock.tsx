'use client';

import { Button, Input, ListBox, Select } from '@heroui/react';
import type React from 'react';
import { useState } from 'react';
import { ProductCard } from '../ProductCard';

export interface ArchiveBlockProps {
  title: string;
  categories: { id: string; label: string }[];
  items: Record<string, unknown>[];
}

export const ArchiveBlock: React.FC<ArchiveBlockProps> = ({ title, categories, items }) => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredItems = items.filter((item) => {
    const matchesCategory =
      selectedCategory === 'all' || (item.category as string) === selectedCategory;
    const matchesSearch = (item.name as string).toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <section className="mx-auto max-w-7xl px-6 py-24 animate-slide-up">
      <div className="mb-16 flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
        <div>
          <h1 className="mb-4 text-5xl font-black tracking-tighter md:text-7xl">{title}</h1>
          <p className="max-w-xl text-lg text-foreground/40 font-medium">
            Browse our complete collection of enterprise-grade software and specialized hardware
            solutions.
          </p>
        </div>
        <div className="flex w-full flex-col gap-4 sm:flex-row md:w-auto">
          <Input
            placeholder="Search our solutions..."
            className="w-full sm:w-64"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <Select
            placeholder="Filter by Sector"
            className="w-full sm:w-64"
            onChange={(key) => setSelectedCategory(key as string)}
          >
            <Select.Trigger>
              <Select.Value />
              <Select.Indicator />
            </Select.Trigger>
            <Select.Popover>
              <ListBox>
                <ListBox.Item id="all" textValue="All Sectors">
                  All Sectors
                </ListBox.Item>
                {categories.map((cat) => (
                  <ListBox.Item key={cat.id} id={cat.id} textValue={cat.label}>
                    {cat.label}
                  </ListBox.Item>
                ))}
              </ListBox>
            </Select.Popover>
          </Select>
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <div className="flex h-96 flex-col items-center justify-center rounded-[3rem] border border-divider bg-surface/30">
          <span className="text-6xl mb-6 opacity-20">🔍</span>
          <p className="text-xl font-bold text-foreground/40 italic">
            No solutions found for your criteria.
          </p>
          <Button
            variant="primary"
            className="mt-8 font-black uppercase tracking-widest px-8"
            onPress={() => {
              setSearchQuery('');
              setSelectedCategory('all');
            }}
          >
            Clear Filters
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => (
            <ProductCard
              key={item.id as string}
              productId={item.id as string}
              name={item.name as string}
              price={item.price as string}
              image={item.image as string}
              stockStatus={item.stockStatus as 'in-stock' | 'out-of-stock' | 'pre-order'}
            />
          ))}
        </div>
      )}
    </section>
  );
};
