'use client';

import { Button, Surface } from '@heroui/react';
import type React from 'react';
import { useState } from 'react';

export interface AIChatOverlayProps {
  initialMessage?: string;
  botName?: string;
}

export const AIChatOverlay: React.FC<AIChatOverlayProps> = ({
  initialMessage = 'Hello! I am the Multisoft Intelligence assistant. How can I help you scale today?',
  botName = 'Multisoft AI',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{ role: 'bot' | 'user'; text: string }[]>([
    { role: 'bot', text: initialMessage },
  ]);
  const [input, setInput] = useState('');

  return (
    <div className="fixed bottom-6 right-6 z-[100]">
      {!isOpen ? (
        <Button
          variant="primary"
          className="size-16 rounded-full shadow-2xl transition-transform hover:scale-110 active:scale-95 text-3xl"
          onPress={() => setIsOpen(true)}
        >
          🤖
        </Button>
      ) : (
        <Surface
          className="flex h-[500px] w-[380px] flex-col overflow-hidden rounded-[2rem] shadow-[0_32px_64px_-12px_rgba(0,0,0,0.5)] bg-background ring-1 ring-divider animate-slide-up"
          variant="secondary"
        >
          <div className="flex items-center justify-between border-b border-divider bg-accent px-6 py-4 text-white">
            <div className="flex items-center gap-3">
              <span className="size-8 rounded-full bg-white/20 flex items-center justify-center text-lg">
                🤖
              </span>
              <span className="font-black uppercase tracking-widest text-sm">{botName}</span>
            </div>
            <Button
              variant="ghost"
              className="size-8 p-0 text-white hover:bg-white/10"
              onPress={() => setIsOpen(false)}
            >
              ✕
            </Button>
          </div>

          <div className="flex-grow overflow-y-auto p-6 space-y-4">
            {messages.map((msg, i) => (
              <div
                // biome-ignore lint/suspicious/noArrayIndexKey: messages are transient
                key={i}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm font-medium ${
                    msg.role === 'user'
                      ? 'bg-accent text-white rounded-br-none'
                      : 'bg-foreground/5 text-foreground rounded-bl-none'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-divider p-4 bg-surface/30">
            <div className="flex gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask Multisoft AI..."
                className="flex-grow bg-foreground/5 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-accent"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && input.trim()) {
                    setMessages([...messages, { role: 'user', text: input }]);
                    setInput('');
                  }
                }}
              />
              <Button
                variant="primary"
                className="size-10 p-0 rounded-xl"
                onPress={() => {
                  if (input.trim()) {
                    setMessages([...messages, { role: 'user', text: input }]);
                    setInput('');
                  }
                }}
              >
                ➔
              </Button>
            </div>
          </div>
        </Surface>
      )}
    </div>
  );
};
