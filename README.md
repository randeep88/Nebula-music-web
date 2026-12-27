
# Nebula Web — Music, Your Way.

A modern web-based music streaming application built with **Next.js and React**.

Nebula Web brings the Nebula music experience to the browser through a clean, responsive interface designed for music discovery, personal library management, and seamless playback.

What started as a personal project has evolved into a feature-rich music platform, combining a Spotify-inspired design with modern web technologies, smooth interactions, and a personalized listening experience.

## Features

- **Music Streaming** — Discover and stream songs across different genres and languages.
- **Music Discovery** — Explore trending tracks, featured playlists, new releases, daily mixes, and personalized recommendations.
- **Smart Search** — Search for songs, artists, albums, and playlists with categorized search results.
- **Artist Profiles** — Explore artist profiles, popular tracks, albums, playlists, and related content.
- **Album & Playlist Pages** — Browse tracklists, explore music collections, and start playback directly.
- **Liked Songs** — Save and manage your favourite tracks in one place.
- **Personal Library** — Organize liked songs, saved artists, albums, and playlists.
- **Custom Playlists** — Create, manage, and organize personal playlists.
- **Persistent Audio Player** — Enjoy uninterrupted playback with a persistent player interface and playback controls.
- **Queue Management** — Add tracks to the queue, play songs next, reorder upcoming tracks, and manage playback.
- **Playback Controls** — Control playback with shuffle, repeat, previous, next, and seek functionality.
- **Share Music & Discoveries** — Share songs, public playlists, artists, and albums with others.
- **Synchronized Lyrics** — View synchronized song lyrics with active-line highlighting.
- **Recently Played** — Keep track of previously played music.
- **Playback Restoration** — Restore your last played song when reopening the website.
- **Dynamic Interface** — Experience a dark UI with artwork-based colors and customizable visual themes.

## Tech Stack

- **Next.js** — React framework for building the web application.
- **React** — Component-based UI development.
- **TypeScript** — Static typing and improved code maintainability.
- **Tailwind CSS v4** — Utility-first styling.
- **Zustand** — Global state management for player and application state.
- **TanStack Query** — Server state management, API integration, and caching.
- **PanelUI Web** — UI components and interface building blocks.
- **Lucide React** — Icon library.

## Architecture & Development

Nebula Web follows a modular architecture built around reusable components, custom hooks, and centralized state management.

- **Player State Management:** Zustand manages playback state, queues, active tracks, shuffle, and repeat modes.
- **Data Fetching:** TanStack Query handles API requests, caching, and server state synchronization.
- **Audio Playback:** A centralized audio engine manages music playback and player interactions.
- **Library Management:** Dedicated hooks handle liked songs, saved media, and custom playlists.
- **Reusable Components:** Shared UI components maintain consistency across application pages and features.

## Getting Started

### Prerequisites

- Node.js
- npm
- Git

### Installation

Clone the repository:

```bash
git clone YOUR_REPOSITORY_URL
```

Navigate to the project directory:

```bash
cd nebula-web
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build

Build the application:

```bash
npm run build
```

Start the production server:

```bash
npm run start
```

## Live Demo

Explore the live application:

**[https://nebula-music.netlify.app](https://nebula-music.netlify.app)**

## About the Project

Nebula started with a simple goal: to build a music streaming experience that I would genuinely enjoy using.

Over time, the project evolved beyond a basic music player into a feature-rich platform. Developing its web version provided an opportunity to work with modern React architecture, state management, API integration, audio playback systems, and complex user interface interactions.

The primary focus has been on building an intuitive, responsive, and consistent music experience while maintaining a modular and maintainable codebase.

## Future Improvements

- Further improve the overall user experience.
- Optimize application performance and playback stability.
- Enhance music discovery and recommendation capabilities.
- Introduce additional personalization options.
- Continue improving the interface and application architecture.

## Disclaimer

Nebula is an independent personal project. It is not affiliated with, endorsed by, or associated with Spotify or any other music streaming platform.

Music availability and streaming capabilities depend on the underlying content sources and their applicable permissions. Nebula does not claim ownership of third-party music or artwork.

## Author

**Randeep Singh**

Web Developer | React Developer

---

If you find this project interesting, consider giving the repository a star.
