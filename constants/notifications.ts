export interface AppNotification {
  id: string;
  icon: string;
  iconColor: string;
  title: string;
  body: string;
  date: string;
}

export const NOTIFICATIONS: AppNotification[] = [
  {
    id: "date-planner-live",
    icon: "trail-sign-outline",
    iconColor: "#E8739A",
    title: "Date Planner is live",
    body: "Build full-evening itineraries with multiple stops. Find it in the Plan tab.",
    date: "Mar 2026",
  },
  {
    id: "save-favourites",
    icon: "bookmark-outline",
    iconColor: "#4A90E2",
    title: "Save your favourites",
    body: "Pro subscribers can bookmark spots and plans to revisit anytime in the Collection tab.",
    date: "Mar 2026",
  },
  {
    id: "backup-spots",
    icon: "shield-checkmark-outline",
    iconColor: "#FFB347",
    title: "Tip: every spot has a backup",
    body: "Each recommendation includes a nearby backup venue in case your first choice is full.",
    date: "Feb 2026",
  },
  {
    id: "welcome",
    icon: "sparkles-outline",
    iconColor: "#E8739A",
    title: "Welcome to DateGen",
    body: "Stop overthinking your date. Pick a vibe, set a location, get 3 curated spots instantly.",
    date: "Feb 2026",
  },
];

export const NOTIFICATIONS_STORAGE_KEY = "@vibegen/read_notification_ids";
