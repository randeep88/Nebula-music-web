export const artistSections = {
  singles: {
    type: "album",
    dataKey: "singles",
  },

  "top-albums": {
    type: "album",
    dataKey: "topAlbums",
  },

  "similar-artists": {
    type: "artist",
    dataKey: "similarArtists",
  },

  "top-songs": {
    type: "song",
    dataKey: "topSongs",
  },
} as const