export const affirmations = [
  "I am enough, just as I am.",
  "I choose kindness in every interaction.",
  "My peace is my priority.",
  "I radiate positive energy.",
  "I am grateful for this moment.",
  "I trust the journey of my life.",
  "I forgive myself and others.",
  "I am open to new possibilities.",
  "I attract abundance and joy.",
  "I am surrounded by love.",
  "My heart is open to giving and receiving.",
  "I am calm, centered, and grounded.",
  "I release what no longer serves me.",
  "I create my own happiness.",
  "I am worthy of good things.",
  "I embrace the present moment.",
  "I am strong and resilient.",
  "I listen to my intuition.",
  "I am a magnet for miracles.",
  "I choose to see the good in everyone.",
  "My potential is limitless.",
  "I am at peace with my past.",
  "I welcome positive change.",
  "I am connected to the universe.",
  "I breathe in peace and breathe out stress.",
  "I am confident in my abilities.",
  "I am a source of light for others.",
  "I trust my inner wisdom.",
  "I am free to be myself.",
  "I am thankful for my blessings.",
  "I choose love over fear."
];

export function getDailyAffirmation(): string {
  const date = new Date();
  const dayOfYear = Math.floor((date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 1000 / 60 / 60 / 24);
  return affirmations[dayOfYear % affirmations.length];
}
