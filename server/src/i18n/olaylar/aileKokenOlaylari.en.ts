import type { OlayCeviri } from "./index";

/** server/src/data/olaylar/aileKokenOlaylari.ts — İngilizce çevirileri (30 aile köken olayı; Faz 6). */
type S = [string, string, string];
const c = (baslik: string, metin: string, secenekler: S[]): OlayCeviri => ({
  baslik,
  metin,
  secenekler: secenekler.map(([m, ok, kotu]) => ({ metin: m, basariliSonuc: { mesaj: ok }, basarisizSonuc: { mesaj: kotu } })),
});

export const OLAYLAR_AILE_KOKEN_EN: Record<string, OlayCeviri> = {
  aile_kok_ciftci: c("The Land Calls", "The family field is left without a hand. Your uncle says 'the land awaits you'; the rooster fully agrees.", [
    ["Lend a hand with the harvest.", "The harvest ended; the barn filled, your back rejoiced.", "Rain hit; half the crop was washed away."],
    ["Rent the field out and return to town.", "The tenant proved decent; rent keeps coming.", "The tenant took the harvest and blamed drought."],
    ["Raise a statue in the field and wait for tourists.", "They called the scarecrow a king; passers-by left coins.", "The birds ate the scarecrow; neighbors laughed."],
  ]),
  aile_kok_asker: c("Grandfather's Sword", "Grandfather's rusty sword came out of the chest. Relatives say 'carry it and it's heritage, drop it and it's shame'.", [
    ["Strap on the sword and carry on the line.", "The blade was polished; the commander glanced with respect.", "The sword would not leave its sheath; all laughed."],
    ["Donate it to a museum.", "They put it in a display case; the curator bought you tea.", "The case glass broke; the bill was yours."],
    ["Use it as a frying pan.", "The eggs came out great; grandpa chuckled in his grave.", "Family cried disrespect; you lost your seat at table."],
  ]),
  aile_kok_kole: c("The Freedom Paper", "Someone asks to see your freedom paper. The paper is lost and you try saying 'I was born free'.", [
    ["Have the paper rewritten.", "The scribe rewrote it; the seal is solid, so is your work.", "The scribe couldn't find the old seal; money gone, paper not."],
    ["Bring a witness and speak the truth.", "Neighbors spoke; no one asked again.", "The witness said 'who are you anyway' and left."],
    ["Invent yourself a new surname.", "The new surname stuck; 'Lion' sounds sweet on your tongue.", "Your surname came out as 'Cat'; the town laughed."],
  ]),
  aile_kok_soylu: c("Silver in Pawn", "Your hole-pocketed ancestors pawned the silver set. The pawnbroker says 'the note is in your name'.", [
    ["Pay the note and save your honor.", "The silver came back; everyone talked of the new set.", "The set turned out to be copper; still billed to you."],
    ["Sell the coat of arms to clear the debt.", "A rich merchant hung your arms; the debt is clear.", "The arms were judged fake; your family tree was disputed."],
    ["Invite the pawnbroker to a ball.", "The pawnbroker loved the fun; the debt got 'forgotten'.", "The pawnbroker pocketed a silver spoon as a 'souvenir'."],
  ]),
  aile_kok_sanatci: c("Poem Sale Day", "The family's poem got published again. Nobody read it, but someone asked 'is it free?'.", [
    ["Shout the poem in the market.", "The market laughed at the poem but bought it out of respect.", "The market asked 'what is a poem'; you left."],
    ["Turn the poem into an advert.", "The cheesemonger had 'creamy' rhymed into it; it sold.", "The cheese was stale; so was the poem's fame."],
    ["Make the poem a dowry and marry it off.", "The poem won a noble's heart.", "The noble read it, then demanded the dowry back."],
  ]),
  aile_kok_fabrika_iscisi: c("The Whistle Blew Early", "The factory whistle blew early this morning. Everyone is asleep; the machines are about to wake.", [
    ["Rush in and be the first at the shift.", "The foreman saw you; extra pay came.", "The whistle was a mistake; you stood in an empty factory."],
    ["Rally everyone to protest the whistle.", "The workers united; the whistle will sound an hour later.", "The boss had the whistle blown twice as loud."],
    ["Steal the whistle's stopper.", "The whistle stayed silent; the factory slept till noon.", "The stopper was found on you; you were fined."],
  ]),
  aile_kok_tuccar: c("Who Has the Ledger?", "The family's trade ledger vanished. Everyone says 'I didn't see it' but the ledger leaves a smell.", [
    ["Find the ledger and become a partner.", "The ledger was found; debtors joined the list 'amicably'.", "The ledger was found, but the pages had been eaten."],
    ["Start a new ledger and forget the old one.", "A clean page brought a clean mind.", "Old debtors refused to enter the new ledger."],
    ["Post a lost-ledger notice.", "The notice worked; the ledger came back 'found'.", "Readers tried to sell you the ledger's whereabouts."],
  ]),
  aile_kok_din_adami: c("The Long Prayer", "The family prayer ran very long this year. The flock yawns; the soup is cooling.", [
    ["Shorten the prayer and keep the heart.", "The flock rejoiced; the soup was drunk warm.", "The cut was called irreligious; brows were knit."],
    ["Turn it into a hymn.", "The hymn caught on; the flock memorized the words.", "The hymn was judged too jolly; they fell silent."],
    ["Fold the soup into the prayer.", "The soup counted as a blessing; all asked for a second bowl.", "The soup spilled and they called it an omen."],
  ]),
  aile_kok_zanaatkar: c("The Hammer Heirloom", "Grandfather's hammer has gone missing. The workshop says 'no work without a hammer'; the neighbor's hammer looks suspiciously shiny.", [
    ["Forge a new hammer and sign it.", "The hammer worked; the master said 'this line goes on'.", "The hammer bent on the first strike; the smith laughed."],
    ["Question the neighbor's hammer.", "It really was grandpa's; the neighbor apologized.", "The neighbor sulked; half the town joined him."],
    ["Announce the hammer by drum.", "A child found it by the river.", "The drummer wanted pay too; still no hammer."],
  ]),
  aile_kok_hekim: c("The Leech Chest", "The family's leech chest was opened. The leeches inside look as if to say 'shift is over'.", [
    ["Keep practicing, take blood.", "Patients recovered; the leeches were loved again.", "The leeches escaped into a patient's bed."],
    ["Retire the leeches.", "The leeches went back to the pond; all content.", "Patients distrusted a doctor who takes no blood."],
    ["Train the leeches for a show.", "The leeches lined up; the market applauded.", "The leeches scattered on stage; the crowd fled."],
  ]),
  aile_kok_denizci: c("Rolling on Land", "You still sway while walking on land. The inn keeper mocks you: 'it wasn't like this at sea'.", [
    ["Return to port and board a ship.", "A captain recognized you; your voyage share is ready.", "The ship sank in port; your sway continued."],
    ["Open a 'boat' tavern on land.", "Customers sway in and out; takings are in.", "The tavern 'sailed' off; rent debt remained."],
    ["Rig a sail on land and see.", "The wind blew; half the village rode your cart.", "The sail hit you; even the horse was embarrassed."],
  ]),
  aile_kok_madenci: c("The Mole Rule", "The family 'one sun a year' rule broke this year. The sun came out; you squint.", [
    ["Go back to the mine and dig coal.", "The vein ran rich; the hands earned fast.", "The ceiling dropped; you got stuck but got out."],
    ["Invent sunglasses.", "The mole goggles caught on; a merchant ordered.", "The goggles were invisible in the mud; none sold."],
    ["Make wigs out of coal.", "Black wigs became fashion; nobles queued.", "The wigs stained; customers sulked."],
  ]),
  aile_kok_kacakci: c("Just Cheese", "The customs officer asks 'what's inside?'. The family answer was always the same: 'just cheese'.", [
    ["Say 'just cheese' and smile.", "The officer liked the cheese; the goods passed.", "The cheese was cut open; goods lost, fine came."],
    ["Declare it and pay duty.", "You did honest business; the officer was stunned.", "The duty exceeded the goods' worth."],
    ["Gift the officer cheese.", "The officer ate cheese and missed the sack.", "The officer got a cheese allergy; he wrote you up."],
  ]),
  aile_kok_tefeci: c("Love's Interest", "Your aunt shows her love on installments: she kisses when lending and weeps when collecting.", [
    ["Lend, take interest with love.", "Borrowers paid with kisses; the till filled.", "The borrower fled; 'love' went with him."],
    ["Lend interest-free, do good.", "The neighborhood adored you; they even brought flowers.", "The loan never returned; the flowers wilted."],
    ["Turn the ledger into a love poem.", "The poetic note caught on; all paid their debt as 'love'.", "Nobody understood the poem; debts melted."],
  ]),
  aile_kok_katip: c("The Signature Queue", "The scribe family's ledger is full; everyone wants a signature but nobody reads or understands.", [
    ["Sign them all and charge.", "Signatures fell in line; your hand tired, the purse filled.", "One signature hit the wrong spot; a debt appeared."],
    ["Never sign without reading.", "You read; faulty records were found.", "The queue got bored and went to another scribe."],
    ["Make your signature a flourishing art.", "Your signature counted as 'art'; they paid even for copies.", "The signature stretched so far the ink ran out."],
  ]),
  aile_kok_cellat: c("Festival Soup", "Neighbors brought soup at the festival. Not for you, for the axe... they whisper 'a small favor'.", [
    ["Accept the soup, promise nothing.", "The soup was tasty; nobody was offended.", "The soup was salty; it lingered as an 'insinuation'."],
    ["Quit the trade, become a tavern keeper.", "The tavern caught on; 'head cutter' became 'head soother'.", "Nobody stopped by the tavern door."],
    ["Publish a price list for axe work.", "The list worked; the neighborhood quietly obeyed.", "The list was torn down; fines rained."],
  ]),
  aile_kok_saray_hizmetkari: c("The Wall Has Ears", "You heard a secret through a door. The palace's biggest secret now mixes with the scent of kitchen candles.", [
    ["Keep the secret to yourself.", "The secret stayed with you; it will be of use someday.", "The secret sat like a burn in your belly; peace left."],
    ["Whisper it in the market.", "The whisper spread; the purse filled.", "The whisper had ears in the wall; you were dismissed."],
    ["Send the secret to the king by letter.", "The king liked the secret; he called you 'loyal'.", "The letter went to the wrong door; you followed."],
  ]),
  aile_kok_surgun: c("Unpacking the Suitcase?", "The suitcases had not been opened for years. This year a relative said 'let's finally settle'; nobody believed it.", [
    ["Unpack and settle.", "The laundry was hung; the town called you 'local'.", "The suitcase opened and news of a new exile arrived."],
    ["Stay ready and hit the road.", "A new job began in a new city.", "The new city exiled you too; the suitcase stays packed."],
    ["Sell the suitcase and pitch a tent.", "The tent drew tourists; exile style became 'fashion'.", "The tent flew away in the wind; the suitcase was sold."],
  ]),
  aile_kok_sovalye: c("The Armor Is Too Tight", "The family armor is too tight this year. The armorer says 'the armor didn't shrink, you grew'.", [
    ["Have the armor reforged.", "The armor fit; even the horse showed you respect.", "The armorer put the arm on the wrong side."],
    ["Go on a diet to fit it.", "Three months on broth; the armor fit.", "The diet weakened the knight; the sword dropped."],
    ["Make the armor a chair and sit.", "The armored chair charmed the guests.", "The chair collapsed; the family wept with laughter."],
  ]),
  aile_kok_haci: c("Who Knows the Road?", "The family went on pilgrimage again; the road took three years. They still argue about where they arrived.", [
    ["Join the road and learn it.", "You learned every map; you became a guide.", "The caravan went another way; you stayed."],
    ["Stay home and tell of the road.", "Your stories sold; most of the road was exaggeration.", "The place you described wasn't on any map; they laughed."],
    ["Invent a compass for the road.", "The compass pointed north; the family finally arrived right.", "The compass always pointed northwest."],
  ]),
  aile_kok_soytari: c("A Joke Before the Court", "Your family made a living joking before kings. This year the court declared 'no jokes'.", [
    ["Joke anyway.", "The king couldn't hold his laughter; he gave you a prize.", "The king didn't laugh; the dungeon became your room."],
    ["Do mime to dodge the ban.", "The silent joke worked; the court giggled quietly.", "The mime was taken as political insinuation."],
    ["Make the ban itself a joke poster.", "The poster amused the town; the ban melted.", "Nobody read the poster; its paint dried and flaked."],
  ]),
  aile_kok_muhendis: c("Both Ends of the Bridge", "The family's bridge reaches neither bank. The town says 'not even one end is connected'.", [
    ["Recalculate and join an end.", "The numbers worked; the bridge touched one bank.", "The numbers were wrong; this time the bridge broke mid-way."],
    ["Make the bridge an exhibit.", "Visitors bought tickets to look at the bridge.", "The bridge collapsed in the rain at the fair."],
    ["Turn the underside into a fish hall.", "Fish below, people above; everyone is content.", "The fish, like the bridge, reached neither side."],
  ]),
  aile_kok_gazeteci: c("News First, Check Later", "A story ran in the paper; then it turned out the event never happened. The family says 'correction tomorrow'.", [
    ["Publish a correction.", "Readers called it an 'honest paper'; subscriptions rose.", "The correction was judged duller than the story."],
    ["Call the story 'half true'.", "Readers loved 'half news'; sales continued.", "The wrong half showed; both sides got angry."],
    ["Shift the agenda with another story.", "The new story made everyone forget.", "The new story was also wrong; the queue lengthened."],
  ]),
  aile_kok_sirk_ailesi: c("The Lion Is Missing Again", "The circus lion escaped again. The crowd asks 'where this time?' while the lion waits in the bread line.", [
    ["Find the lion in line and reward it.", "The lion returned calmly; the crowd applauded.", "The lion grabbed the reward and fled again."],
    ["Open a theater instead of a circus.", "The lionless theater caught on; actors were at ease.", "The audience shouted 'where's the lion?'."],
    ["Make the escape itself the show.", "Tickets sold nightly for 'the lion escapes'.", "This time the lion really escaped; so did the crowd."],
  ]),
  aile_kok_define_avcisi: c("The Dug Well", "The family 'found gold' while digging; it was the neighbor's well. The neighbor wants his well back.", [
    ["Return the well and apologize.", "The neighbor softened; he offered the well's water.", "The neighbor took the well and left you the pit."],
    ["Buy the well and partner up.", "The well water caught on; the neighborhood queued.", "The well ran dry; so did the partnership."],
    ["Sell the map to the neighbor.", "The neighbor dug another well with the map; you profited again.", "The map was upside down; the neighbor chased you."],
  ]),
  aile_kok_falci: c("The Prophecy That Never Hits", "Your fortune-teller family said 'it will rain tomorrow'; but it rained yesterday. The client wants a refund.", [
    ["Refund and cancel the fortune.", "The client was surprised; he came again.", "The client took the refund as a 'refund of the past'."],
    ["Call it 'yesterday's rain'.", "The client said 'correct'; the fee was kept.", "The client shouted 'it rained yesterday'."],
    ["Turn the fortune into a glass ball and sell cheap.", "The glass ball caught on; everyone 'sees' tomorrow.", "The glass ball cracked; tomorrow stays dark."],
  ]),
  aile_kok_kumarbaz: c("Heads or Tails?", "Supper is decided by coin toss. Tonight it came up 'no dinner'; you also made a bet.", [
    ["Toss the coin, try your luck.", "Heads came; the round was on you.", "Tails came; you fell into debt."],
    ["Put down the dice and cook.", "Dinner was good; for once nobody bet at home.", "Dinner burned; gambling was safer."],
    ["Declare the dice 'sacred'.", "The flock took the dice as sacred; gambling became 'ritual'.", "The priest rolled the dice and called it 'the devil's work'."],
  ]),
  aile_kok_tavuk_hirsizi: c("The Rooster's Memory", "The village rooster recognizes you; he crows at every henhouse you approach. Villagers say 'the chicken thief is here'.", [
    ["Make peace with the rooster, give him feed.", "The rooster fell silent; villagers were stunned.", "The rooster ate the feed and crowed again."],
    ["Quit chickens, sell eggs.", "The egg trade worked; they called you an 'honest trader'.", "Half the eggs cracked."],
    ["Train the rooster to steal.", "The rooster convinced the hens; the village was baffled.", "The rooster fled with the hens; the farm wasn't yours."],
  ]),
  aile_kok_hamamci: c("Secrets in the Steam", "Someone whispered a secret in the bathhouse. The steam carried it; half the town heard.", [
    ["Swear to keep the secret.", "The bathhouse gained a name as 'trustworthy'.", "The oath melted in steam; the sound spread anyway."],
    ["Sell the secret for a tip.", "Tips rained; who benefited from the secret got muddled.", "The secret's owner found out; you were thrown out."],
    ["Open a separate gossip room.", "The gossip room drew queues; fees were taken.", "In the gossip room everyone told on everyone; a brawl broke out."],
    ["Use the bathhouse's new gallery.", "The city bathhouse 'registered' secrets; you are chief patron.", "The bathhouse mixed the new secret with an old one."],
  ]),
  aile_kok_yalanci_sahit: c("Whose Witness?", "In court you said 'I witnessed it' but muddled whose witness you were. The judge squints at you.", [
    ["Tell the truth and keep your oath.", "The judge was stunned; first honest day in your life.", "You told the truth but nobody believed it."],
    ["Say 'I witnessed it' again.", "Both parties were content; the purse filled.", "Both sides called you the same day; the lie surfaced."],
    ["Open a witness bureau.", "The bureau caught on; everyone rents 'witnesses'.", "The bureau told the same case two ways."],
    ["Use the courthouse with your seal.", "The city court listed its witnesses; you were put on top.", "The court renewed the list; your name dropped."],
  ]),
};
