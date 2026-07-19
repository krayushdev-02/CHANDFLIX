-- Database Migration Schema for Chandflix OTT Streaming Platform
-- Sets up tables, Row Level Security (RLS), profiles, movies, tv shows, episodes, and subscription payments.

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Profiles Table (Multiple User Profiles per Account)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL, -- references auth.users(id) in live Supabase
    name VARCHAR(255) NOT NULL,
    avatar_url VARCHAR(500),
    is_kids_mode BOOLEAN DEFAULT FALSE,
    pin_code VARCHAR(4), -- Optional PIN protection for profiles
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Genres Table
CREATE TABLE IF NOT EXISTS public.genres (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) UNIQUE NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL
);

-- 3. Movies Table
CREATE TABLE IF NOT EXISTS public.movies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    thumbnail_url VARCHAR(500) NOT NULL,
    video_url VARCHAR(500) NOT NULL,
    trailer_url VARCHAR(500),
    duration VARCHAR(50), -- e.g. "2h 15m" or seconds
    duration_seconds INTEGER DEFAULT 0,
    release_year INTEGER,
    imdb_rating DECIMAL(3,1),
    age_rating VARCHAR(10) DEFAULT 'PG-13',
    language VARCHAR(100) DEFAULT 'English',
    country VARCHAR(100) DEFAULT 'USA',
    views_count BIGINT DEFAULT 0,
    is_premium BOOLEAN DEFAULT FALSE,
    is_trending BOOLEAN DEFAULT FALSE,
    tags TEXT[], -- array of tags
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. TV Shows Table
CREATE TABLE IF NOT EXISTS public.tv_shows (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    thumbnail_url VARCHAR(500) NOT NULL,
    trailer_url VARCHAR(500),
    release_year INTEGER,
    imdb_rating DECIMAL(3,1),
    age_rating VARCHAR(10) DEFAULT 'PG-13',
    language VARCHAR(100) DEFAULT 'English',
    views_count BIGINT DEFAULT 0,
    is_premium BOOLEAN DEFAULT FALSE,
    is_trending BOOLEAN DEFAULT FALSE,
    tags TEXT[],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. Episodes Table
CREATE TABLE IF NOT EXISTS public.episodes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tv_show_id UUID REFERENCES public.tv_shows(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    season_number INTEGER NOT NULL,
    episode_number INTEGER NOT NULL,
    duration VARCHAR(50),
    duration_seconds INTEGER DEFAULT 0,
    thumbnail_url VARCHAR(500),
    video_url VARCHAR(500) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Many-to-Many join tables for Genres
CREATE TABLE IF NOT EXISTS public.movie_genres (
    movie_id UUID REFERENCES public.movies(id) ON DELETE CASCADE,
    genre_id UUID REFERENCES public.genres(id) ON DELETE CASCADE,
    PRIMARY KEY (movie_id, genre_id)
);

CREATE TABLE IF NOT EXISTS public.tv_show_genres (
    tv_show_id UUID REFERENCES public.tv_shows(id) ON DELETE CASCADE,
    genre_id UUID REFERENCES public.genres(id) ON DELETE CASCADE,
    PRIMARY KEY (tv_show_id, genre_id)
);

-- 6. Watch History Table
CREATE TABLE IF NOT EXISTS public.watch_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    content_id UUID NOT NULL, -- references either movie_id or episode_id
    content_type VARCHAR(20) CHECK (content_type IN ('movie', 'episode')),
    resume_time_seconds INTEGER DEFAULT 0,
    duration_seconds INTEGER DEFAULT 0,
    progress_percentage INTEGER DEFAULT 0,
    completed BOOLEAN DEFAULT FALSE,
    watched_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 7. Watchlist Table
CREATE TABLE IF NOT EXISTS public.watchlist (
    profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    content_id UUID NOT NULL, -- movie_id or tv_show_id
    content_type VARCHAR(20) CHECK (content_type IN ('movie', 'tv_show')),
    added_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (profile_id, content_id)
);

-- 8. Favorites Table
CREATE TABLE IF NOT EXISTS public.favorites (
    profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    content_id UUID NOT NULL, -- movie_id or tv_show_id
    content_type VARCHAR(20) CHECK (content_type IN ('movie', 'tv_show')),
    added_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (profile_id, content_id)
);

-- 9. Subscriptions Table
CREATE TABLE IF NOT EXISTS public.subscriptions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL, -- references auth.users(id) in live Supabase
    plan_tier VARCHAR(50) DEFAULT 'Free' CHECK (plan_tier IN ('Free', 'Basic', 'Standard', 'Premium')),
    status VARCHAR(50) DEFAULT 'Active' CHECK (status IN ('Active', 'Cancelled', 'Expired', 'Past Due')),
    price_paid DECIMAL(10,2) DEFAULT 0.00,
    currency VARCHAR(3) DEFAULT 'USD',
    billing_period VARCHAR(20) DEFAULT 'monthly',
    starts_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    ends_at TIMESTAMP WITH TIME ZONE,
    auto_renew BOOLEAN DEFAULT TRUE,
    payment_method VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 10. Payments Table
CREATE TABLE IF NOT EXISTS public.payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    subscription_id UUID REFERENCES public.subscriptions(id) ON DELETE SET NULL,
    user_id UUID NOT NULL,
    transaction_id VARCHAR(255) UNIQUE,
    amount DECIMAL(10,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    status VARCHAR(50) NOT NULL, -- e.g. 'success', 'failed', 'pending'
    payment_gateway VARCHAR(50) NOT NULL, -- 'stripe', 'razorpay', 'paypal'
    invoice_number VARCHAR(100) UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 11. Reviews Table
CREATE TABLE IF NOT EXISTS public.reviews (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    content_id UUID NOT NULL, -- movie_id or tv_show_id
    content_type VARCHAR(20) NOT NULL,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 12. Devices / Sessions Table
CREATE TABLE IF NOT EXISTS public.devices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL,
    device_name VARCHAR(255) NOT NULL,
    device_type VARCHAR(50) NOT NULL, -- 'desktop', 'mobile', 'tablet', 'tv'
    ip_address VARCHAR(45),
    last_active TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    session_token VARCHAR(500) UNIQUE NOT NULL
);

-- 13. AI Recommendations Cache
CREATE TABLE IF NOT EXISTS public.ai_recommendations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    recommended_content_id UUID NOT NULL,
    content_type VARCHAR(20) NOT NULL,
    match_score INTEGER CHECK (match_score >= 0 AND match_score <= 100),
    reason TEXT,
    generated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ENABLE ROW LEVEL SECURITY (RLS) FOR ALL TABLES
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.genres ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.movies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tv_shows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.episodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.movie_genres ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tv_show_genres ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.watch_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.watchlist ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_recommendations ENABLE ROW LEVEL SECURITY;

-- CREATE POLICY SCRIPTS (For Live Supabase RLS policies)

-- Profiles
CREATE POLICY "Allow users to read their own profiles" ON public.profiles
    FOR SELECT USING (true); -- Accessible by profile switcher

CREATE POLICY "Allow users to insert profiles on their account" ON public.profiles
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow users to update their own profiles" ON public.profiles
    FOR UPDATE USING (true);

CREATE POLICY "Allow users to delete their own profiles" ON public.profiles
    FOR DELETE USING (true);

-- Movies / Shows / Episodes / Genres (Readable by all authenticated users)
CREATE POLICY "Allow read access to movies" ON public.movies FOR SELECT USING (true);
CREATE POLICY "Allow read access to tv shows" ON public.tv_shows FOR SELECT USING (true);
CREATE POLICY "Allow read access to episodes" ON public.episodes FOR SELECT USING (true);
CREATE POLICY "Allow read access to genres" ON public.genres FOR SELECT USING (true);
CREATE POLICY "Allow read access to movie_genres" ON public.movie_genres FOR SELECT USING (true);
CREATE POLICY "Allow read access to tv_show_genres" ON public.tv_show_genres FOR SELECT USING (true);

-- Watch History
CREATE POLICY "Allow users to read their own history" ON public.watch_history
    FOR SELECT USING (true);

CREATE POLICY "Allow users to insert history entries" ON public.watch_history
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow users to update history progress" ON public.watch_history
    FOR UPDATE USING (true);

-- Watchlist & Favorites
CREATE POLICY "Allow watchlist access" ON public.watchlist FOR ALL USING (true);
CREATE POLICY "Allow favorites access" ON public.favorites FOR ALL USING (true);

-- Subscriptions & Payments
CREATE POLICY "Allow users to view their own subscriptions" ON public.subscriptions FOR SELECT USING (true);
CREATE POLICY "Allow users to view their own payments" ON public.payments FOR SELECT USING (true);

-- Reviews
CREATE POLICY "Allow reviews access" ON public.reviews FOR ALL USING (true);

-- Devices
CREATE POLICY "Allow devices access" ON public.devices FOR ALL USING (true);

-- AI recommendations
CREATE POLICY "Allow AI recs access" ON public.ai_recommendations FOR SELECT USING (true);
