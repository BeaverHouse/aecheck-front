import {
  ChartColumn,
  CircleCheck,
  House,
  MonitorPlay,
  ScrollText,
  type LucideIcon,
} from "lucide-react";
import { MenuOptions } from "./enum";

export const menuIcons: Record<string, LucideIcon> = {
  "": House,
  [MenuOptions.check]: CircleCheck,
  [MenuOptions.analysis]: ChartColumn,
  [MenuOptions.video]: MonitorPlay,
  release: ScrollText,
};
