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

const ICON_MAP = {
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
