// Cinematic Mock Seed Data for Chandflix
// High-quality details, posters, and video links (using public royalty-free mp4 streams).

export interface CastMember {
  name: string;
  character: string;
  avatarUrl: string;
}

export interface Review {
  id: string;
  profileName: string;
  avatarUrl: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Episode {
  id: string;
  title: string;
  description: string;
  seasonNumber: number;
  episodeNumber: number;
  duration: string;
  thumbnailUrl: string;
  videoUrl: string;
}

export interface MovieOrShow {
  id: string;
  title: string;
  description: string;
  longDescription?: string;
  thumbnailUrl: string;
  backdropUrl: string;
  videoUrl?: string; // Movies have videoUrl directly
  trailerUrl: string;
  duration?: string; // Movies only
  releaseYear: number;
  imdbRating: number;
  ageRating: string;
  language: string;
  country: string;
  category: 'movie' | 'tv_show';
  genres: string[];
  tags: string[];
  isPremium: boolean;
  isTrending: boolean;
  cast: CastMember[];
  reviews: Review[];
  episodes?: Episode[]; // TV Shows only
  matchPercentage?: number; // Calculated/AI score
}

export const GENRES = [
  'Trending',
  'Action',
  'Sci-Fi',
  'Horror',
  'Comedy',
  'Romance',
  'Anime',
  'Documentary'
];

export const MOCK_MOVIES_AND_SHOWS: MovieOrShow[] = [
  {
    id: 'm-1',
    title: 'Interstellar Odyssey',
    description: 'A crew of astronauts travel through a wormhole in search of a new home for humanity.',
    longDescription: 'In a near future where Earth is becoming uninhabitable, a team of explorers undertakes the most important mission in human history: traveling beyond this galaxy to discover whether mankind has a future among the stars. Led by a retired pilot, they must navigate extreme physics, temporal shifts, and the psychological burdens of leaving their families behind.',
    thumbnailUrl: 'https://images.unsplash.com/photo-1506318137071-a8e063b4bec0?q=80&w=600&auto=format&fit=crop',
    backdropUrl: 'https://images.unsplash.com/photo-1538370965046-79c0d6907d47?q=80&w=1200&auto=format&fit=crop',
    videoUrl: 'https://player.vimeo.com/external/371433846.sd.mp4?s=236da2f3c0227e339d20d95556c073ecf50b3e5e&profile_id=139&oauth2_token_id=57447761',
    trailerUrl: 'https://player.vimeo.com/external/371433846.sd.mp4?s=236da2f3c0227e339d20d95556c073ecf50b3e5e&profile_id=139&oauth2_token_id=57447761',
    duration: '2h 49m',
    releaseYear: 2024,
    imdbRating: 8.8,
    ageRating: 'PG-13',
    language: 'English',
    country: 'United States',
    category: 'movie',
    genres: ['Sci-Fi', 'Action'],
    tags: ['Mind-bending', 'Space', 'Visually Stunning', 'Emotional'],
    isPremium: true,
    isTrending: true,
    matchPercentage: 98,
    cast: [
      { name: 'Matthew McConaughey', character: 'Cooper', avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop' },
      { name: 'Anne Hathaway', character: 'Brand', avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=150&auto=format&fit=crop' },
      { name: 'Jessica Chastain', character: 'Murph', avatarUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?q=80&w=150&auto=format&fit=crop' }
    ],
    reviews: [
      { id: 'r-1', profileName: 'Alex Mercer', avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=100&auto=format&fit=crop', rating: 5, comment: 'A absolute masterpiece of science fiction. The musical score sends chills down my spine every single time.', date: '2026-07-10' },
      { id: 'r-2', profileName: 'Sarah Jenkins', avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=100&auto=format&fit=crop', rating: 4, comment: 'Incredible visuals and emotional weight. A bit confusing in the final act, but highly recommend.', date: '2026-07-12' }
    ]
  },
  {
    id: 'm-2',
    title: 'Neon Cyberpunk 2099',
    description: 'In a dystopian mega-city, a rogue hacker uncovers a corporate conspiracy that threatens reality.',
    longDescription: 'Under the glittering, rain-slicked towers of Neo-Tokyo, a low-level cyber-thief stumbles upon an encrypted data shard holding details of a corporate weapon project. Hunted by elite corporate strike teams and cybernetic assassins, she teams up with a cynical ex-enforcer to release the code, triggering a massive network revolution.',
    thumbnailUrl: 'https://images.unsplash.com/photo-1515260268569-9271009adfdb?q=80&w=600&auto=format&fit=crop',
    backdropUrl: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?q=80&w=1200&auto=format&fit=crop',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-mysterious-neon-light-in-a-dark-hallway-42171-large.mp4',
    trailerUrl: 'https://assets.mixkit.co/videos/preview/mixkit-mysterious-neon-light-in-a-dark-hallway-42171-large.mp4',
    duration: '2h 12m',
    releaseYear: 2025,
    imdbRating: 8.2,
    ageRating: 'R',
    language: 'English',
    country: 'Japan',
    category: 'movie',
    genres: ['Action', 'Sci-Fi'],
    tags: ['Cyberpunk', 'Gritty', 'Futuristic', 'High Tech'],
    isPremium: false,
    isTrending: true,
    matchPercentage: 94,
    cast: [
      { name: 'Kanu Reeves', character: 'Shadow', avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&auto=format&fit=crop' },
      { name: 'Scarlett Johans', character: 'Pixel', avatarUrl: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?q=80&w=150&auto=format&fit=crop' }
    ],
    reviews: [
      { id: 'r-3', profileName: 'CyberFan99', avatarUrl: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?q=80&w=100&auto=format&fit=crop', rating: 5, comment: 'The aesthetics of this movie are jaw-dropping. Exactly what cyberpunk should look and feel like!', date: '2026-06-25' }
    ]
  },
  {
    id: 'm-3',
    title: 'The Silent Forest',
    description: 'A deep wilderness adventure about survival, ancient mysteries, and the sounds of nature.',
    longDescription: 'When a field biologist goes missing in a remote, uncharted national park, her sister leads a search party deep into the ancient old-growth forest. What they discover is a strange acoustic phenomenon: parts of the forest are completely void of sound, hiding a prehistoric secret that distorts navigation and testing their survival instincts.',
    thumbnailUrl: 'https://images.unsplash.com/photo-1448375240586-882707db888b?q=80&w=600&auto=format&fit=crop',
    backdropUrl: 'https://images.unsplash.com/photo-1473448912268-2022ce9509d8?q=80&w=1200&auto=format&fit=crop',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-forest-stream-in-the-sunlight-529-large.mp4',
    trailerUrl: 'https://assets.mixkit.co/videos/preview/mixkit-forest-stream-in-the-sunlight-529-large.mp4',
    duration: '1h 55m',
    releaseYear: 2023,
    imdbRating: 7.5,
    ageRating: 'PG',
    language: 'English',
    country: 'Canada',
    category: 'movie',
    genres: ['Horror', 'Action'],
    tags: ['Survival', 'Tense', 'Nature', 'Suspenseful'],
    isPremium: false,
    isTrending: false,
    matchPercentage: 86,
    cast: [
      { name: 'Emily Blunt', character: 'Claire', avatarUrl: 'https://images.unsplash.com/photo-1554151228-14d9def656e4?q=80&w=150&auto=format&fit=crop' },
      { name: 'Chris Evans', character: 'Mark', avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=150&auto=format&fit=crop' }
    ],
    reviews: [
      { id: 'r-4', profileName: 'NatureLover', avatarUrl: 'https://images.unsplash.com/photo-1544725176-7c40e5a71c5e?q=80&w=100&auto=format&fit=crop', rating: 4, comment: 'Beautifully filmed. It builds tension slowly and pays off well at the end.', date: '2026-07-02' }
    ]
  },
  {
    id: 's-1',
    title: 'Shadow Chronicles',
    description: 'An elite squad of agents hunt down paranormal entities threating to collapse reality.',
    longDescription: 'Operating in absolute secrecy, the Sentinel Order protects the mortal world from interdimensional anomalies that slip through fractures in spacetime. When a massive rift opens in London, Commander Vance must lead his diverse squad of tech geniuses and occult specialists into the breach before the entities consume the city.',
    thumbnailUrl: 'https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?q=80&w=600&auto=format&fit=crop',
    backdropUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?q=80&w=1200&auto=format&fit=crop',
    trailerUrl: 'https://player.vimeo.com/external/435674703.sd.mp4?s=7fdf32f1431d1c0d5b00c9d7d2c3df80f7457788&profile_id=165&oauth2_token_id=57447761',
    releaseYear: 2025,
    imdbRating: 8.9,
    ageRating: 'TV-MA',
    language: 'English',
    country: 'United Kingdom',
    category: 'tv_show',
    genres: ['Sci-Fi', 'Horror'],
    tags: ['Paranormal', 'Team-oriented', 'Dark', 'Binge-worthy'],
    isPremium: true,
    isTrending: true,
    matchPercentage: 99,
    cast: [
      { name: 'Idris Elba', character: 'Vance', avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=150&auto=format&fit=crop' },
      { name: 'Anya Taylor-Joy', character: 'Lilith', avatarUrl: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?q=80&w=150&auto=format&fit=crop' }
    ],
    reviews: [
      { id: 'r-5', profileName: 'TVBuff', avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=100&auto=format&fit=crop', rating: 5, comment: 'Binge-watched the whole season in one day! Lilith is an amazing character.', date: '2026-07-16' }
    ],
    episodes: [
      {
        id: 'ep-1-1',
        title: 'The Fracture Point',
        description: 'An anomalous energy spike in an abandoned subway tunnel leads Commander Vance to a terrifying discovery.',
        seasonNumber: 1,
        episodeNumber: 1,
        duration: '45m',
        thumbnailUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=500&auto=format&fit=crop',
        videoUrl: 'https://player.vimeo.com/external/435674703.sd.mp4?s=7fdf32f1431d1c0d5b00c9d7d2c3df80f7457788&profile_id=165&oauth2_token_id=57447761'
      },
      {
        id: 'ep-1-2',
        title: 'Occult Cryptography',
        description: 'Lilith attempts to decode an ancient text that holds the key to locking the portal, while forces close in.',
        seasonNumber: 1,
        episodeNumber: 2,
        duration: '52m',
        thumbnailUrl: 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?q=80&w=500&auto=format&fit=crop',
        videoUrl: 'https://player.vimeo.com/external/435674703.sd.mp4?s=7fdf32f1431d1c0d5b00c9d7d2c3df80f7457788&profile_id=165&oauth2_token_id=57447761'
      },
      {
        id: 'ep-1-3',
        title: 'Into the Rift',
        description: 'With time running out, the team enters the portal directly to mount a rescue mission for a captured agent.',
        seasonNumber: 1,
        episodeNumber: 3,
        duration: '58m',
        thumbnailUrl: 'https://images.unsplash.com/photo-1461360370896-922624d12aa1?q=80&w=500&auto=format&fit=crop',
        videoUrl: 'https://player.vimeo.com/external/435674703.sd.mp4?s=7fdf32f1431d1c0d5b00c9d7d2c3df80f7457788&profile_id=165&oauth2_token_id=57447761'
      }
    ]
  },
  {
    id: 's-2',
    title: 'Vortex of Anime',
    description: 'A teenage summoner accidentally links our world to a realm of legendary celestial beasts.',
    longDescription: 'Koji is a normal high school student until he activates a dust-covered scroll in his family vault. Instantly, he is bound to a legendary fire dragon who feeds on spicy ramen. Now, Koji must train his beast and compete in the tournament of Celestial Masters while hiding his giant dragon from his mom.',
    thumbnailUrl: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?q=80&w=600&auto=format&fit=crop',
    backdropUrl: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=1200&auto=format&fit=crop',
    trailerUrl: 'https://player.vimeo.com/external/371433846.sd.mp4?s=236da2f3c0227e339d20d95556c073ecf50b3e5e&profile_id=139&oauth2_token_id=57447761',
    releaseYear: 2026,
    imdbRating: 8.5,
    ageRating: 'TV-14',
    language: 'Japanese (Sub/Dub)',
    country: 'Japan',
    category: 'tv_show',
    genres: ['Anime', 'Comedy'],
    tags: ['Summoning', 'Tournament', 'Funny', 'Epic Fights'],
    isPremium: false,
    isTrending: false,
    matchPercentage: 91,
    cast: [
      { name: 'Hiroshi Kamiya', character: 'Koji (Voice)', avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&auto=format&fit=crop' }
    ],
    reviews: [
      { id: 'r-6', profileName: 'WeebKing', avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=100&auto=format&fit=crop', rating: 5, comment: 'The comedy is gold! Absolutely love the dragon\'s love for ramen.', date: '2026-07-17' }
    ],
    episodes: [
      {
        id: 'ep-2-1',
        title: 'Scroll of Fire',
        description: 'Koji cleans the family attic and gets a flaming surprise that speaks fluent Japanese.',
        seasonNumber: 1,
        episodeNumber: 1,
        duration: '24m',
        thumbnailUrl: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=500&auto=format&fit=crop',
        videoUrl: 'https://player.vimeo.com/external/371433846.sd.mp4?s=236da2f3c0227e339d20d95556c073ecf50b3e5e&profile_id=139&oauth2_token_id=57447761'
      },
      {
        id: 'ep-2-2',
        title: 'First Battle, Extra Spicy',
        description: 'To save his dragon, Koji must feed it the hottest bowl of ramen in Tokyo during a duel.',
        seasonNumber: 1,
        episodeNumber: 2,
        duration: '24m',
        thumbnailUrl: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?q=80&w=500&auto=format&fit=crop',
        videoUrl: 'https://player.vimeo.com/external/371433846.sd.mp4?s=236da2f3c0227e339d20d95556c073ecf50b3e5e&profile_id=139&oauth2_token_id=57447761'
      }
    ]
  },
  {
    id: 'm-4',
    title: 'Love in Paris',
    description: 'A chance meeting on the Seine sparks a whirlwind romance that challenges their life paths.',
    longDescription: 'Sophie is a pragmatist studying finance, and Jean is a free-spirited painter showing his art on Paris street corners. When Jean rescues Sophie\'s portfolio from falling into the Seine, they spend a single romantic night exploring the secret spots of Paris, forcing them to question if their futures can align.',
    thumbnailUrl: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?q=80&w=600&auto=format&fit=crop',
    backdropUrl: 'https://images.unsplash.com/photo-1499856138868-7dfa605f6f78?q=80&w=1200&auto=format&fit=crop',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-forest-stream-in-the-sunlight-529-large.mp4',
    trailerUrl: 'https://assets.mixkit.co/videos/preview/mixkit-forest-stream-in-the-sunlight-529-large.mp4',
    duration: '1h 48m',
    releaseYear: 2024,
    imdbRating: 7.1,
    ageRating: 'PG-13',
    language: 'French (Sub)',
    country: 'France',
    category: 'movie',
    genres: ['Romance', 'Comedy'],
    tags: ['Paris', 'Sweet', 'Artistic', 'Feel Good'],
    isPremium: false,
    isTrending: false,
    matchPercentage: 88,
    cast: [
      { name: 'Léa Seydoux', character: 'Sophie', avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop' },
      { name: 'Timothée Chalamet', character: 'Jean', avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=150&auto=format&fit=crop' }
    ],
    reviews: [
      { id: 'r-7', profileName: 'ParisDreamer', avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=100&auto=format&fit=crop', rating: 4, comment: 'So charming and romantic! Parisians settings are magical.', date: '2026-07-08' }
    ]
  }
];

export const MOCK_PLANS = [
  {
    id: 'plan-free',
    name: 'Free',
    price: 0,
    quality: 'SD (480p)',
    screens: 1,
    ads: true,
    features: ['Access to Free library', 'Ad-supported', 'Mobile/Tablet streaming']
  },
  {
    id: 'plan-basic',
    name: 'Basic',
    price: 4.99,
    quality: 'HD (720p)',
    screens: 1,
    ads: false,
    features: ['Access to all movies & series', 'No ads', 'Watch on 1 device at a time', 'Offline downloads']
  },
  {
    id: 'plan-standard',
    name: 'Standard',
    price: 9.99,
    quality: 'Full HD (1080p)',
    screens: 2,
    ads: false,
    features: ['Unlimited movies & series', 'No ads', 'Watch on 2 devices simultaneously', 'Full HD streaming', 'Offline downloads']
  },
  {
    id: 'plan-premium',
    name: 'Premium Ultra HD',
    price: 14.99,
    quality: '4K + HDR',
    screens: 4,
    ads: false,
    features: ['Cinematic 4K streaming', 'Dolby Atmos & HDR support', 'Watch on 4 devices simultaneously', 'Unlimited downloads & offline play', 'AI Subtitle generation', 'Priority support']
  }
];
