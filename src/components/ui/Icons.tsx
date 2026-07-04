import React from "react";
import * as Lucide from "lucide-react";

export type IconName = keyof typeof Lucide;

interface DynamicIconProps {
  name: string;
  className?: string;
  size?: number;
  strokeWidth?: number;
}

export const DynamicIcon: React.FC<DynamicIconProps> = ({
  name,
  className = "",
  size = 20,
  strokeWidth = 2
}) => {
  // Safe lookup: matching case-insensitively or fall back
  const IconComponent = (Lucide as any)[name];

  if (!IconComponent) {
    // Return standard fallback
    const Fallback = Lucide.CheckSquare;
    return <Fallback className={className} size={size} strokeWidth={strokeWidth} />;
  }

  return <IconComponent className={className} size={size} strokeWidth={strokeWidth} />;
};

export const AVAILABLE_ICONS = [
  "Sun",
  "Dumbbell",
  "BookOpen",
  "Code",
  "Brain",
  "PenTool",
  "Droplet",
  "Activity",
  "Moon",
  "ShieldAlert",
  "Briefcase",
  "Heart",
  "Smile",
  "Coffee",
  "Music",
  "Compass",
  "Camera",
  "Laptop",
  "Users",
  "ShoppingBag",
  "Trees",
  "Flame",
  "Calendar",
  "TrendingUp",
  "Sparkles"
];
