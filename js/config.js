/**
 * MediaSave — Configuration
 * -------------------------
 * Holds supported direct public media extensions, same-origin sample file,
 * and hostnames that require an official API (for clear error messaging).
 */

window.MEDIASAVE_CONFIG = {
  /**
   * Direct public media file extensions that the browser can preview
   * and download natively (without scraping or bypassing restrictions).
   */
  directMediaExtensions: {
    video: ['.mp4', '.webm', '.ogg', '.mov'],
    audio: ['.mp3', '.wav', '.m4a', '.aac', '.oga'],
    image: ['.jpg', '.jpeg', '.png', '.webp', '.gif']
  },

  /**
   * Social platforms that do not expose direct downloadable file URLs
   * to browsers without an authorized official API/backend.
   */
  restrictedPlatforms: [
    {
      name: 'YouTube',
      hostnames: ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be', 'music.youtube.com']
    },
    {
      name: 'Instagram',
      hostnames: ['instagram.com', 'www.instagram.com', 'm.instagram.com', 'instagr.am']
    },
    {
      name: 'Facebook',
      hostnames: ['facebook.com', 'www.facebook.com', 'm.facebook.com', 'fb.watch', 'web.facebook.com']
    }
  ],

  /**
   * Same-origin real image file used by the "Try Sample File" button so users
   * can test real preview + Download File saving into Downloads immediately.
   */
  directSamplePath: 'assets/youtube-preview.jpg',

  /**
   * Brief transition delay (ms) so the loading animation feels smooth.
   */
  fetchTransitionMs: 450
};
