/* ============ Silas lines ============ */
const SIL={
 hungry:["It's hungry. It has not said so, but it's looking at your pockets.","Belly's low. I'd say something clever, but food first.","Feed it. Moral support only goes so far on an empty stomach."],
 bored:["It's bored. Play with it or it will start redecorating.","Joy is low. A few minutes of attention would be cheaper than a sulk."],
 sleepy:["It's drowsy. Let it sleep. Productivity is overrated, even for monsters.","Tired creature, short temper. Rest it."],
 sleep:["Shh. It's asleep. I'm pretending I wasn't also about to nap.","Sleeping. Don't look at it like that, you'll wake it."],
 happy:["Look at that. Healthy, fed, content. Try not to take all the credit.","It's thriving. I'd say it's you, but the evidence is thin.","Radiant. I'm choosing not to be suspicious."],
 ok:["Update received. I'm told this is how it works. I didn't feel a thing.","Doing fine. Nobody's crying, nothing's on fire. That's the whole job.","Steady. Steady is underrated.","It's content. Resist the urge to fix that."],
 evo:["It's ready to change. Dramatically. Press the button.","Something's happening to its outline. Evolve it, quickly."],
 first:["Oh. You're awake. Good. Pick an egg. They're all warm, don't read into it."],
 win:["Won. Adequate. I'll put it in the notes.","That went well. Statistically unusual, but welcome."],
 lose:["Lost. It happens. Mostly to the brave and the unprepared.","You fell over. We'll call it reconnaissance."]
};
const silasLine=k=>pick(SIL[k])

