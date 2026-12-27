export const openArtistSection = (
  id: string,
  section: string,
  title: string
) => {
  return `/artist/${id}/${section}?title=${encodeURIComponent(title)}`
}