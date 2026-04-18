# Rugby Live - Mobile Rugby Scoreboard

A mobile-first rugby scoreboard web application built with React, TypeScript, Chakra UI, and Supabase.

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Supabase Setup

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to Settings > API to get your project URL and anon key
3. Update the `.env` file with your credentials:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 3. Database Setup

Create the `matches` table in your Supabase database with the following SQL:

```sql
CREATE TABLE matches (
  id TEXT PRIMARY KEY,
  watcher_code TEXT,
  editor_code TEXT,
  name TEXT,
  team_a TEXT,
  team_b TEXT,
  half_mins INTEGER DEFAULT 40,
  card_mins INTEGER DEFAULT 5,
  score_a INTEGER DEFAULT 0,
  score_b INTEGER DEFAULT 0,
  unconverted_a INTEGER DEFAULT 0,
  unconverted_b INTEGER DEFAULT 0,
  cards_a JSONB DEFAULT '{"White": 0, "Yellow": 0, "Red": 0}',
  cards_b JSONB DEFAULT '{"White": 0, "Yellow": 0, "Red": 0}',
  susp_a JSONB DEFAULT '[]',
  susp_b JSONB DEFAULT '[]',
  period INTEGER DEFAULT 0,
  timer_running BOOLEAN DEFAULT FALSE,
  timer_base INTEGER DEFAULT 0,
  timer_started_at BIGINT,
  events JSONB DEFAULT '[]',
  players_a JSONB DEFAULT '[]',
  players_b JSONB DEFAULT '[]',
  subs_a JSONB DEFAULT '[]',
  subs_b JSONB DEFAULT '[]',
  format_a INTEGER DEFAULT 15,
  format_b INTEGER DEFAULT 15,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  color_a TEXT DEFAULT '#4299e1',
  color_b TEXT DEFAULT '#ed8936'
);

-- Enable Row Level Security
ALTER TABLE matches ENABLE ROW LEVEL SECURITY;

-- Allow anyone to read matches (for viewers)
CREATE POLICY "Anyone can read matches" ON matches FOR SELECT USING (true);

-- Allow anyone to insert matches (for creating new matches)
CREATE POLICY "Anyone can insert matches" ON matches FOR INSERT WITH CHECK (true);

-- Allow anyone to update matches (for editors)
CREATE POLICY "Anyone can update matches" ON matches FOR UPDATE USING (true);

-- Allow anyone to delete matches (for cleanup)
CREATE POLICY "Anyone can delete matches" ON matches FOR DELETE USING (true);
```

### 4. Run the Application

```bash
npm run dev
```

## Features

- **Mobile-first design** optimized for phones and tablets
- **Real-time collaboration** with separate viewer and editor codes
- **Rugby-specific scoring** (tries, conversions, penalties, drop goals)
- **Card management** (yellow, red cards with automatic suspensions)
- **Player management** with starters and substitutes
- **Match timer** with pause/resume functionality
- **Event history** with undo functionality
- **Multi-language support** (English/French)
- **Theme customization** with multiple color schemes

## Usage

1. **Create a Match**: Enter team names and create a new match
2. **Share Codes**: Use the settings to copy viewer and editor codes
3. **Live Scoring**: Use the editor code to control the match
4. **View Match**: Use the viewer code to watch the match on another device

## Development

- Built with React 18 and TypeScript
- UI components from Chakra UI v2
- Backend powered by Supabase
- Build tool: Vite
- Mobile responsive design