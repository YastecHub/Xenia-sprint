// The crew: plain data (no "use client") shared by the intro, the /meet page and anything else that introduces the characters.
export type Mood = { key: string; label: string; say: string; anim: string };
export const MOODS: Record<string, Mood> = {
  happy: { key: "happy", label: "Happy", say: "Hi! Ready to learn?", anim: "mo-hop" },
  cheer: { key: "cheer", label: "Excited", say: "Let's go!", anim: "mo-jacks" },
  proud: { key: "proud", label: "Proud", say: "I got every answer right!", anim: "mo-proud" },
  shy: { key: "shy", label: "Shy", say: "Oh... hello there.", anim: "mo-shy" },
  sleepy: { key: "sleepy", label: "Sleepy", say: "Five more minutes of revision...", anim: "mo-sleep" },
  curious: { key: "curious", label: "Curious", say: "Wait, why does that happen?", anim: "mo-curious" },
  dance: { key: "dance", label: "Dancing", say: "Streak saved. Time to dance!", anim: "mo-dance" },
  victory: { key: "victory", label: "Victory", say: "Level cleared!", anim: "mo-victory" },
  point: { key: "point", label: "Pointing", say: "Your turn. Try this one!", anim: "mo-point" },
  spin: { key: "spin", label: "Playful", say: "Whee!", anim: "mo-hop" },
};
/** Characters that have a pointing-and-winking picture. */
export const POINTERS = ["bear", "cat", "bunny", "panda", "frog", "penguin", "girl", "fox"];
export type Crew = { id: string; name: string; line: string; plan: string[] };
/** Intro order: Zen first, then the ones that point and wink, then the rest. `line` is what their voice says. */
export const CREW: Crew[] = [
  { id: "zen", name: "Zen the bee", line: "Hi, I'm Zen! Let's study together!", plan: ["happy"] },
  { id: "bear", name: "Bruno the bear", line: "Hi, I'm Bruno! I got every answer right today!", plan: ["point", "happy", "point", "proud", "point", "dance"] },
  { id: "cat", name: "Mimi the cat", line: "Meow, I'm Mimi! How are you doing?", plan: ["point", "curious", "point", "spin", "point", "happy"] },
  { id: "bunny", name: "Poppy the bunny", line: "Hi hi, I'm Poppy! Let's hop to it!", plan: ["point", "cheer", "point", "shy", "point", "victory"] },
  { id: "panda", name: "Panko the panda", line: "Hello, I'm Panko. Revision is easy when you take it slow.", plan: ["point", "happy", "point", "dance", "point", "proud"] },
  { id: "frog", name: "Fenn the frog", line: "Ribbit! I'm Fenn. Watch me jump through this quiz!", plan: ["point", "spin", "point", "cheer", "point", "proud"] },
  { id: "penguin", name: "Pebble the penguin", line: "Oh, hello! I'm Pebble. Nice to meet you!", plan: ["point", "shy", "point", "dance", "point", "victory"] },
  { id: "fox", name: "Rusty the fox", line: "Hey, I'm Rusty. Your turn, you've got this!", plan: ["point", "curious", "point", "cheer", "point", "proud"] },
  { id: "girl", name: "Amina", line: "Hi, I'm Amina! Ready to learn something new?", plan: ["point", "happy", "point", "shy", "point", "dance"] },
  { id: "elephant", name: "Tembo the elephant", line: "Hello, I'm Tembo! I never forget what I study!", plan: ["happy", "proud", "cheer"] },
  { id: "boy", name: "Tobi", line: "Hey, I'm Tobi! Race you to the top of the league!", plan: ["cheer", "victory", "happy"] },
  { id: "braids", name: "Ada", line: "Hi, I'm Ada! One more question, and then another!", plan: ["happy", "cheer", "proud"] },
  { id: "lion", name: "Leo the lion", line: "I am Leo! Level cleared, victory is ours!", plan: ["proud", "victory", "happy"] },
  { id: "pig", name: "Rosie the pig", line: "Oink, I'm Rosie! Streak saved, time to dance!", plan: ["cheer", "dance", "happy"] },
  { id: "koala", name: "Kiko the koala", line: "G'day, I'm Kiko. No worries, we'll get there together.", plan: ["curious", "happy", "spin"] },
  { id: "raccoon", name: "Bandit the raccoon", line: "Hehe, I'm Bandit. Wait, why does that happen?", plan: ["victory", "cheer", "shy"] },
];
export const CREW_BY_ID: Record<string, Crew> = Object.fromEntries(CREW.map((c) => [c.id, c]));
export const ZEN_POSES = [
  { pose: "wave", label: "Hello", say: "Hi, I'm Zen. Let's study together!", anim: "mo-hop" },
  { pose: "pointer", label: "Pointing", say: "That one! Open the next lesson.", anim: "mo-point" },
  { pose: "celebrate", label: "Celebrating", say: "New streak record!", anim: "mo-victory" },
  { pose: "think", label: "Thinking", say: "Hmm, which answer is it?", anim: "mo-curious" },
  { pose: "cool", label: "Cool", say: "Exams? Easy.", anim: "mo-proud" },
  { pose: "cheer", label: "Cheering", say: "You can do it!", anim: "mo-jacks" },
  { pose: "heart", label: "Kind", say: "Proud of you today.", anim: "mo-shy" },
  { pose: "sleep", label: "Sleepy", say: "Rest well, study again tomorrow.", anim: "mo-sleep" },
] as const;
