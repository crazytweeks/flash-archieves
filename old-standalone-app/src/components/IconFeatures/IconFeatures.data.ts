import {
  BarChart,
  Box,
  Building2,
  Car,
  Coins,
  CreditCard,
  FileText,
  Handshake,
  Layers,
  Lock,
  MapPin,
  Microscope,
  Palette,
  Timer,
  Trophy,
  Truck,
  Zap,
} from 'lucide-react';
import type { IconFeaturesProps } from './IconFeatures';

export const iconFeaturesData = {
  trust_indicators: {
    items: [
      { label: '25+ Years of Industry Experience', icon: Trophy },
      { label: 'Quality-Tested & Refurbished Parts', icon: Microscope },
      { label: 'Trusted by Service Centers Across India', icon: Handshake },
      { label: 'Secure Payments & Reliable Dispatch', icon: Zap },
    ],
  },
  tech_stack: {
    items: [
      { label: 'Next.js Powered', icon: Layers },
      { label: 'Tailwind Optimized', icon: Palette },
      { label: 'Payload CMS Integrated', icon: Box },
    ],
  },
  ecommerce_status: {
    items: [
      { label: 'Secure Payments', icon: CreditCard },
      { label: 'Fast Shipping', icon: Truck },
      { label: 'Money-Back Guarantee', icon: Coins },
    ],
  },
  data_recovery_trust: {
    items: [
      { label: '90% Success Rate', icon: BarChart },
      { label: 'Secure Lab', icon: Building2 },
      { label: 'Confidentiality', icon: Lock },
      { label: 'ISO Certified', icon: FileText },
    ],
  },
  laptop_service_trust: {
    items: [
      { label: 'Same Day Repair', icon: Timer },
      { label: 'OEM Parts Only', icon: Box },
      { label: 'Pickup & Drop', icon: Car },
      { label: 'Live Tracking', icon: MapPin },
    ],
  },
} satisfies Record<string, IconFeaturesProps>;
