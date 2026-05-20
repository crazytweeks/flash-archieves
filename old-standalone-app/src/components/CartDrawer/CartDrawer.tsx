'use client';

import { Button, Link, Surface } from '@heroui/react';
import Image from 'next/image';
import type React from 'react';

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
}

export interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity?: (id: string, q: number) => void;
  onRemove?: (id: string) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onRemove,
}) => {
  if (!isOpen) return null;

  const total = items.reduce((acc, item) => acc + item.price * item.quantity, 0);

  return (
    <div className="fixed inset-0 z-[100] flex justify-end">
      <button
        type="button"
        aria-label="Close drawer"
        className="absolute inset-0 bg-black/60 backdrop-blur-sm cursor-default border-none outline-none"
        onClick={onClose}
      />

      <Surface
        className="relative h-full w-full max-w-md flex flex-col bg-background p-0 shadow-2xl animate-slide-left"
        variant="default"
      >
        <div className="flex items-center justify-between border-b border-divider p-8">
          <h2 className="text-3xl font-black uppercase tracking-tighter">Your Fleet</h2>
          <Button variant="ghost" className="size-10 p-0 text-2xl" onPress={onClose}>
            ✕
          </Button>
        </div>

        <div className="flex-grow overflow-y-auto p-8">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <span className="text-6xl mb-6 opacity-20">🛒</span>
              <p className="text-xl font-bold text-foreground/40 italic">Your fleet is empty.</p>
              <Button
                variant="primary"
                className="mt-8 font-black uppercase tracking-widest px-8"
                onPress={onClose}
              >
                Start Procuring
              </Button>
            </div>
          ) : (
            <ul className="space-y-8">
              {items.map((item) => (
                <li key={item.id} className="flex gap-6 group">
                  <div className="relative size-24 overflow-hidden rounded-2xl bg-surface-variant ring-1 ring-divider shrink-0">
                    {item.image ? (
                      <Image src={item.image} alt={item.name} fill className="object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-4xl">📦</div>
                    )}
                  </div>
                  <div className="flex flex-grow flex-col justify-between py-1">
                    <div>
                      <h3 className="font-black text-foreground group-hover:text-accent transition-colors">
                        {item.name}
                      </h3>
                      <p className="text-lg font-bold text-accent">
                        ${item.price.toLocaleString()}
                      </p>
                    </div>
                    <div className="flex items-center justify-between mt-4">
                      <div className="flex items-center gap-4 bg-foreground/5 rounded-lg px-3 py-1">
                        <button
                          type="button"
                          className="text-xl font-black hover:text-accent"
                          onClick={() =>
                            onUpdateQuantity?.(item.id, Math.max(1, item.quantity - 1))
                          }
                        >
                          −
                        </button>
                        <span className="font-bold w-4 text-center">{item.quantity}</span>
                        <button
                          type="button"
                          className="text-xl font-black hover:text-accent"
                          onClick={() => onUpdateQuantity?.(item.id, item.quantity + 1)}
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        className="text-xs font-black uppercase tracking-widest text-danger hover:underline"
                        onClick={() => onRemove?.(item.id)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-divider p-8 bg-surface/30">
            <div className="flex items-center justify-between mb-8">
              <span className="text-sm font-black uppercase tracking-widest text-foreground/40">
                Total Procurement Value
              </span>
              <span className="text-3xl font-black text-accent">${total.toLocaleString()}</span>
            </div>
            <Link
              href="/checkout"
              className="inline-flex h-16 w-full items-center justify-center rounded-2xl bg-primary px-8 text-xl font-black uppercase tracking-widest text-white shadow-2xl"
            >
              Finalize Order
            </Link>
          </div>
        )}
      </Surface>
    </div>
  );
};
