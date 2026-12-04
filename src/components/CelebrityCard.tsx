import { Link } from "@tanstack/react-router";
import { BadgeCheck, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { TalentProfile } from "@/data/talent";

export function CelebrityCard({
  profile,
  saved,
  onSave,
  className = "",
}: {
  profile: TalentProfile;
  saved?: boolean;
  onSave?: () => void;
  className?: string;
}) {
  return (
    <article
      className={`group overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition hover:shadow-md ${className}`}
    >
      <Link to="/celebrities/$id" params={{ id: profile.id }} className="block">
        <div className="relative aspect-[4/5] overflow-hidden">
          <img
            src={profile.image}
            alt=""
            className="size-full object-cover transition duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
          {profile.bookingAvailable === false && (
            <span className="absolute left-3 top-3 rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
              Waitlist
            </span>
          )}
          <div className="absolute bottom-3 left-3 right-3">
            <p className="flex items-center gap-1.5 font-semibold text-white">
              {profile.name}
              {profile.verified && <BadgeCheck className="size-4 shrink-0 text-sky-400" />}
            </p>
            <p className="text-xs text-white/75">
              {profile.category} · {profile.country}
            </p>
          </div>
        </div>
      </Link>
      <div className="space-y-3 p-4">
        <p className="line-clamp-2 text-sm text-muted-foreground">{profile.bio}</p>
        {profile.startingPrice != null && (
          <p className="text-xs font-medium text-foreground/80">
            From ${profile.startingPrice.toLocaleString()}
          </p>
        )}
        <div className="flex gap-2">
          <Button asChild size="sm" variant="outline" className="flex-1 rounded-full">
            <Link to="/celebrities/$id" params={{ id: profile.id }}>
              View Profile
            </Link>
          </Button>
          <Button asChild size="sm" className="flex-1 rounded-full">
            <Link to="/book/$id" params={{ id: profile.id }}>
              Book Now
            </Link>
          </Button>
          {onSave && (
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="shrink-0"
              aria-label={saved ? "Remove from favourites" : "Save to favourites"}
              onClick={onSave}
            >
              <Heart className={`size-4 ${saved ? "fill-rose-500 text-rose-500" : ""}`} />
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
