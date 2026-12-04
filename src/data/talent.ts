export type TalentCategory =
  | "Actor"
  | "Musician"
  | "Comedian"
  | "Athlete"
  | "Influencer"
  | "TV Personality"
  | "Entrepreneur"
  | "Footballer";

export type TalentProfile = {
  id: string;
  name: string;
  category: TalentCategory;
  specialty: string;
  location: string;
  country: string;
  availability: string;
  image: string;
  bio: string;
  verified?: boolean;
  featured?: boolean;
  trending?: boolean;
  trendingOrder?: number;
  bookingAvailable?: boolean;
  startingPrice?: number;
  popularity?: number;
};

export const CATEGORIES: Array<TalentCategory | "All"> = [
  "All",
  "Musician",
  "Actor",
  "Entrepreneur",
  "Athlete",
  "Influencer",
  "Comedian",
  "TV Personality",
];

export const talentProfiles: TalentProfile[] = [
  {
    id: "taylor-swift",
    name: "Taylor Swift",
    category: "Musician",
    specialty: "Pop · Singer-Songwriter",
    location: "Nashville, TN",
    country: "United States",
    availability: "Available this week",
    image: "/images/talent-singer.jpg",
    bio: "Global recording artist and songwriter. Book exclusive video sessions, private listening experiences, and fan meet opportunities through her management team.",
    verified: true,
    featured: true,
    trending: true,
    trendingOrder: 1,
    bookingAvailable: true,
    startingPrice: 15000,
    popularity: 99,
  },
  {
    id: "elon-musk",
    name: "Elon Musk",
    category: "Entrepreneur",
    specialty: "Technology · Innovation",
    location: "Austin, TX",
    country: "United States",
    availability: "Limited availability",
    image: "/images/talent-athlete.jpg",
    bio: "Entrepreneur and innovator. Limited personal video sessions and speaking opportunities coordinated exclusively through management.",
    verified: true,
    featured: true,
    trending: true,
    trendingOrder: 2,
    bookingAvailable: true,
    startingPrice: 25000,
    popularity: 98,
  },
  {
    id: "keanu-reeves",
    name: "Keanu Reeves",
    category: "Actor",
    specialty: "Film · Action",
    location: "Los Angeles, CA",
    country: "United States",
    availability: "A few spots open",
    image: "/images/talent-actor.jpg",
    bio: "Acclaimed actor known for iconic roles. Book personal video calls, private screenings, and exclusive fan experiences via management.",
    verified: true,
    featured: true,
    trending: true,
    trendingOrder: 3,
    bookingAvailable: true,
    startingPrice: 8000,
    popularity: 97,
  },
  {
    id: "bruno-mars",
    name: "Bruno Mars",
    category: "Musician",
    specialty: "Pop · Funk · R&B",
    location: "Los Angeles, CA",
    country: "United States",
    availability: "Available this week",
    image: "/images/talent-comedian.jpg",
    bio: "Grammy-winning performer and songwriter. Exclusive video sessions, private performances, and fan meet packages available through management.",
    verified: true,
    featured: true,
    trending: true,
    trendingOrder: 4,
    bookingAvailable: true,
    startingPrice: 12000,
    popularity: 96,
  },
  {
    id: "kevin-costner",
    name: "Kevin Costner",
    category: "Actor",
    specialty: "Film · Director",
    location: "Santa Barbara, CA",
    country: "United States",
    availability: "Booking next month",
    image: "/images/talent-actor.jpg",
    bio: "Award-winning actor and director. Personal video calls, brand appearances, and exclusive fan experiences coordinated by management.",
    verified: true,
    featured: true,
    trending: true,
    trendingOrder: 5,
    bookingAvailable: true,
    startingPrice: 7500,
    popularity: 94,
  },
];

export function getTrendingCelebrities() {
  return [...talentProfiles]
    .filter((p) => p.trending)
    .sort((a, b) => (a.trendingOrder ?? 99) - (b.trendingOrder ?? 99));
}

export function getFeaturedCelebrities() {
  return talentProfiles.filter((p) => p.featured);
}

export function getTalentById(id: string) {
  return talentProfiles.find((p) => p.id === id);
}

export function filterCelebrities(opts: {
  query?: string;
  category?: string;
  country?: string;
  availableOnly?: boolean;
  minPrice?: number;
  maxPrice?: number;
  sort?: "popular" | "price-asc" | "price-desc" | "name";
}) {
  const q = (opts.query || "").trim().toLowerCase();
  let list = talentProfiles.filter((p) => {
    const matchQ =
      !q ||
      `${p.name} ${p.category} ${p.specialty} ${p.location} ${p.country} ${p.bio}`
        .toLowerCase()
        .includes(q);
    const matchCat =
      !opts.category || opts.category === "All" || p.category === opts.category;
    const matchCountry =
      !opts.country ||
      opts.country === "All" ||
      p.country.toLowerCase() === opts.country.toLowerCase();
    const matchAvail = !opts.availableOnly || p.bookingAvailable !== false;
    const price = p.startingPrice ?? 0;
    const matchMin = opts.minPrice == null || price >= opts.minPrice;
    const matchMax = opts.maxPrice == null || price <= opts.maxPrice;
    return matchQ && matchCat && matchCountry && matchAvail && matchMin && matchMax;
  });

  const sort = opts.sort || "popular";
  list = [...list].sort((a, b) => {
    if (sort === "name") return a.name.localeCompare(b.name);
    if (sort === "price-asc") return (a.startingPrice ?? 0) - (b.startingPrice ?? 0);
    if (sort === "price-desc") return (b.startingPrice ?? 0) - (a.startingPrice ?? 0);
    return (b.popularity ?? 0) - (a.popularity ?? 0);
  });

  return list;
}
