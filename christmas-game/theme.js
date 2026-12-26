// Christmas season data. Load before ../shared/net.js and the game script.
// net.js uses id, prefix and games; games use players, places and gags.
window.SEASON = {
  id: "christmas",
  name: "Christmas",
  // connection codes: the TV hosts "familyxmas-{game}-{CODE}", so a Halloween phone can never join a
  // Christmas TV (or the other way round). Never reuse a prefix in another season.
  prefix: "familyxmas",
  // every page phones may be sent to, besides "menu" (index.html). Add a game here when it's ready,
  // in the same pull request that adds its card to index.html.
  games: ["cracker", "band", "snowman", "globe", "icing", "unwrap", "sleigh", "lights", "chimney", "reindeer", "crush", "cocoa"],
  // six characters to pick from, each with a colour; up to four play at once. The cast is the children's own toys
  // (pictures in shared/art/toys/, drawn by shared/cast.js); face is the emoji stand-in for text-only places.
  players: [
    { name: "Doggy",     toy: "doggy",     face: "🐶", color: "#bfe9ff", glow: "#7fd0ff" },
    { name: "Wendy",     toy: "wendy",     face: "⛑️", color: "#ffd23f", glow: "#ffc400" },
    { name: "Phil",      toy: "phil",      face: "🧑‍🌾", color: "#57d07a", glow: "#3fc463" },
    { name: "Fluffhorn", toy: "fluffhorn", face: "🦄", color: "#ff8fc8", glow: "#ff5fae" },
    { name: "Capy",      toy: "capy",      face: "🦫", color: "#bda6ff", glow: "#9b7bff" },
    { name: "Marshall",  toy: "marshall",  face: "🐾", color: "#ff7466", glow: "#ff4d3d" },
  ],
  menuHold: 700,   // ms a phone's 🎮 button must be held to leave a game (a stray tap does nothing)
  // alliterative place names for streets, rooms and scenes
  places: ["Tinsel Terrace", "Candy Cane Close", "Snowball Street", "Jingle Junction",
           "Gingerbread Grove", "Frosty Fields", "Mistletoe Meadow", "Pudding Parade"],
  // the in-jokes, in Christmas clothes. Thieves are cheeky extra characters, never a player.
  gags: {
    pants: "Where are my pants?!",          // pants blown away in a blizzard, out of a cracker, out of a present
    hat: "I want my hat back!",             // a paper hat or Santa hat swiped, then given back
    thieves: [{ name: "Robin", face: "🐦" }, { name: "Rudolph", face: "🦌" }],
  },
  // the TV announcer's voice, used by KIT.say (speechSynthesis, en-GB). A pitch far from 1 makes
  // synthetic voices sound robotic. prefer: voice-name fragments to try first, e.g. ["Libby", "Google UK English Female"];
  // empty means KIT picks the most natural voice the device has. voices.html picks one per device instead.
  voice: { lang: "en-GB", pitch: 1.05, rate: 1.0, prefer: [] },
};
