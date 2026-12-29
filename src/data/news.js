/* ============ update news, told by Silas ============ */
/* What a returning player is shown the first time they open a new version: Silas up close with a scroll, then the scroll itself
   (js/news.js). Newest first. For the next release add one entry at the top, with the same version as VERSION in
   js/screens/guide.js; a small fix nobody would notice can go without one. Then run node tools/news-check.js.
     v     the version
     hi    what he says before he unrolls it: a line or two, dry
     list  the changelog in his words: a string is a paragraph, [title, text] is an item with a heading
     gift  optional: items (ITEMS keys and how many) a returning player is handed with this scroll, once
   No spoilers: everyone who comes back reads this, however far they have got. */
const NEWS=[
 {v:'2.1',gift:{hamper:1},hi:"Good, you're back. I have news. Some of it is about where eggs come from, so I will be brief.",
  list:["Breeding. Two Gloamlings go in and an egg comes out. I have now been offered an explanation three times.",
   ["Somebody moved in","Nan Puddock has opened the Brood House in Gloam Marsh. Beat the Warden there and she will open the door. She says that keeps out the riffraff. She let me in anyway, eventually."],
   ["The baby","A coin toss picks which parent it takes after. One school: it is a little better at everything. Two friendly schools: it borrows two moves."],
   ["The catch","Glints, most of a day, and a long lie down for the parents. None for you. You just wait."],
   ["Points of interest","Every region lists them now. Mostly it is the shop. It was always the shop."],
   ["A present","The new neighbour sent round a hamper. I have checked it, parts of it twice. It is in your Pack, under Healing: open it once and everyone is healed, fed and close to cheerful."],
   "The Guide has all of it, under Breeding. No diagram."]},
 {v:'2.0.1',hi:"There you are. I have news. It seems like someone likes you. I had them check the name twice.",
  list:["Promo codes. Somebody out there can now give you a secret word, and the word turns into presents. I was not consulted.",
   ["Where it goes","Settings, then Promo code. Settings is the gear at the top. You have walked past it every day."],
   ["What you get","Glints, or something for your Pack. I looked behind it to see where they come from. There is only more wall."],
   ["The catch","Each code works once on a save. I mention it because I have met you. It also needs an internet connection."],
   "If nobody has given you a code yet, I would not read anything into that. I would think it, quietly, but I would not say it.",
   ["This scroll","New as well. I will turn up with one whenever something changes. To read it again, look for What's new in Settings. I am not reading it out twice."]]}
];
