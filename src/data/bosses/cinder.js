/* Cinder Flats (Ancestral, Lv 11-20). Boss and sub-boss written in the regions 1 to 3 batch (C9).
   Warden Kessel keeps his name and his one-time Backlink gift (never on a team). His team is two creatures, not three:
   Ancestral's Lv 14+ kit (Name Call ward, Tend the Fire heal) made a three-creature team run about 24 rounds in the
   simulator; two at Lv 20 run about 16 (target 12 to 18). The sub-boss draws from the Cinder Flats wild list.
   D1 number pass: two creatures won by the party 9 times in 10, so Kessel's are trained (edge 1.15: HP, Attack
   and Defence x1.15, shown on the challenge screen). */
BOSSES.cinder={
 boss:{n:'Warden Kessel',title:'Keeper of the Long Hearth',rank:'Boss of Cinder Flats',
  portrait:{seed:'warden-kessel',parts:{age:'prime',face:'square',hair:'crop',beard:'braided',cloth:'armour',clothCol:'school',head:'band',mood:'stern',mark1:'scar',mark2:'none'}},
  team:[['smolt',20],['whittlin',20]],edge:1.15,glints:140,gift:'backlink',
  line:'Every name on these stones was somebody\'s. Earn yours, and I will hand you something that remembers.',
  lore:'Knows every name on the Long Hearth and says them all at midwinter. It takes until morning. Nobody has ever left early.'},
 subs:[
  {n:'Hollis Vey',title:'Kiln-Tender of the Flats',rank:'Sub-boss',
   portrait:{seed:'hollis-vey',parts:{age:'prime',hair:'sidepart',beard:'stubble',cloth:'wrap',head:'none',mood:'calm',mark1:'paint',mark2:'none'}},
   team:[['smolt',16],['zapbean',15]],glints:74,
   line:'Mind the ground, it is warm. Mind me more. The Warden only sees those who get past the kilns.',
   lore:'Keeps the kilns lit for the Warden. Comes from a family that has always been trusted with fire and never with matches.'}
 ]
};
