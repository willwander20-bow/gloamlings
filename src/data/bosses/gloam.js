/* Gloam Marsh (Hollow, Lv 21-32). Boss and sub-bosses written in the regions 1 to 3 batch (C9).
   The Lantern Widow keeps her name and fields Hollow only. Sub-bosses draw from the Gloam Marsh wild list; at Lv 25 to 28
   the marsh's evolved forms are not reachable yet, so they field the first forms (the data lists those, not the evolved names). */
BOSSES.gloam={
 boss:{n:'The Lantern Widow',title:'She Who Keeps the Lights',rank:'Boss of Gloam Marsh',
  portrait:{seed:'lantern-widow',parts:{age:'old',face:'long',hair:'long',hairCol:'#d6d2ca',beard:'none',cloth:'mantle',clothCol:'school',head:'hood',mood:'calm',mark1:'none',mark2:'none'}},
  team:[['gutterglim',32],['shivlet',31],['drip',30]],glints:240,
  line:'Every light on this marsh is someone I am waiting for. You are not one of them. Not yet.',
  lore:'Lights one lantern for each person the marsh has not given back. Will not say how many there are, but buys oil in barrels.'},
 subs:[
  {n:'Wren Halloway',title:'Lamplighter of the Causeway',rank:'Sub-boss',
   portrait:{seed:'wren-halloway',parts:{age:'young',hair:'bob',beard:'none',cloth:'cloak',head:'none',mood:'weary',mark1:'freckles',mark2:'none'}},
   team:[['gloamlet',25],['drip',24]],glints:110,
   line:'Somebody has to walk the lanterns out past the causeway. Tonight that is me, and you are in the way.',
   lore:'Walks the lanterns out at dusk and counts them home at dawn. The numbers have not always matched.'},
  {n:'Brother Sallow',title:'Bellkeeper of the Sunken Chapel',rank:'Sub-boss',
   portrait:{seed:'brother-sallow',parts:{age:'old',hair:'buzz',beard:'none',cloth:'robe',head:'hood',mood:'fierce',mark1:'rune',mark2:'none'}},
   team:[['zipwing',28],['smolt',27],['gloamlet',26]],glints:122,
   line:'The bell rings under the water every night. I am the one who answers it. She will not see you until I say so.',
   lore:'The last monk of a chapel that sank politely, one step a year. Still holds services. Attendance is damp but steady.'}
 ]
};
