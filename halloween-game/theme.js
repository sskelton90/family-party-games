// Halloween season data. Load before ../shared/net.js and the game script.
// net.js uses id, prefix and games; games use players (and may draw on places).
window.SEASON = {
  id: "halloween",
  name: "Halloween",
  // connection codes: the TV hosts "familyparty-{game}-{CODE}". Never reuse a prefix in another season.
  prefix: "familyparty",
  // every page phones may be sent to, besides "menu" (index.html). Add a game here when it's ready.
  games: ["bubble", "pumpkin", "race", "knock", "potion", "peek", "monster", "count"],
  // up to four players, each with a character and a colour (Pumpkin Decorator has its own cast)
  players: [
    { name: "Pumpkin", face: "🎃", color: "#ff8a1f", glow: "#ff8a1f" },
    { name: "Ghost",   face: "👻", color: "#c9ecff", glow: "#4fc3f7" },
    { name: "Bat",     face: "🦇", color: "#b97bff", glow: "#b97bff" },
    { name: "Owl",     face: "🦉", color: "#9cf26b", glow: "#7ee04a" },
  ],
  // alliterative place names used so far (new games: pick from here or add more in the same style)
  places: ["Pumpkin Parade", "Cobweb Close", "Broomstick Boulevard", "Sweetie Street",
           "Haunted House", "Pumpkin Patch", "Glowy Garden", "Giggly Graveyard"],
  // the in-jokes, in this season's clothes
  gags: { pants: "Where are my pants?!", hat: "I want my hat back!" },
};
