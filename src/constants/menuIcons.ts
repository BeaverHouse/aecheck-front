import {
  BookOpen,
  ChartColumn,
  CircleCheck,
  House,
  MonitorPlay,
  type LucideIcon,
} from "lucide-react";
import { MenuOptions } from "./enum";

export const menuIcons: Record<string, LucideIcon> = {
  "": House,
  [MenuOptions.check]: CircleCheck,
  [MenuOptions.analysis]: ChartColumn,
  [MenuOptions.video]: MonitorPlay,
  guide: BookOpen,
};
