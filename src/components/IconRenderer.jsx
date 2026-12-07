import React from 'react';
import {
  Home,
  Wrench,
  ShoppingBasket,
  ShoppingBag,
  UtensilsCrossed,
  Utensils,
  Pill,
  Package,
  Truck,
  HeartHandshake,
  Boxes,
  CarTaxiFront,
  Car,
  Plane,
  Sparkles,
  HelpCircle,
} from 'lucide-react';

/**
 * Custom Medicine Kit & Bottle Icon for Emergency Medicine category
 */
function MedicineIcon({ className = 'w-6 h-6', ...props }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      {/* Medicine Bottle / Aid Box */}
      <path d="M9 3h6" />
      <path d="M10 3v3l-3.5 2.5A2 2 0 0 0 5.5 10.2V19a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-8.8a2 2 0 0 0-1-1.7L14 6V3" />
      {/* Medical Cross */}
      <path d="M12 11.5v5" />
      <path d="M9.5 14h5" />
    </svg>
  );
}

const ICON_MAP = {
  Home,
  Wrench,
  ShoppingBasket,
  ShoppingBag,
  UtensilsCrossed,
  Utensils,
  Pill,
  Medicine: MedicineIcon,
  Package,
  Truck,
  HeartHandshake,
  Container: Boxes,
  Boxes,
  CarTaxiFront,
  Car,
  Plane,
  Sparkles,
};

export default function IconRenderer({ name, className = 'w-6 h-6', ...props }) {
  const Component = ICON_MAP[name] || HelpCircle;
  return <Component className={className} {...props} />;
}
