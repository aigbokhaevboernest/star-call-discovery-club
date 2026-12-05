export type MeetGreetPackage = {
  id: string;
  name: string;
  celebrityId: string;
  celebrityName: string;
  description: string;
  price: number;
  currency: string;
  availableDates: string[];
  slotsTotal: number;
  slotsLeft: number;
  benefits: string[];
  location: string;
  isVirtual: boolean;
  image: string;
  featured?: boolean;
};

export const meetGreetPackages: MeetGreetPackage[] = [
  {
    id: "taylor-standard-mg",
    name: "Standard Meet & Greet",
    celebrityId: "taylor-swift",
    celebrityName: "Taylor Swift",
    description:
      "A short, warm meet-and-greet coordinated by management. Photo opportunity included. Access is only granted for confirmed dates with remaining slots.",
    price: 350,
    currency: "USD",
    availableDates: ["2026-12-18", "2026-12-20", "2027-01-08"],
    slotsTotal: 40,
    slotsLeft: 12,
    benefits: ["Greeting with Taylor", "Official photo opportunity", "Event staff coordination"],
    location: "Nashville, TN — venue TBA",
    isVirtual: false,
    image: "/images/talent-singer.jpg",
    featured: true,
  },
  {
    id: "taylor-vip-mg",
    name: "VIP Meet & Greet",
    celebrityId: "taylor-swift",
    celebrityName: "Taylor Swift",
    description:
      "Priority access, extended greeting, and a signed keepsake. Limited slots; confirmation depends on verified availability.",
    price: 950,
    currency: "USD",
    availableDates: ["2026-12-18", "2027-01-08"],
    slotsTotal: 12,
    slotsLeft: 4,
    benefits: ["Priority line", "Extended greeting", "Signed keepsake", "Photo opportunity"],
    location: "Nashville, TN — VIP lounge",
    isVirtual: false,
    image: "/images/talent-singer.jpg",
    featured: true,
  },
  {
    id: "keanu-photo-session",
    name: "Exclusive Photo Session",
    celebrityId: "keanu-reeves",
    celebrityName: "Keanu Reeves",
    description:
      "A supervised photo session with Keanu in a controlled set environment. Structured, timed, and staff-managed.",
    price: 1200,
    currency: "USD",
    availableDates: ["2027-01-15", "2027-02-02"],
    slotsTotal: 8,
    slotsLeft: 3,
    benefits: ["Timed photo session", "Professional lighting set", "Digital select delivery"],
    location: "Los Angeles, CA — studio",
    isVirtual: false,
    image: "/images/talent-actor.jpg",
    featured: true,
  },
  {
    id: "bruno-virtual-mg",
    name: "Virtual Meet & Greet",
    celebrityId: "bruno-mars",
    celebrityName: "Bruno Mars",
    description:
      "Live video group session with Bruno. Q&A and shout-outs coordinated by management. Limited capacity.",
    price: 275,
    currency: "USD",
    availableDates: ["2026-12-22", "2027-01-10"],
    slotsTotal: 50,
    slotsLeft: 28,
    benefits: ["Live video session", "Group Q&A", "Personal shout-out option"],
    location: "Online",
    isVirtual: true,
    image: "/images/talent-comedian.jpg",
    featured: true,
  },
  {
    id: "kevin-standard-mg",
    name: "Standard Meet & Greet",
    celebrityId: "kevin-costner",
    celebrityName: "Kevin Costner",
    description:
      "In-person greeting with Kevin at select events. Photo opportunity and staff coordination included.",
    price: 400,
    currency: "USD",
    availableDates: ["2027-01-20", "2027-02-14"],
    slotsTotal: 25,
    slotsLeft: 15,
    benefits: ["Greeting with Kevin", "Official photo", "Event coordination"],
    location: "Santa Barbara, CA — venue TBA",
    isVirtual: false,
    image: "/images/talent-actor.jpg",
  },
  {
    id: "elon-fireside",
    name: "Fireside Q&A (Virtual)",
    celebrityId: "elon-musk",
    celebrityName: "Elon Musk",
    description:
      "Rare virtual group session. Questions submitted in advance and moderated by management. Extremely limited seats.",
    price: 2500,
    currency: "USD",
    availableDates: ["2027-02-01"],
    slotsTotal: 20,
    slotsLeft: 6,
    benefits: ["Virtual group session", "Pre-submitted questions", "Recording access"],
    location: "Online",
    isVirtual: true,
    image: "/images/talent-athlete.jpg",
    featured: true,
  },
];

export function getMeetGreetById(id: string) {
  return meetGreetPackages.find((p) => p.id === id);
}

export function getMeetGreetsByCelebrity(celebrityId: string) {
  return meetGreetPackages.filter((p) => p.celebrityId === celebrityId);
}

export function getFeaturedMeetGreets() {
  return meetGreetPackages.filter((p) => p.featured);
}

export function getPackage(id: string) {
  return getMeetGreetById(id);
}
