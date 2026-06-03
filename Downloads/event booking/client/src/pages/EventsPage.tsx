import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { Music, MapPin, Calendar, DollarSign } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";

export default function EventsPage() {
  const [, setLocation] = useLocation();
  const { isAuthenticated } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("");

  const { data: events, isLoading } = trpc.events.list.useQuery();

  const filteredEvents = events?.filter((event) => {
    const matchesSearch =
      !searchQuery ||
      event.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.venue.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesGenre = !selectedGenre || event.genre?.includes(selectedGenre);

    return matchesSearch && matchesGenre;
  });

  const genres = Array.from(new Set(events?.map((e) => e.genre).filter(Boolean)));

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Navigation */}
      <nav className="border-b border-purple-500/20 bg-black/50 backdrop-blur-md sticky top-0 z-50">
        <div className="container flex items-center justify-between py-4">
          <button
            onClick={() => setLocation("/")}
            className="flex items-center gap-2 hover:text-purple-400 transition-colors"
          >
            <Music className="h-6 w-6 text-purple-400" />
            <span className="text-xl font-bold neon-glow">PULSE</span>
          </button>
          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <Button
                onClick={() => setLocation("/dashboard")}
                className="btn-neon text-sm"
              >
                Dashboard
              </Button>
            ) : (
              <a href={getLoginUrl()}>
                <Button className="btn-neon text-sm">Sign In</Button>
              </a>
            )}
          </div>
        </div>
      </nav>

      {/* Search and Filter Section */}
      <section className="border-b border-purple-500/20 bg-gradient-to-b from-purple-950/20 to-black py-8">
        <div className="container">
          <h1 className="mb-8 text-4xl font-bold neon-glow">Discover Events</h1>

          <div className="space-y-4">
            <Input
              placeholder="Search events, venues, or cities..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-white/5 border-purple-500/30 text-white placeholder:text-gray-500"
            />

            <div className="flex gap-2 flex-wrap">
              <button
                onClick={() => setSelectedGenre("")}
                className={`px-4 py-2 rounded-lg transition-all ${
                  !selectedGenre ? "btn-neon" : "glass hover:border-purple-400"
                }`}
              >
                All Genres
              </button>
              {genres.map((genre) => (
                <button
                  key={genre}
                  onClick={() => setSelectedGenre(genre || "")}
                  className={`px-4 py-2 rounded-lg transition-all ${
                    selectedGenre === genre ? "btn-neon" : "glass hover:border-purple-400"
                  }`}
                >
                  {genre}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Events Grid */}
      <section className="section-padding">
        <div className="container">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="h-12 w-12 animate-spin rounded-full border-4 border-purple-500/30 border-t-purple-500" />
            </div>
          ) : filteredEvents && filteredEvents.length > 0 ? (
            <div className="grid-responsive">
              {filteredEvents.map((event) => (
                <div
                  key={event.id}
                  className="card-neon group cursor-pointer flex flex-col h-full"
                  onClick={() => setLocation(`/events/${event.id}`)}
                >
                  {/* Event Image */}
                  <div className="mb-4 h-48 rounded-lg bg-gradient-to-br from-purple-600/20 to-blue-600/20 flex items-center justify-center overflow-hidden relative">
                    {event.bannerImage ? (
                      <img
                        src={event.bannerImage}
                        alt={event.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                    ) : (
                      <Music className="h-16 w-16 text-purple-400/50 group-hover:text-purple-400 transition-colors" />
                    )}
                  </div>

                  {/* Event Info */}
                  <h3 className="mb-2 text-xl font-bold group-hover:text-purple-400 transition-colors">{event.name}</h3>

                  <div className="mb-4 space-y-2 text-sm text-gray-400 flex-grow">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-purple-400" />
                      <span>{event.venue}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-blue-400" />
                      <span>{new Date(event.date).toLocaleDateString()}</span>
                    </div>
                    {event.genre && (
                      <div className="text-xs">
                        <span className="inline-block px-2 py-1 rounded-full bg-purple-500/20 text-purple-300">
                          {event.genre}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* CTA */}
                  <Button
                    className="btn-neon w-full"
                    onClick={(e) => {
                      e.stopPropagation();
                      setLocation(`/events/${event.id}`);
                    }}
                  >
                    View Details
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Music className="mx-auto mb-4 h-16 w-16 text-purple-400/30" />
              <p className="text-xl text-gray-400">No events found</p>
              <p className="text-sm text-gray-500">Try adjusting your search filters</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
