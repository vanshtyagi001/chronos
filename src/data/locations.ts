export interface ClockLocation {
  id: string;
  city: string;
  country: string;
  timeZone: string;
  isPrimary?: boolean;
}

export const WORLD_LOCATIONS: readonly ClockLocation[] = [
  {
    id: "india",
    city: "India",
    country: "New Delhi",
    timeZone: "Asia/Kolkata",
  },
  {
    id: "london",
    city: "London",
    country: "United Kingdom",
    timeZone: "Europe/London",
  },
  {
    id: "new-york",
    city: "New York",
    country: "United States",
    timeZone: "America/New_York",
  },
  {
    id: "los-angeles",
    city: "Los Angeles",
    country: "United States",
    timeZone: "America/Los_Angeles",
  },
  {
    id: "dubai",
    city: "Dubai",
    country: "United Arab Emirates",
    timeZone: "Asia/Dubai",
  },
  {
    id: "tokyo",
    city: "Tokyo",
    country: "Japan",
    timeZone: "Asia/Tokyo",
  },
] as const;
