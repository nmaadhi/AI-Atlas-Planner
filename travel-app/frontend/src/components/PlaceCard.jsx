import { Star, MapPin } from 'lucide-react';

export default function PlaceCard({ place }) {
  return (
    <div className="group relative glass rounded-2xl overflow-hidden transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl">
      <div className="h-48 bg-slate-200 relative overflow-hidden dark:bg-slate-800">
        {place.image && (
          <img
            src={place.image}
            alt={place.name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
        <div className="absolute top-4 right-4 bg-white/90 dark:bg-slate-800/90 backdrop-blur-md px-3 py-1 rounded-full flex items-center space-x-1 shadow-sm">
          <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
          <span className="text-sm font-bold">{place.rating}</span>
        </div>
      </div>
      
      <div className="p-6">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-xl font-bold dark:text-white">{place.name}</h3>
          <span className="text-xs font-semibold px-2 py-1 rounded-md bg-green-500/10 text-green-500 border border-green-500/20">
            Positive Sentiment
          </span>
        </div>

        
        <div className="flex items-center space-x-2 text-sm text-slate-500 dark:text-slate-400 mb-4">
          <MapPin className="w-4 h-4" />
          <span>{place.city}, {place.state}</span>
        </div>

        <div className="flex items-center space-x-2 mb-6">
          <span className="px-3 py-1 rounded-full bg-primary-500/10 text-primary-500 text-xs font-medium border border-primary-500/20">
            {place.category}
          </span>
          <span className="px-3 py-1 rounded-full bg-slate-500/10 text-slate-500 text-xs font-medium border border-slate-500/20">
            Best in {place.best_season}
          </span>
        </div>

        {place.description && (
          <p className="mb-6 line-clamp-2 text-sm font-medium text-slate-500 dark:text-slate-400">
            {place.description}
          </p>
        )}

        <button className="w-full bg-primary-500 text-white py-3 rounded-xl font-bold hover:bg-primary-600 transition-colors shadow-lg shadow-primary-500/30">
          Plan My Trip
        </button>
      </div>
    </div>
  );
}
