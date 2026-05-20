'use client';

import { Button, Form, Label, Link, Surface, TextField } from '@heroui/react';
import type React from 'react';
import { useState } from 'react';

export interface CheckoutFlowProps {
  items: { id: string; name: string; price: number; quantity: number }[];
}

export const CheckoutFlow: React.FC<CheckoutFlowProps> = ({ items }) => {
  const [step, setStep] = useState(1);
  const total = items.reduce((acc, item) => acc + item.price * item.quantity, 0);

  return (
    <div className="mx-auto max-w-7xl px-6 py-24">
      <div className="mb-16 flex items-center justify-between">
        <h1 className="text-5xl font-black tracking-tighter md:text-7xl">Procurement Portal</h1>
        <div className="flex items-center gap-4">
          <div
            className={`size-4 rounded-full ${step >= 1 ? 'bg-primary shadow-[0_0_15px_rgba(var(--color-primary-rgb),0.5)]' : 'bg-surface-variant'}`}
          />
          <div className="h-0.5 w-12 bg-divider" />
          <div
            className={`size-4 rounded-full ${step >= 2 ? 'bg-primary shadow-[0_0_15px_rgba(var(--color-primary-rgb),0.5)]' : 'bg-surface-variant'}`}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-16 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Form validationBehavior="native" className="space-y-12">
            {step === 1 ? (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <h2 className="text-3xl font-black uppercase tracking-tight">
                  Delivery Coordinates
                </h2>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <TextField name="firstName" isRequired className="w-full">
                    <Label className="text-xs font-black uppercase tracking-widest opacity-40">
                      First Name
                    </Label>
                  </TextField>
                  <TextField name="lastName" isRequired className="w-full">
                    <Label className="text-xs font-black uppercase tracking-widest opacity-40">
                      Last Name
                    </Label>
                  </TextField>
                  <TextField name="email" type="email" isRequired className="md:col-span-2 w-full">
                    <Label className="text-xs font-black uppercase tracking-widest opacity-40">
                      Enterprise Email
                    </Label>
                  </TextField>
                  <TextField name="address" isRequired className="md:col-span-2 w-full">
                    <Label className="text-xs font-black uppercase tracking-widest opacity-40">
                      Operational Headquarters
                    </Label>
                  </TextField>
                </div>
                <Button
                  variant="primary"
                  className="w-full py-8 text-xl font-black uppercase tracking-widest shadow-2xl"
                  onPress={() => setStep(2)}
                >
                  Continue to Authorization
                </Button>
              </div>
            ) : (
              <div className="text-center py-12 animate-in fade-in zoom-in-95 duration-500">
                <div className="size-32 rounded-full bg-success/10 text-success flex items-center justify-center text-6xl mx-auto mb-8">
                  ✓
                </div>
                <h2 className="text-4xl font-black mb-4">Identity Verified</h2>
                <p className="text-lg text-foreground/60 mb-10 max-w-md mx-auto">
                  Your fleet procurement has been authorized. A deployment specialist will contact
                  you shortly.
                </p>
                <Link
                  href="/"
                  className="inline-flex h-14 items-center justify-center rounded-xl bg-primary px-12 text-lg font-black uppercase tracking-widest text-white shadow-2xl"
                >
                  Return to Nexus
                </Link>
              </div>
            )}
          </Form>
        </div>

        <div className="lg:col-span-1">
          <Surface
            className="rounded-[3rem] border border-divider bg-surface/30 p-10 shadow-2xl sticky top-24"
            variant="tertiary"
          >
            <h3 className="mb-8 text-2xl font-black uppercase tracking-tighter">Fleet Summary</h3>
            <ul className="mb-8 space-y-4">
              {items.map((item) => (
                <li key={item.id} className="flex justify-between text-sm">
                  <span className="font-bold text-foreground/60">
                    {item.name} <span className="text-secondary">x{item.quantity}</span>
                  </span>
                  <span className="font-black">
                    ${(item.price * item.quantity).toLocaleString()}
                  </span>
                </li>
              ))}
            </ul>
            <div className="border-t border-divider pt-6 flex items-center justify-between">
              <span className="text-sm font-black uppercase tracking-widest opacity-40">
                Total Value
              </span>
              <span className="text-3xl font-black text-primary">${total.toLocaleString()}</span>
            </div>
          </Surface>
        </div>
      </div>
    </div>
  );
};
