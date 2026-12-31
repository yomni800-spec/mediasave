/**
 * MediaSave — Configuration & Demo Preview Data
 * ---------------------------------------------
 * This file keeps supported platform rules, sample demo URLs,
 * and preview UI options in one organized place.
 * Note: All data here is strictly for frontend demo display.
 */

window.MEDIASAVE_CONFIG = {
  /**
   * Supported platforms and the hostnames we recognize.
   */
  platforms: {
    youtube: {
      id: 'youtube',
      name: 'YouTube',
      hostnames: ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be', 'music.youtube.com'],
      sampleUrl: 'https://www.youtube.com/watch?v=demo1234567',
      demo: {
        title: 'Modern Studio Desk Tour — Coastal Workspace Setup (Demo)',
        author: 'Creator Studio Showcase',
        duration: '08:42',
        thumbnail: 'assets/youtube-preview.jpg',
        options: [
          { format: 'MP4', quality: '1080p Full HD', detail: 'Video + Audio · Demo option', type: 'video' },
          { format: 'MP4', quality: '720p HD', detail: 'Balanced size · Demo option', type: 'video' },
          { format: 'MP4', quality: '480p SD', detail: 'Data saver · Demo option', type: 'video' },
          { format: 'MP3', quality: '320 kbps Audio', detail: 'Audio-only · Demo option', type: 'audio' }
        ]
      }
    },

    instagram: {
      id: 'instagram',
      name: 'Instagram',
      hostnames: ['instagram.com', 'www.instagram.com', 'm.instagram.com', 'instagr.am'],
      sampleUrl: 'https://www.instagram.com/reel/DemoReel123/',
      demo: {
        title: 'Calm Azure Coastline — Minimal Travel Reel (Demo)',
        author: '@coastline.visuals',
        duration: '00:54',
        thumbnail: 'assets/instagram-preview.jpg',
        options: [
          { format: 'MP4', quality: '1080p Reel', detail: 'Vertical HD · Demo option', type: 'video' },
          { format: 'MP4', quality: '720p Reel', detail: 'Standard HD · Demo option', type: 'video' },
          { format: 'MP3', quality: 'Audio Track', detail: 'Extracted audio · Demo option', type: 'audio' }
        ]
      }
    },

    facebook: {
      id: 'facebook',
      name: 'Facebook',
      hostnames: ['facebook.com', 'www.facebook.com', 'm.facebook.com', 'fb.watch', 'web.facebook.com'],
      sampleUrl: 'https://www.facebook.com/watch/?v=9876543210',
      demo: {
        title: 'Community Tech Meetup Highlights — Workshop Recap (Demo)',
        author: 'Open Builders Community',
        duration: '03:19',
        thumbnail: 'assets/facebook-preview.jpg',
        options: [
          { format: 'MP4', quality: '1080p HD', detail: 'Best quality · Demo option', type: 'video' },
          { format: 'MP4', quality: '720p HD', detail: 'Smooth streaming · Demo option', type: 'video' },
          { format: 'MP4', quality: '480p SD', detail: 'Compact file · Demo option', type: 'video' },
          { format: 'MP3', quality: '192 kbps Audio', detail: 'Audio-only · Demo option', type: 'audio' }
        ]
      }
    }
  },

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
   * Same-origin direct file used by the "Direct File" quick button so users
   * can test real preview + Download File saving into Downloads immediately.
   */
  directSamplePath: 'assets/youtube-preview.jpg',

  /**
   * Loading delay (in milliseconds) to demonstrate the loading state animation.
   */
  demoLoadDelayMs: 1150
};
