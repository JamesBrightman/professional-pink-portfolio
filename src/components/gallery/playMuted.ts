/** Starts a video, ignoring browsers that refuse to autoplay. */
export function playMuted(video: HTMLVideoElement | null) {
  if (video) {
    // Browsers only autoplay muted videos.
    video.muted = true;
    video.play().catch(() => {});
  }
}
