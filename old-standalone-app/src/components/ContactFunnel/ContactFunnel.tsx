'use client';

import {
  Button,
  Card,
  Input,
  Label,
  ListBox,
  Select,
  Spinner,
  TextArea,
  TextField, toast
} from '@heroui/react';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';

type InquiryType =
  | 'repair'
  | 'pickup'
  | 'purchase'
  | 'spares'
  | 'business'
  | 'data'
  | 'upgrade'
  | 'general';

export const ContactFunnel: React.FC = () => {
  const searchParams = useSearchParams();
  const [inquiryType, setInquiryType] = useState<InquiryType>('general');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const type = searchParams.get('type') as InquiryType;
    if (
      type &&
      ['repair', 'pickup', 'purchase', 'spares', 'business', 'data', 'upgrade', 'general'].includes(
        type
      )
    ) {
      setInquiryType(type);
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());

    // Separate base fields from details
    const baseFields = ['name', 'phone', 'email', 'message', 'inquiryType'];
    const details: Record<string, string> = {};

    Object.keys(data).forEach((key) => {
      if (!baseFields.includes(key)) {
        details[key] = data[key] as string;
      }
    });

    try {
      const response = await fetch('/api/contact-leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: data.name,
          phone: data.phone,
          email: data.email,
          message: data.message,
          inquiryType,
          details,
          sourcePage: window.location.pathname,
        }),
      });

      if (response.ok) {
        setSubmitted(true);
        toast('Thank you! Your request has been received.', {
          variant: "success"
        });
      } else {
        toast('Something went wrong. Please try again.', {
          variant: "danger"
        });
      }
    } catch (_error) {
      toast('Failed to send message.', {
        variant: "danger"
      });
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <Card className="max-w-2xl mx-auto p-12 text-center bg-surface/50 backdrop-blur-xl border border-divider shadow-2xl rounded-[3rem]">
        <Card.Content>
          <div className="text-6xl mb-6">🚀</div>
          <h2 className="text-4xl font-black uppercase tracking-tighter mb-4">Request Received!</h2>
          <p className="text-xl text-foreground/60 leading-relaxed mb-8">
            Our team will contact you shortly on the provided phone number.
          </p>
          <Button
            variant="primary"
            className="px-12 py-6 text-lg font-black uppercase shadow-xl"
            onPress={() => setSubmitted(false)}
          >
            Send Another Request
          </Button>
        </Card.Content>
      </Card>
    );
  }

  const inquiryOptions = [
    { id: 'repair', label: 'Laptop Repair / Service' },
    { id: 'pickup', label: 'Pickup & Drop Booking' },
    { id: 'purchase', label: 'Refurbished Laptop Purchase' },
    { id: 'spares', label: 'Spare Parts / Accessories' },
    { id: 'business', label: 'Business & Bulk IT Support' },
    { id: 'data', label: 'Data Recovery' },
    { id: 'upgrade', label: 'Component Upgrade' },
    { id: 'general', label: 'General Enquiry' },
  ];

  return (
    <Card className="max-w-3xl mx-auto bg-surface/30 backdrop-blur-xl border border-white/10 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.5)] rounded-[3.5rem] overflow-hidden">
      <Card.Content className="p-8 md:p-12">
        <form onSubmit={handleSubmit} className="flex flex-col gap-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Select
              className="w-full"
              selectedKey={inquiryType}
              onSelectionChange={(key) => setInquiryType(key as string as InquiryType)}
              name="inquiryType"
              isRequired
            >
              <Label className="text-sm font-black uppercase tracking-widest text-accent mb-2">
                Inquiry Type
              </Label>
              <Select.Trigger className="rounded-2xl h-16 border-white/10 bg-black/20 px-4">
                <Select.Value />
                <Select.Indicator />
              </Select.Trigger>
              <Select.Popover>
                <ListBox items={inquiryOptions}>
                  {(item) => (
                    <ListBox.Item id={item.id} textValue={item.label}>
                      {item.label}
                      <ListBox.ItemIndicator />
                    </ListBox.Item>
                  )}
                </ListBox>
              </Select.Popover>
            </Select>

            <TextField name="phone" isRequired className="w-full">
              <Label className="text-sm font-black uppercase tracking-widest text-accent mb-2">
                Phone Number
              </Label>
              <Input
                placeholder="Enter your contact number"
                className="rounded-2xl h-16 border-white/10 bg-black/20"
              />
            </TextField>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <TextField name="name" isRequired className="w-full">
              <Label className="text-sm font-black uppercase tracking-widest text-accent mb-2">
                Full Name
              </Label>
              <Input
                placeholder="Your Name"
                className="rounded-2xl h-16 border-white/10 bg-black/20"
              />
            </TextField>
            <TextField name="email" type="email" className="w-full">
              <Label className="text-sm font-black uppercase tracking-widest text-accent mb-2">
                Email (Optional)
              </Label>
              <Input
                placeholder="Your Email"
                className="rounded-2xl h-16 border-white/10 bg-black/20"
              />
            </TextField>
          </div>

          {/* Conditional Fields */}
          <div className="p-8 rounded-[2rem] bg-black/20 border border-white/5 animate-fade-in">
            <h3 className="text-sm font-black uppercase tracking-widest text-accent mb-6">
              Additional Details
            </h3>

            {(inquiryType === 'repair' || inquiryType === 'pickup') && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Select name="deviceBrand" className="w-full">
                  <Label className="text-xs mb-1">Device Brand</Label>
                  <Select.Trigger className="rounded-xl h-12 bg-black/20 px-3">
                    <Select.Value />
                    <Select.Indicator />
                  </Select.Trigger>
                  <Select.Popover>
                    <ListBox>
                      <ListBox.Item id="dell">Dell</ListBox.Item>
                      <ListBox.Item id="hp">HP</ListBox.Item>
                      <ListBox.Item id="lenovo">Lenovo</ListBox.Item>
                      <ListBox.Item id="apple">Apple (MacBook)</ListBox.Item>
                      <ListBox.Item id="acer">Acer</ListBox.Item>
                      <ListBox.Item id="asus">Asus</ListBox.Item>
                      <ListBox.Item id="other">Other</ListBox.Item>
                    </ListBox>
                  </Select.Popover>
                </Select>
                <TextField name="deviceModel" className="w-full">
                  <Label className="text-xs mb-1">Device Model</Label>
                  <Input
                    placeholder="e.g. Latitude E7470"
                    className="rounded-xl h-12 bg-black/20"
                  />
                </TextField>
                <Select name="issueType" className="w-full">
                  <Label className="text-xs mb-1">Issue Type</Label>
                  <Select.Trigger className="rounded-xl h-12 bg-black/20 px-3">
                    <Select.Value />
                    <Select.Indicator />
                  </Select.Trigger>
                  <Select.Popover>
                    <ListBox>
                      <ListBox.Item id="no-power">No Power / Not Turning On</ListBox.Item>
                      <ListBox.Item id="display">Display / Screen Issue</ListBox.Item>
                      <ListBox.Item id="heating">Overheating / Fan Noise</ListBox.Item>
                      <ListBox.Item id="slow">Slow Performance / Hanging</ListBox.Item>
                      <ListBox.Item id="liquid">Liquid Spill</ListBox.Item>
                      <ListBox.Item id="keyboard">Keyboard / Mousepad</ListBox.Item>
                      <ListBox.Item id="other">Other Hardware Issue</ListBox.Item>
                    </ListBox>
                  </Select.Popover>
                </Select>
                {inquiryType === 'pickup' && (
                  <TextField name="pickupArea" className="w-full">
                    <Label className="text-xs mb-1">Pickup Area</Label>
                    <Input placeholder="e.g. Jayanagar" className="rounded-xl h-12 bg-black/20" />
                  </TextField>
                )}
              </div>
            )}

            {inquiryType === 'purchase' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Select name="budgetRange" className="w-full">
                  <Label className="text-xs mb-1">Budget Range</Label>
                  <Select.Trigger className="rounded-xl h-12 bg-black/20 px-3">
                    <Select.Value />
                    <Select.Indicator />
                  </Select.Trigger>
                  <Select.Popover>
                    <ListBox>
                      <ListBox.Item id="low">₹15k – ₹25k</ListBox.Item>
                      <ListBox.Item id="mid">₹25k – ₹40k</ListBox.Item>
                      <ListBox.Item id="high">₹40k+</ListBox.Item>
                    </ListBox>
                  </Select.Popover>
                </Select>
                <Select name="intendedUse" className="w-full">
                  <Label className="text-xs mb-1">Intended Use</Label>
                  <Select.Trigger className="rounded-xl h-12 bg-black/20 px-3">
                    <Select.Value />
                    <Select.Indicator />
                  </Select.Trigger>
                  <Select.Popover>
                    <ListBox>
                      <ListBox.Item id="office">Office / Professional</ListBox.Item>
                      <ListBox.Item id="student">Student / Online Classes</ListBox.Item>
                      <ListBox.Item id="design">Graphic Design / Editing</ListBox.Item>
                      <ListBox.Item id="gaming">Gaming</ListBox.Item>
                    </ListBox>
                  </Select.Popover>
                </Select>
              </div>
            )}

            {inquiryType === 'business' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <TextField name="companyName" className="w-full">
                  <Label className="text-xs mb-1">Company Name</Label>
                  <Input className="rounded-xl h-12 bg-black/20" />
                </TextField>
                <TextField name="deviceCount" type="number" className="w-full">
                  <Label className="text-xs mb-1">Device Count</Label>
                  <Input className="rounded-xl h-12 bg-black/20" />
                </TextField>
                <Select name="workType" className="w-full">
                  <Label className="text-xs mb-1">Service Needed</Label>
                  <Select.Trigger className="rounded-xl h-12 bg-black/20 px-3">
                    <Select.Value />
                    <Select.Indicator />
                  </Select.Trigger>
                  <Select.Popover>
                    <ListBox>
                      <ListBox.Item id="setup">Bulk Setup & Configuration</ListBox.Item>
                      <ListBox.Item id="repair">Maintenance & Repairs</ListBox.Item>
                      <ListBox.Item id="it">On-Site IT Support</ListBox.Item>
                      <ListBox.Item id="parts">Spare Parts Supply</ListBox.Item>
                    </ListBox>
                  </Select.Popover>
                </Select>
              </div>
            )}

            {inquiryType === 'data' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Select name="storageType" className="w-full">
                  <Label className="text-xs mb-1">Storage Type</Label>
                  <Select.Trigger className="rounded-xl h-12 bg-black/20 px-3">
                    <Select.Value />
                    <Select.Indicator />
                  </Select.Trigger>
                  <Select.Popover>
                    <ListBox>
                      <ListBox.Item id="hdd">Hard Drive (HDD)</ListBox.Item>
                      <ListBox.Item id="ssd">Solid State Drive (SSD)</ListBox.Item>
                      <ListBox.Item id="usb">Pen Drive / External HDD</ListBox.Item>
                    </ListBox>
                  </Select.Popover>
                </Select>
              </div>
            )}

            {inquiryType === 'upgrade' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Select name="upgradeType" className="w-full">
                  <Label className="text-xs mb-1">Upgrade Type</Label>
                  <Select.Trigger className="rounded-xl h-12 bg-black/20 px-3">
                    <Select.Value />
                    <Select.Indicator />
                  </Select.Trigger>
                  <Select.Popover>
                    <ListBox>
                      <ListBox.Item id="ram">RAM Upgrade</ListBox.Item>
                      <ListBox.Item id="ssd">SSD Storage Upgrade</ListBox.Item>
                      <ListBox.Item id="battery">New Battery</ListBox.Item>
                      <ListBox.Item id="display">Full HD Display</ListBox.Item>
                    </ListBox>
                  </Select.Popover>
                </Select>
                <TextField name="deviceModel" className="w-full">
                  <Label className="text-xs mb-1">Device Model</Label>
                  <Input placeholder="e.g. Dell Inspiron" className="rounded-xl h-12 bg-black/20" />
                </TextField>
              </div>
            )}

            {inquiryType === 'general' && (
              <p className="text-foreground/40 italic">
                Please describe your requirement in the message box below.
              </p>
            )}
          </div>

          <TextField name="message" className="w-full">
            <Label className="text-sm font-black uppercase tracking-widest text-accent mb-2">
              Message / Description
            </Label>
            <TextArea
              placeholder="Tell us more about your needs..."
              className="rounded-[2rem] border-white/10 bg-black/20 p-6 min-h-[150px]"
            />
          </TextField>

          <div className="flex flex-col gap-6 items-center">
            <p className="text-xs text-foreground/40 text-center max-w-md">
              By submitting, you agree to be contacted regarding your request. Privacy Policy
              applies.
            </p>
            <Button
              type="submit"
              variant="primary"
              className="w-full h-16 rounded-2xl text-xl font-black uppercase tracking-widest shadow-[0_20px_40px_-10px_rgba(var(--accent-rgb),0.5)] transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              {loading ? <Spinner size="sm" /> : 'Submit Inquiry'}
            </Button>
          </div>
        </form>
      </Card.Content>
    </Card>
  );
};
