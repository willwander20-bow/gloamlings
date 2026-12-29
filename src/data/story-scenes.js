/* ============ story scenes ============ */
/* Played by js/story.js. A scene is a list of screens; a screen is a list of [who, words]: '' narrates, 'W' is the
   Warden or sub-boss in the scene, 'Silas' is Silas. One or two short lines a screen.
   MEET_SCENE: by character name, before the first time you see their challenge screen (which then shows their line).
   KEY_SCENE: by region id, after its Warden falls. The last screen is shown over the star chart. */
const MEET_SCENE={
 'Pell Rushwick':[
  [['','The ferry stops one step short of the bank. The rope is held very tightly.'],['Silas','I asked about swimming. We are not to ask about swimming.']]],
 'Old Mudge':[
  [['','What you took for a stump opens one eye. A frog on its shoulder does the same.']],
  [['W','Hush, all of you. We have company.'],['','The frogs stop at once.']]],
 'Hollis Vey':[
  [['','Nine kilns, all lit. Hollis walks the row with a hand out, feeling for the one that is lying.'],['Silas','No matches anywhere. There is a sign about it.']]],
 'Warden Kessel':[
  [['','The Long Hearth runs further than the light does. Every stone in it has a name.']],
  [['','Kessel is reading them under the breath, and finishes the row before looking up.'],['Silas','Do not interrupt. It has to be all of them.']]],
 'Wren Halloway':[
  [['','A line of lanterns comes along the causeway, with one person under all of them.'],['W','Forty-one out. Forty-one home, if I am lucky.']]],
 'Brother Sallow':[
  [['','The chapel roof is just above the water. Somebody is sitting on it, holding a hymn book open to dry.'],['Silas','The service starts at seven. Bring boots.']]],
 'The Lantern Widow':[
  [['','The path ends at a jetty hung with lanterns. There are far too many to count, and one empty hook.']],
  [['','She is filling the last one from a barrel of oil. She does not spill any.'],['Silas','I counted the barrels instead. I wish I had not.']]],
 'Kestrel Vane':[
  [['','The highest rock has a person on it. The person has a metal pole.'],['Silas','Eleven strikes so far. I am told nine were useful.']]],
 'Brannoch Hale':[
  [['','A finger goes to a pair of lips. Somewhere above, a pebble thinks about it.'],['Silas','(I am whispering this.)']]],
 'Thane Orrin':[
  [['','Thunder says something rude. The Thane shouts something ruder back at it.']],
  [['W','Same time next year, then!'],['','The clouds grumble off. Orrin turns round, delighted to have somebody else to argue with.']]],
 'Clerk Imbry Fosse':[
  [['','The queue goes twice round the building. At the front of it is a desk. At the desk is a bell you may not ring.'],['Silas','I asked what it is for. They said it is a queue.']]],
 'Odile Marchbank':[
  [['','Three bells ring, one after another, each exactly as late as the last.'],['W','There. Perfect disagreement.']]],
 'Provost Mirela Strand':[
  [['','The hall is precisely as long as it should be. You can see where it was not.']],
  [['','The Provost lays a rule along the floor, then along your shadow, and writes down both.'],['Silas','She has corrected my notes. She was right.']]],
 'Tamsin Ashlock':[
  [['','Somebody is lying flat against a standing stone with a stick of charcoal, laughing at it.'],['Silas','I have read that one. I will not be copying it down.']]],
 'Brother Cadmus Vell':[
  [['','The monk does not speak. He holds up a page with a great deal written round the edges.'],['Silas','It says hello. There is a footnote.']]],
 'Sabine Overleaf':[
  [['','She stands with one hand flat over a letter in her coat, the way you would hold a door shut.'],['Silas','It has her own name on the front. I did not say anything.']]],
 'Archivist Ysolde Thorne':[
  [['','She is reading a hillside, one finger on the line, and frowning at the end of it.']],
  [['W','That is not how it finished last time.'],['','She takes a pencil from behind her ear and looks at you with interest.']]],
 'Ferryman Odo':[
  [['','A boat arrives at the exact minute, at a jetty in the middle of a field.'],['W','Lullmere! This is Lullmere! It was here this morning.']]],
 'Wendle Nodd':[
  [['','Sheep go over a gate, one at a time. The person counting them has the widest eyes you have ever seen.'],['Silas','I asked when they last slept. They laughed for some time.']]],
 'Merrin Dozing':[
  [['','She comes out to meet you with her eyes shut, steps neatly round a chair, and bows to a hat stand.'],['Silas','Nobody wake her. She has a title to defend.']]],
 'Mother Lull':[
  [['','Somebody is humming. The lake is moving in time with it, a little closer on every line.']],
  [['','She leaves the last verse unfinished to look at you. Behind her, quietly, the shore walks off.'],['Silas','It was there when I sat down.']]],
 'Reeve Brann':[
  [['','A table, a scale and a stack of receipts. One tenth of the table is missing.'],['Silas','I declared the pencil. It is a shorter pencil now.']]],
 'Old Hesketh':[
  [['','Boom, says the moor. Boom, says the drum. You could not say which one was first.'],['Silas','Mind your feet. They have started doing it too.']]],
 'Corvina Vell':[
  [['','She has a contract ready. Your name is already spelled correctly.'],['Silas','There is a line for her to sign as well. It is empty. It is empty on all of them.']]],
 'The Red Abbess':[
  [['','She is kneeling with one palm on the ground. It has been there long enough for moss to have opinions.']],
  [['W','Come closer. It likes to know who is standing on it.'],['','Under your feet, something turns over.']]],
 'Mapmaker Quill':[
  [['','A large white sheet is spread on the ground and held down with four stones. The surveyor is very proud of it.'],['Silas','They wanted to borrow paper. They did not want to borrow ink.']]],
 'Piers Absent':[
  [['','A voice is calling names to an empty field. It waits after each one, politely.'],['Silas','Something said “here”. It was not me.']]],
 'The Unnamed':[
  [['','Somebody is going through the grass on hands and knees, holding a spoon.'],['W','I remember the spoon. I put it down to pick up the spoon.']]],
 'Sir Vacant':[
  [['','A gate stands alone on the plain. There is no wall. The hinges have been oiled this morning.'],['Silas','I walked round it. He asked me to come back and do it properly.']]],
 'Margrave Null':[
  [['','You cross a very large estate. There is nothing on it, and all of it has been dusted.']],
  [['','At the far end is one chair. The Margrave is standing, so that you may have it.'],['Silas','I think that was kindness. It was hard to tell from here.']]],
 'Jory Marrow':[
  [['','It is a bright afternoon. An old man is halfway up a lighthouse, trimming the lamp.'],['W','Forty years. Never lit it in the dark yet.']]],
 'Maud Fenn':[
  [['','Two pans on a scale. She puts your bag on one and your explanation on the other.'],['Silas','The bag was heavier.']]],
 'Brother Ansel Day':[
  [['','He pours tea at the foot of the sundial. The cup is still steaming. It was steaming when the last visitor came.'],['Silas','I asked who that was. He said it was only this noon.']]],
 'Captain Isaut Brack':[
  [['','Six ships sit very still in the shallows. None of them is anchored.'],['W','They only asked me if there was water. There was water.']]],
 'Solenne Vey':[
  [['','Every lamp on the coast is lit but one. She turns that one round until it is pointing at you.']],
  [['','Your shadow goes a long way back. She reads all of it.'],['Silas','She got to the end of mine and said “oh”.']]],
 'Rook Ashby':[
  [['','You stop walking. A moment later, so do you.'],['Silas','I counted three sets of footprints. I only have the two feet.']]],
 'Mother Corvel':[
  [['','A cottage, warm and full of shelves. One whole wall is left-hand gloves.'],['Silas','She has my other pencil. She will not say where she found it.']]],
 'Silvan Hatch':[
  [['','A man on a ladder is painting a signpost. It already points in four directions. He is adding a fifth.'],['Silas','We have passed him twice. He waved both times.']]],
 'Dame Averil Marr':[
  [['','The Hall has forty windows and no light in any of them. She is standing guard with her back to the door.'],['Silas','I asked who she was guarding. She changed the subject.']]],
 'Corin Vesh':[
  [['','A long table is laid for two. One of the places has thirty years of dust on it.']],
  [['','Corin stands up from the other, straightens a coat that is slightly too big, and looks past you at the door.'],['Silas','Nobody else was coming. We both checked.']]]
};
const KEY_SCENE={
 reed:[
  [['W','Well. You have grown something after all.'],['','Old Mudge reaches under the reeds and brings up a sliver of old metal.']],
  [['W','I was asked to mind this for an afternoon. The frogs and I have grown fond of it.']],
  [['','The piece is warm. Over the water, a few dark stars come back on.'],['Silas','One of eleven. I will start a page.']]],
 cinder:[
  [['W','Earned. I will cut your name this evening.'],['','Kessel lifts a hearthstone. Under it, wrapped in cloth, is a piece of the key.']],
  [['W','We broke it so that nobody could come and take them. Keep yours close.']],
  [['','You take the piece, cloth and all.'],['Silas','Two. They are very fond of the creatures here. I have noted that.']]],
 gloam:[
  [['W','Not one of mine, then. But you came through the dark on your own feet.']],
  [['','She opens a lantern. The light inside it was a piece of the key.'],['W','My lights keep the Gloam off. So do your little ones. They were always good at it.']],
  [['Silas','Three. She had another lantern lit before we were off the causeway.']]],
 ridge:[
  [['W','Ha! Did not see that coming. Nobody up here ever does.'],['','Orrin pulls a piece of the key off the end of a lightning rod.']],
  [['W','Storms go round that plateau. Never over it. I used to think that was funny.']],
  [['Silas','Four. I have never thought it was funny.']]],
 tallyholm:[
  [['W','Your victory is in order. I checked.'],['','She unlocks eleven drawers. The piece is in the last one.']],
  [['W','Eleven pieces, eleven holders, no meetings. It was a very good system. You are the first thing to go wrong with it.']],
  [['W','You might consider stopping at five.'],['Silas','Five. She made me sign for it.']]],
 inkfells:[
  [['','The Archivist rubs your name off the blank stone.'],['W','I was so sure of that one.']],
  [['W','There is one stone here I let nobody copy. It is about the gate.'],['Silas','What does it say?']],
  [['W','It says please.'],['','The piece she hands you still has pencil on it. That makes six.']]],
 lullmere:[
  [['W','Hush now. You won. The lake will settle.'],['','The water draws back. A piece of the key is lying where the shore used to be.']],
  [['W','I dream about the gate most nights. You are standing at it, and you look so pleased.']],
  [['Silas','Seven. I asked her how the dream ends. She sang instead.']]],
 heartmoor:[
  [['W','There. Yours has slowed down. The moor’s has not.'],['','She holds out the piece, and does not let go of it straight away.']],
  [['W','You won it fairly, so take it. But do not open the gate. I am asking, and I do not ask.']],
  [['Silas','Eight. I had a joke for this one. I will save it.']]],
 nullreach:[
  [['','The Margrave holds out an empty hand. After a while there is a piece of the key in it.']],
  [['W','I have looked after nothing for a long time. I know exactly what it weighs. Leave the gate shut.']],
  [['W','You are not going to. I can hear it from here.'],['Silas','Nine. I did not take notes.']]],
 candlecoast:[
  [['W','So that is what you really are. Good. I had hoped so.'],['','She unscrews the great lamp. The piece is behind the glass.']],
  [['W','Now tell me you will not open it.'],['','You say nothing. Your shadow does not move.']],
  [['W','Honest, at least. Then be kind as well, and stop here.'],['Silas','Ten. She looked at my shadow too.']]],
 veilwood:[
  [['W','I always wondered if I would be any good when it counted.'],['','Corin takes off the master’s coat. The last piece is sewn into the lining.']],
  [['W','I was left one instruction. Never let anybody finish the key. Please do not go up there.']],
  [['','Eleven pieces, all warm, all leaning toward each other.'],['Silas','Eleven. I have wanted that gate back for so long. I have stopped being sure why.']]]
};
/* Silas, the first time the Brood House is open to you (js/breeding.js): [art, words]. The numbers come from BREED.
   art: fire, house, keeper, pair or egg. */
const BROOD_SCENE=[
 ['fire','Sit. Somebody has moved into Gloam Marsh. I went to investigate, thoroughly, from behind a tree. She brought the tree a cup of tea.'],
 ['keeper','This is Nan Puddock. She has opened the Brood House. It is a respectable establishment. She said so before I had asked anything.'],
 ['pair',`You leave her two Gloamlings who trust you, and ${BREED.gl} glints. Later there is an egg. I asked how. She got out a diagram.`],
 ['pair',`I left before the diagram, but after the rules. Lv ${BREED.lv[0]} to ${BREED.lv[1]}, ${BREED.bond} bond, and one school, or two with no quarrel. She will not referee.`],
 ['egg','The baby takes after one of them. A coin toss, leaning to the higher level. Nobody knows which until it hatches. She takes no bets. I asked.'],
 ['egg','Same school, and it comes out a little stronger. Different schools, and it learns two of the other one\u2019s moves. Choose your in-laws.'],
 ['house',`Most of a day with her, then a night for the egg. After that the parents want ${BREED.rest[0]} to ${BREED.rest[1]} days off. Nobody will tell me why that long.`],
 ['house','She is in Gloam Marsh, under Points of interest. Knock loudly. And if she reaches for the diagram, you have somewhere to be.']
];
