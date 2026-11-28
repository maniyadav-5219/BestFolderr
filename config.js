/**
 * ✨ BIRTHDAY KEEPSAKE CONFIGURATION ✨
 * ---------------------------------------------------------
 * Edit this file to personalize the texts, wishes, and names!
 * All your 7 photos, 2 mini-videos, and audio recording have
 * been hooked up below.
 */

window.BIRTHDAY_CONFIG = {
  // 1. Who is this for & who made it?
  friendName: "[HER NAME]", // 👈 REPLACE WITH HER REAL NAME (e.g. "Ananya", "Sara", "Riya")
  friendNickname: "[HER NICKNAME]", // 👈 OPTIONAL: cute nickname (e.g. "Sunshine", "Drama Queen")
  senderName: "[YOUR NAME]", // 👈 REPLACE WITH YOUR NAME / NICKNAME
  birthdayDateLabel: "A Special Day ✨",
  pageTitle: "Happy Birthday ✨ A Little Keepsake For You",

  // 2. Entrance Cover (the sealed keepsake screen)
  entrance: {
    badge: "A Little Something For You",
    headline: "Happy Birthday",
    subtext:
      "A tiny corner of the internet filled with our captured moments, soft memories, and little notes—crafted just for you.",
    buttonText: "Tap to Open Your Keepsake ✨",
  },

  // 3. Optional Background Music (or built-in soft music-box chimes)
  backgroundMusic: {
    src: "", // leave empty to use built-in sweet music-box chimes
    title: "Dreamy Birthday Chimes",
  },

  // 4. Chapter 1: Interactive Birthday Cake
  cake: {
    eyebrow: "Chapter 01 • Make a Wish",
    title: "Close your eyes & blow out the candles",
    instruction: "Tap each candle (or use the blow button) to make your birthday wish!",
    blowButtonText: "Blow Out Candles ✨",
    candleCount: 5,
    wishRevealedTitle: "May every single wish find its way to you ✨",
    wishRevealedText:
      "Here’s to another year of spontaneous plans, laughing until our stomachs hurt, and you shining as effortlessly bright as you always do.",
  },

  // 5. Chapter 2: Pop the Dream Bubbles (Interactive Compliments & Inside Jokes)
  bubbles: {
    eyebrow: "Chapter 02 • Pop For Little Notes",
    title: "Tap the floating bubbles",
    subtitle: "Each one holds a tiny reminder of why having you in my life is so special.",
    items: [
      {
        label: "Your Smile",
        emoji: "🌸",
        note: "Your smile has this effortless warmth that can instantly reset even the most hectic day.",
      },
      {
        label: "100% Real",
        emoji: "✨",
        note: "Thank you for always listening without judgment and being someone I can always be myself around.",
      },
      {
        label: "Our Chaos",
        emoji: "🫧",
        note: "Nobody else turns random everyday moments and conversations into pure comedy quite like you.",
      },
      {
        label: "Your Heart",
        emoji: "🦋",
        note: "The genuine kindness and care you show to people around you is truly rare and special.",
      },
      {
        label: "Main Character",
        emoji: "🌙",
        note: "Reminder: You deserve all the peace, soft moments, and exciting adventures this year.",
      },
      {
        label: "Always Grateful",
        emoji: "🎀",
        note: "Even during busy schedules, knowing you're in my corner means the world to me.",
      },
    ],
  },

  // 6. Chapter 3: Polaroid Memory Scrapbook (Photos + Mini-Videos + Captions)
  // 📸 We hooked up your 7 Photos + 2 Live Videos here!
  scrapbook: {
    eyebrow: "Chapter 03 • Scrapbook Pages",
    title: "Polaroids & Captured Moments",
    subtitle:
      "Tap any photo or video card to open it full-screen and relive the moment ✨",
    memories: [
      {
        type: "photo",
        src: "assets/photos/WhatsApp Image 2026-11-28 at 10.46.31 PM.jpeg",
        date: "Special Memory",
        caption: "Golden hour and your brightest smile",
        handwrittenNote:
          "Looking at this always reminds me of how lighthearted and easy everything feels when we hang out.",
        tapeColor: "blush",
        tilt: "-2.5deg",
      },
      {
        type: "video",
        src: "assets/photos/WhatsApp Video 2026-11-28 at 10.46.31 PM.mp4",
        date: "Live Moment 🎥",
        caption: "A captured memory in motion",
        handwrittenNote:
          "Photos are sweet, but having this little video memory makes it feel like it was just yesterday.",
        tapeColor: "gold",
        tilt: "2deg",
      },
      {
        type: "photo",
        src: "assets/photos/WhatsApp Image 2026-11-28 at 10.46.31 PM (1).jpeg",
        date: "Favorite Vibe",
        caption: "One of those moments that became an instant favorite",
        handwrittenNote:
          "Proof that the simplest days end up being the ones we remember and smile about the most.",
        tapeColor: "lavender",
        tilt: "-1.8deg",
      },
      {
        type: "video",
        src: "assets/photos/WhatsApp Video 2026-11-28 at 10.46.31 PM (1).mp4",
        date: "Memory Reel 🎬",
        caption: "Another little video snapshot",
        handwrittenNote:
          "Because the best moments are the candid ones you never planned to record in the first place.",
        tapeColor: "mint",
        tilt: "2.2deg",
      },
      {
        type: "photo",
        src: "assets/photos/WhatsApp Image 2026-11-28 at 10.46.31 PM (2).jpeg",
        date: "Good Times",
        caption: "Just pure good energy right here",
        handwrittenNote:
          "No matter what's going on, talking with you always brings a sense of calm and a lot of laughter.",
        tapeColor: "blush",
        tilt: "-2deg",
      },
      {
        type: "photo",
        src: "assets/photos/WhatsApp Image 2026-11-28 at 10.46.31 PM (3).jpeg",
        date: "Unfiltered Us",
        caption: "A comfort memory",
        handwrittenNote:
          "It's rare to find someone who matches your frequency so naturally. Very grateful for this bond.",
        tapeColor: "gold",
        tilt: "1.5deg",
      },
      {
        type: "photo",
        src: "assets/photos/WhatsApp Image 2026-11-28 at 10.46.31 PM (4).jpeg",
        date: "Memories",
        caption: "Cherished chapters of us",
        handwrittenNote:
          "Time flies by, but moments like these are permanently etched in my favorite memories.",
        tapeColor: "lavender",
        tilt: "-1.5deg",
      },
      {
        type: "photo",
        src: "assets/photos/WhatsApp Image 2026-11-28 at 10.46.31 PM (5).jpeg",
        date: "Timeless",
        caption: "The effortless aesthetic",
        handwrittenNote:
          "You bringing all your elegance and charm into the frame, as always!",
        tapeColor: "mint",
        tilt: "2deg",
      },
      {
        type: "photo",
        src: "assets/photos/WhatsApp Image 2026-11-28 at 10.46.31 PM (6).jpeg",
        date: "To Many More",
        caption: "Cheers to all the memories ahead",
        handwrittenNote:
          "Can't wait to add so many more Polaroids and adventures to our collection this year.",
        tapeColor: "blush",
        tilt: "-2deg",
      },
    ],
  },

  // 7. Chapter 4: Voice Note Jukebox
  // 🎙️ We connected your WhatsApp Audio recording right here!
  voiceNotes: {
    eyebrow: "Chapter 04 • Voice Note For You",
    title: "A Little Recording For Your Day",
    subtitle:
      "Put on your earphones or hit play right here—a personal voice note recorded just for your birthday.",
    tracks: [
      {
        title: "Press play for your special voice message",
        subtitle: "A personal birthday note 🎙️",
        durationHint: "Voice note",
        src: "assets/audio/WhatsApp Audio 2026-11-28 at 10.53.19 PM.mp4",
        note: "Recorded straight from the heart. Hit play anytime you want to hear it!",
      },
    ],
  },

  // 8. Chapter 5: Handwritten Keepsake Letter
  letter: {
    eyebrow: "Chapter 05 • From Me To You",
    title: "A Little Note On Paper",
    tapToOpenLabel: "Tap to Unfold the Letter 💌",
    salutation: "Dear [HER NAME],", // 👈 REPLACE WITH HER NAME OR NICKNAME
    paragraphs: [
      "Happy, happy birthday! I wanted to put together something you could keep, revisit, and smile at whenever you feel like—something a little more thoughtful than a standard text message.",
      "Having a friend like you is truly one of the warmest blessings. You have this effortless way of making the people around you feel comfortable, cheered for, and genuinely appreciated.",
      "Thank you for every deep conversation, every random burst of laughter, and every quiet moment where just having you around made the day better.",
      "As you step into another beautiful year, I hope life treats you with gentleness, brings you closer to everything you've been working toward, and surrounds you with genuine happiness.",
      "No matter where life takes us or how busy things get, you will always have an unshakeable friend and cheerleader in me. Have the happiest birthday today!",
    ],
    signOff: "With warmest wishes & gratitude,",
    signature: "[YOUR NAME] ✨", // 👈 REPLACE WITH YOUR NAME
  },

  // 9. Chapter 6: Playful Finale & Redeemable Treat Coupons
  finale: {
    eyebrow: "Chapter 06 • One Last Thing",
    question: "Do you promise to celebrate yourself extra big today?",
    yesButton: "Pinky Promise! ✨",
    noButton: "Hmm, maybe later 🙈",
    noDodges: [
      "Wait—try the other button! 👀",
      "Nice try! Today is all about you 🎀",
      "Nope, dodging is not permitted! ✨",
      "Okay okay, you know the answer 😄",
    ],
    couponsTitle: "Your Birthday Treat Vouchers 🎟️",
    couponsSubtitle:
      "Tap any voucher to claim & stamp it—valid anytime, no expiry date!",
    coupons: [
      {
        id: "coffee-treat",
        title: "Coffee & Dessert Date",
        detail: "Your favorite beverage + any dessert you pick, completely on me.",
        tag: "Anytime • On Me",
      },
      {
        id: "movie-hangout",
        title: "Your Choice Hangout",
        detail: "Long drive, favorite food spot, or movie watch—100% your call.",
        tag: "Your Pick",
      },
      {
        id: "pep-talk",
        title: "Emergency Hype & Rant Pass",
        detail: "Redeem whenever you need instant moral support, a cheer-up, or a vent session.",
        tag: "Unlimited Uses",
      },
    ],
  },
};
