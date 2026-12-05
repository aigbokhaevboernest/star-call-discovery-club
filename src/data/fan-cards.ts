export type FanCardTier = "bronze" | "silver" | "gold" | "platinum";

export type FanCardPackage = {
  id: string;
  tier: FanCardTier;
  name: string;
  celebrityId: string;
  celebrityName: string;
  description: string;
  price: number;
  currency: string;
  durationMonths: number | null;
  benefits: string[];
  image: string;
  accent: string;
};

export const TIER_ORDER: FanCardTier[] = ["bronze", "silver", "gold", "platinum"];

export const fanCardPackages: FanCardPackage[] = [
  {
    id: "taylor-bronze",
    tier: "bronze",
    name: "Bronze Fan Card",
    celebrityId: "taylor-swift",
    celebrityName: "Taylor Swift",
    description:
      "Digital membership with exclusive updates and member dashboard access. Benefits are configurable by admins.",
    price: 39,
    currency: "USD",
    durationMonths: 12,
    benefits: ["Digital membership card", "Exclusive fan updates", "Member dashboard access"],
    image: "/images/talent-singer.jpg",
    accent: "from-amber-700 to-amber-500",
  },
  {
    id: "taylor-silver",
    tier: "silver",
    name: "Silver Fan Card",
    celebrityId: "taylor-swift",
    celebrityName: "Taylor Swift",
    description: "All Bronze benefits plus exclusive content and priority event announcements.",
    price: 99,
    currency: "USD",
    durationMonths: 12,
    benefits: [
      "All Bronze benefits",
      "Exclusive content drops",
      "Priority event announcements",
      "Special fan privileges",
    ],
    image: "/images/talent-singer.jpg",
    accent: "from-slate-400 to-slate-200",
  },
  {
    id: "taylor-gold",
    tier: "gold",
    name: "Gold Fan Card",
    celebrityId: "taylor-swift",
    celebrityName: "Taylor Swift",
    description:
      "VIP-oriented membership with priority meet-and-greet opportunities when slots open.",
    price: 249,
    currency: "USD",
    durationMonths: 12,
    benefits: [
      "All Silver benefits",
      "VIP fan experiences (when available)",
      "Priority meet-and-greet opportunities",
      "Exclusive merchandise offers",
    ],
    image: "/images/talent-singer.jpg",
    accent: "from-yellow-500 to-amber-300",
  },
  {
    id: "keanu-platinum",
    tier: "platinum",
    name: "Platinum Fan Card",
    celebrityId: "keanu-reeves",
    celebrityName: "Keanu Reeves",
    description:
      "Top-tier membership with the highest priority for limited experiences and private content.",
    price: 399,
    currency: "USD",
    durationMonths: 12,
    benefits: [
      "All Gold benefits",
      "Highest priority access",
      "Private content library",
      "Annual member gift",
    ],
    image: "/images/talent-actor.jpg",
    accent: "from-violet-600 to-indigo-400",
  },
  {
    id: "bruno-silver",
    tier: "silver",
    name: "Silver Fan Card",
    celebrityId: "bruno-mars",
    celebrityName: "Bruno Mars",
    description: "Exclusive updates, content drops, and priority announcements for Bruno fans.",
    price: 79,
    currency: "USD",
    durationMonths: 12,
    benefits: [
      "Digital membership card",
      "Exclusive content drops",
      "Priority event announcements",
    ],
    image: "/images/talent-comedian.jpg",
    accent: "from-slate-400 to-slate-200",
  },
  {
    id: "kevin-bronze",
    tier: "bronze",
    name: "Bronze Fan Card",
    celebrityId: "kevin-costner",
    celebrityName: "Kevin Costner",
    description: "Digital membership with exclusive updates from Kevin's team.",
    price: 29,
    currency: "USD",
    durationMonths: 12,
    benefits: ["Digital membership card", "Exclusive fan updates", "Member dashboard access"],
    image: "/images/talent-actor.jpg",
    accent: "from-amber-700 to-amber-500",
  },
  {
    id: "elon-gold",
    tier: "gold",
    name: "Gold Fan Card",
    celebrityId: "elon-musk",
    celebrityName: "Elon Musk",
    description: "Priority access to limited virtual sessions and exclusive updates.",
    price: 299,
    currency: "USD",
    durationMonths: 12,
    benefits: [
      "Digital membership card",
      "Priority session access",
      "Exclusive updates",
      "Member-only Q&A windows",
    ],
    image: "/images/talent-athlete.jpg",
    accent: "from-yellow-500 to-amber-300",
  },
];

export function getFanCardById(id: string) {
  return fanCardPackages.find((p) => p.id === id);
}

export function getFanCardsByCelebrity(celebrityId: string) {
  return fanCardPackages.filter((p) => p.celebrityId === celebrityId);
}

export function getFanCardPackage(id: string) {
  return getFanCardById(id);
}
