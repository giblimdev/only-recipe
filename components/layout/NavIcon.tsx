/*
path :           components/layout/NavIcon.tsx
tag :            ["layout", "icon", "lucide", "nav"]
projectId :      <UltimateBaseApp>
type :           component
generic :        true

role :           Convertit un NavIconName (string) en composant Lucide.
                 Centralise le mapping pour éviter les imports dispersés.
*/

import * as React from "react";
import {
  Home,
  UtensilsCrossed,
  Search,
  ChefHat,
  ShoppingCart,
  Package,
  Store,
  Truck,
  Bike,
  Wallet,
  Settings,
  User,
  Users,
  LayoutDashboard,
  BarChart3,
  Shield,
  FileText,
  Ticket,
  Bell,
  Heart,
  MapPin,
  Clock,
  Star,
  Tag,
  Percent,
  Receipt,
  CreditCard,
  Globe,
  Palette,
} from "lucide-react";
import type { NavIconName } from "@/data/nav";

type IconComponent = React.ComponentType<{
  className?: string;
  "aria-hidden"?: boolean;
}>;

const ICONS: Record<NavIconName, IconComponent> = {
  Home,
  UtensilsCrossed,
  Search,
  ChefHat,
  ShoppingCart,
  Package,
  Store,
  Truck,
  Bike,
  Wallet,
  Settings,
  User,
  Users,
  LayoutDashboard,
  BarChart3,
  Shield,
  FileText,
  Ticket,
  Bell,
  Heart,
  MapPin,
  Clock,
  Star,
  Tag,
  Percent,
  Receipt,
  CreditCard,
  Globe,
  Palette,
};

type NavIconProps = {
  name?: NavIconName;
  className?: string;
};

export function NavIcon({ name, className }: NavIconProps) {
  if (!name) return null;
  const Icon = ICONS[name];
  if (!Icon) return null;
  return <Icon className={className ?? "size-4"} aria-hidden={true} />;
}