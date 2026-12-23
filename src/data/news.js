/* ============ update news, told by Silas ============ */
/* What a returning player is shown the first time they open a new version: Silas up close with a scroll, then the scroll itself
   (js/news.js). Newest first. For the next release add one entry at the top, with the same version as VERSION in
   js/screens/guide.js; a small fix nobody would notice can go without one. Then run node tools/news-check.js.
     v     the version
     hi    what he says before he unrolls it: a line or two, dry
     list  the changelog in his words: a string is a paragraph, [title, text] is an item with a heading
   No spoilers: everyone who comes back reads this, however far they have got. */
const NEWS=[
 {v:'2.1',hi:"Good, you're back. I have news, and I would like it noted that I blushed.",
  list:["Nan Puddock has opened the Broody House in Gloam Marsh. Two Gloamlings go in, and an egg comes of it. I asked her how once. I will not be asking again.",
   ["Where","Tap Gloam Marsh in Trials and look under Points of interest. She only opens once you have beaten the Warden there. She says it lowers the tone."],
   ["Points of interest","Every region lists them now. Mostly it is the shop. It was always the shop."],
   ["The same school","The baby is a little better at everything. It will not mention it. Its parents will."],
   ["Different schools","Some schools get along and some don't. If they do, the baby picks up two moves from the parent it doesn't take after. Which one that is, you find out when it hatches. So do they."],
   ["The catch","It costs glints, it takes most of a day, and the parents want a long rest after. The baby starts at the bottom like everyone else, though it learns fast."],
   "The Guide has all of it, under Breeding. I kept it tasteful."]},
 {v:'2.0.1',hi:"There you are. I have news. It seems like someone likes you. I had them check the name twice.",
  list:["Promo codes. Somebody out there can now give you a secret word, and the word turns into presents. I was not consulted.",
   ["Where it goes","Settings, then Promo code. Settings is the gear at the top. You have walked past it every day."],
   ["What you get","Glints, or something for your Pack. I looked behind it to see where they come from. There is only more wall."],
   ["The catch","Each code works once on a save. I mention it because I have met you. It also needs an internet connection."],
   "If nobody has given you a code yet, I would not read anything into that. I would think it, quietly, but I would not say it.",
   ["This scroll","New as well. I will turn up with one whenever something changes. To read it again, look for What's new in Settings. I am not reading it out twice."]]}
];
