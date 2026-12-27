// What the heroes say. The letters are read aloud by voice.js in a language of their own, and shown in a speech bubble.
// start: the match begins, order: sent somewhere, attack: sent to fight, kill, ult: biggest ability, death, respawn

import { ORIGINAL_LINES } from './originals.js';

export const LINES = {
  ...ORIGINAL_LINES,
  korgath: {
    start: ['Who dies first?', 'Axe is hungry!'], order: ['I walk where I want.', 'Hrm. Fine.', 'Lead me to a fight.', 'Move, or be moved.'], attack: ['Come here!', 'Stand still!', 'Mine!'],
    kill: ['Weak!', 'Next!', 'Axe wins. Again.', 'Ha! Was that all?'], ult: ['Heads up!', 'One clean cut!'], death: ['Not... enough... blood...', 'A good fight.'], respawn: ['Again! Again!', 'Now I am angry.'],
  },
  morg: {
    start: ['Dinner time.', 'Pudge smells fresh meat.'], order: ['Slowly, slowly.', 'Pudge waddles.', 'Is there food?', 'All right, all right.'], attack: ['Come to Pudge!', 'Tenderize!', 'Hold still, snack.'],
    kill: ['Delicious.', 'Needs salt.', 'One for the pot!', 'Burp.'], ult: ['Open wide!', 'All you can eat!'], death: ['Pudge... is full...', 'Bad oysters...'], respawn: ['Seconds, please.', 'Pudge never misses lunch.'],
  },
  aldric: {
    start: ['For the storm!', 'Hold the line, friends.'], order: ['Onward.', 'As duty commands.', 'The storm walks with me.', 'Understood.'], attack: ['Have at you!', 'Face the storm!', 'Steel and thunder!'],
    kill: ['Rest now.', 'The storm has passed.', 'You fought well.', 'Yield? Too late.'], ult: ['Thunder, fill my arms!', 'Now I stop holding back!'], death: ['My watch... ends...', 'Hold... without me...'], respawn: ['A knight stands up again.', 'Where was I?'],
  },
  terrok: {
    start: ['The mountain wakes.', 'Stone remembers.'], order: ['Rolling.', 'The ground agrees.', 'I am in no hurry.', 'Hmm. Uphill.'], attack: ['Crumble!', 'Feel the weight.', 'Rock beats all.'],
    kill: ['Gravel.', 'You were sand.', 'Flat.', 'Buried.'], ult: ['The earth answers!', 'Shake, little ones!'], death: ['To dust...', 'Only... erosion...'], respawn: ['Mountains grow back.', 'I was only resting.'],
  },
  ryuken: {
    start: ['One cut at a time.', 'The road leads here.'], order: ['The path is clear.', 'Like water.', 'I go.', 'A short walk.'], attack: ['Draw!', 'Be still.', 'One cut.'],
    kill: ['It is done.', 'You blinked.', 'Clean.', 'The blade sleeps.'], ult: ['Every wind at once!', 'You will not see it!'], death: ['A leaf... falls...', 'The road... ends...'], respawn: ['The road goes on.', 'Another breath.'],
  },
  boltz: {
    start: ['Bets are open!', 'Everybody duck!'], order: ['On my way, boss!', 'Short legs, long gun.', 'Got a better spot?', 'Keep your boots on!'], attack: ['Eyes on me!', 'Bang!', 'Say cheese!'],
    kill: ['Right between the ears!', 'Did you see that?', 'Easy money!', 'Next target, please!'], ult: ['Do not move. Perfect.', 'Hold that pose!'], death: ['Lucky... shot...', 'My... whiskers...'], respawn: ['Missed me?', 'Reloaded!'],
  },
  vesper: {
    start: ['They will never see me.', 'Hush. It begins.'], order: ['Quietly.', 'I was never here.', 'Through the dark.', 'As you wish.'], attack: ['Behind you.', 'Shh.', 'Close your eyes.'],
    kill: ['Sweet dreams.', 'You heard nothing.', 'A kiss goodnight.', 'Too slow.'], ult: ['One last kiss.', 'Fade away!'], death: ['The dark... takes me...', 'So... quiet...'], respawn: ['Shadows always return.', 'Did you miss me?'],
  },
  sylara: {
    start: ['The north wind is up.', 'My quiver is full.'], order: ['Light feet.', 'I see the way.', 'Swift as snow.', 'Follow the wind.'], attack: ['I never miss.', 'Marked!', 'Let it fly!'],
    kill: ['Straight and true.', 'Winter got you.', 'One arrow left.', 'Cold, is it not?'], ult: ['Every arrow counts!', 'Feel the north!'], death: ['The snow... covers me...', 'My bow...'], respawn: ['Spring comes, and so do I.', 'New string, new luck.'],
  },
  elsyn: {
    start: ['A cold day for them.', 'Shall we chill the river?'], order: ['Gladly.', 'Mind the ice.', 'Where the frost goes.', 'A brisk walk.'], attack: ['Freeze!', 'Cool down.', 'Ice to meet you.'],
    kill: ['How brittle.', 'Shattered!', 'Stay frosty.', 'You looked warm.'], ult: ['Winter, now!', 'Let it snow!'], death: ['So... warm...', 'I am... melting...'], respawn: ['Fresh as snow.', 'Refrozen!'],
  },
  ignia: {
    start: ['Who wants to burn?', 'Finally, some fuel!'], order: ['Hot on it!', 'I burn to go.', 'Make way!', 'Watch the grass!'], attack: ['Burn!', 'Ashes to ashes!', 'Too hot for you?'],
    kill: ['Well done!', 'Crispy!', 'Up in smoke!', 'Who is next?'], ult: ['Burn it all!', 'Fire from above!'], death: ['Only... embers...', 'The flame... dims...'], respawn: ['You cannot put me out!', 'Rekindled!'],
  },
  maleth: {
    start: ['The hand is hungry.', 'Such lovely eyes.'], order: ['Patience, patience.', 'The hand knows the way.', 'If I must.', 'Something rots there.'], attack: ['A little curse.', 'Your name, please?', 'Hop, little toad.'],
    kill: ['Another soul.', 'I told you so.', 'One more for the hand.', 'Such a short tale.'], ult: ['You. Yes, you.', 'The finger points!'], death: ['I foresaw... this...', 'My... hand...'], respawn: ['Death is a door.', 'Hell sent me back.'],
  },
  thalia: {
    start: ['Stand with me!', 'The light is with us.'], order: ['As the light commands.', 'Light the way.', 'I will be there.', 'Have faith.'], attack: ['Be gone, shadow!', 'Dawn breaks!', 'See the light!'],
    kill: ['Forgive me.', 'Light wins.', 'Go in peace.', 'The day is ours.'], ult: ['Wings of the morning!', 'Stand up, all of you!'], death: ['The light... fades...', 'Keep... shining...'], respawn: ['A new day!', 'The light always returns.'],
  },
};
