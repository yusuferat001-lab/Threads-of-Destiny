import type { OlayCeviri } from "./index";

/** server/src/data/olaylar/sehirOlaylari.ts — İngilizce çevirileri (şehir politikaları, binalar, saray gündemi; §55). */
type S = [string, string, string];
const c = (baslik: string, metin: string, secenekler: S[]): OlayCeviri => ({
  baslik,
  metin,
  secenekler: secenekler.map(([m, ok, kotu]) => ({ metin: m, basariliSonuc: { mesaj: ok }, basarisizSonuc: { mesaj: kotu } })),
});

export const OLAYLAR_SEHIR_EN: Record<string, OlayCeviri> = {
  sehir_lonca_muhru: c("The Guild Seal", "Goods without the guild seal are being seized. They doubled the seal; the fee, too.", [
    ["Pay for the seal.", "They stamped it; the goods changed hands smoothly.", "The seal was stamped wrong; they still charged you."],
    ["Carve your own seal.", "The fake seal worked; nobody noticed.", "Your seal came out shaped like a chicken; it gave you away."],
    ["Sell unsealed, take your chances.", "The inspector was 'ill' that day; the goods sold.", "The inspector had recovered; the goods were seized."],
  ]),
  sehir_yol_bekcisi: c("The Toll Keeper", "A toll keeper waits at every bend. One has started charging for the word 'bend' too.", [
    ["Pay the toll and move on.", "You counted the coins; the keeper waved, the road opened.", "The keeper said 'that bend doesn't count'; you paid twice."],
    ["Cut across the fields.", "You got muddy but slipped past the keeper.", "You hit a bog; both horse and purse got soaked."],
    ["Chat with the keeper, ask for a discount.", "You asked about his cousin; he counted you a friend and cut the price.", "He has no cousin; the chat was billed."],
  ]),
  sehir_can_sessizligi: c("The Bells Fall Silent", "Bells are banned; the flock does not know when to come to service. Someone is ringing a cooking pot instead.", [
    ["Make the pot the service bell.", "The pot's clang carried; the flock called it 'very heartfelt'.", "The pot cracked; the soup spilled too."],
    ["Tie service time to the birds.", "When the birds sang, the flock gathered; everyone was amazed.", "The birds did not come one morning; the service was missed."],
    ["Declare a silent service.", "The flock gathered quietly; peace filled the hall.", "Someone snored in the silence; the service broke up."],
  ]),
  sehir_kutsal_gun: c("Yet Another Holy Day", "Another holy day has been added to the calendar. Nobody opens shop; everyone says they are praying but is asleep.", [
    ["Take the day off too.", "You slept a whole day; you dreamed of a huge market.", "You took the day off; it was also the day your debt was due."],
    ["Quietly open the door.", "Yours was the only open shop; customers queued.", "The neighbors saw; they called you a heathen."],
  ]),
  sehir_ekmek_kuyrugu: c("The Bread Queue", "Bread is capped at the ceiling price, and the bakery shelves are empty. The queue wraps around; a boy is selling places.", [
    ["Buy a place from the boy.", "You got to the front; the bread was still warm.", "The boy sold the same place to two people."],
    ["Bring your own flour to the baker.", "The baker called it a 'special batch'; half the loaf was yours.", "The baker took the flour and 'forgot' the bread."],
    ["Go without bread, call it a diet.", "Hunger lasted a day; life went on.", "Your stomach loudly protested."],
  ]),
  sehir_pazar_tezgah: c("The Stall Tax", "The market tax is now charged on the shadow of the stall, not the stall. The clerk walks around with a ruler.", [
    ["Shrink your shadow with a short stall.", "Your shadow halved; so did the tax.", "The sun moved, the shadow grew; you were fined."],
    ["Offer the clerk a gift.", "The clerk put the ruler down; the shadow was 'rounded'.", "The gift counted as a bribe; a report was filed."],
    ["Pay in full, keep a clear conscience.", "The clerk thanked you; called your shadow 'fine'.", "The clerk lost the report; you paid again."],
  ]),
  sehir_infaz_meydani: c("Punishment Day in the Square", "Harsh penalties are in force; a platform is set up in the square. Next to you, a man begs for mercy over a stolen bagel.", [
    ["Hand the bagel thief a cushion.", "The thief blessed you; the crowd applauded.", "The cushion flew at the executioner's head; he was furious."],
    ["Cheer along with the crowd.", "You shouted; your voice went hoarse, your name carried.", "You cheered the wrong side; they glared at you."],
    ["Slip away quietly.", "Nobody saw; you thought about lunch.", "You tripped while running; everyone laughed."],
  ]),
  sehir_karantina_kapisi: c("The Quarantine Gate", "The city gate is shut for quarantine. A flock of sheep waits outside, insisting 'we are not people'.", [
    ["Open the gate for the sheep.", "The sheep passed; the guard shrugged.", "The sheep fled; the guard blamed you."],
    ["Bring the guard some soup.", "The guard drank it and opened the gate 'a little'.", "The soup was cold; the guard sulked."],
    ["Wait outside, follow the rule.", "You did not fall ill; you proved patient.", "It started to rain; the wait dragged on."],
  ]),
  sehir_biyik_olcusu: c("The Moustache Measurement", "A clerk walks around with a ruler for the moustache tax. Long moustaches lighten purses; yours is bushy.", [
    ["Trim it overnight.", "The mirror asked 'who is that?' but you dodged the tax.", "You trimmed one side too much; they laughed twice as hard."],
    ["Wear a fake moustache and say 'none'.", "The clerk got confused; it was not recorded.", "The moustache fell off; they called you a fraud."],
    ["Pay proudly; the moustache is glorious.", "Your moustache became a legend in town.", "The tax was charged twice; the moustache stood firm."],
  ]),
  sehir_tavuk_gecidi: c("The Chicken Walking Permit", "A permit is required to walk a chicken in the street. The clerk looks at your hen and says 'this chicken doesn't match the photo'.", [
    ["Dress the chicken up.", "The chicken looked splendid; the permit was issued.", "The chicken ate the outfit; the clerk snickered."],
    ["Borrow your cousin's chicken.", "You passed with a permitted chicken; nobody knew.", "The chicken saw your cousin and ran off."],
    ["Carry the chicken, don't walk it.", "It didn't walk; a 'lap permit' did not exist.", "The chicken pecked; your arm bruised."],
  ]),

  sehir_vardiya_kapisi: c("The Shift Whistle", "The shift law is in; the whistle blows on the hour. A worker asks, as it falls silent, 'will I live to see tomorrow?'", [
    ["Delay the whistle an hour.", "The whistle blew late; output held up.", "The inspector checked his watch; a fine was written."],
    ["Split the shifts by the book.", "Workers rested; output rose, to everyone's surprise.", "The split got muddled; half a batch was wasted."],
    ["Invent a 'silent mode' for the whistle.", "Your steam-valve invention was the talk of the town.", "The valve flew off; the ceiling was punctured."],
  ]),
  sehir_gumruk_sandigi: c("The Customs Chest", "Customs tariffs rose; the clerk peers into the chest. It holds a secret nobody but you knows.", [
    ["Declare it a 'gift'.", "The clerk said 'gifts are duty-free'; the goods passed.", "The 'gift' was too expensive; a fine was written."],
    ["Pay the full tariff.", "The seal was stamped; your cargo passed clean.", "The tariff was 'updated'; you paid the difference."],
    ["Make the clerk guess what's inside.", "He got it in three tries; the secret stayed, you both laughed.", "His first guess was right; he laughed, then charged you."],
  ]),
  sehir_cocuk_yasagi: c("The Little Apprentice Problem", "After the child labor ban, a small apprentice shows an ID saying 'I am old'; the ID is upside down.", [
    ["Take the apprentice to school.", "He waved at the school gate; your conscience eased.", "The school was closed; the day was wasted."],
    ["Call the apprentice a 'guest'.", "He worked as a guest; nobody looked.", "The inspector did not like the word 'guest'."],
  ]),
  sehir_pazar_tatili_sd: c("Sunday Rest", "Sunday is now a day off; the factory is silent, the city sleeps. Only you are awake; the streets echo.", [
    ["Have a picnic, enjoy the city.", "You lay on the grass; life was good.", "Ants took your sandwich; rain broke it up."],
    ["Work in the empty shop.", "You finished your work in the quiet; Monday is ready.", "The inspector saw you and said 'breaking the rest'."],
    ["Go door to door greeting neighbors.", "You had tea with everyone; your name spread.", "Doors were shut; you walked alone."],
  ]),
  sehir_demiryolu_resmi: c("The Rail Fee", "A railway tax was introduced; the ticket clerk asks the 'weight of your load'. The scale does not like you.", [
    ["Underreport the load, wear a vest.", "The scale was fooled; the difference stayed with you.", "A stone fell from the vest; a fine was written."],
    ["Pay the fee, leave the load.", "The ticket was stamped; the train left on time.", "The train left, you stayed; the ticket burned."],
    ["Walk instead; the city is on the way.", "You enjoyed the scenery on the road; your health improved.", "You sank in the mud; the goods arrived late."],
  ]),
  sehir_karantina_s: c("The Quarantine Form", "A declaration is being filled in for quarantine. One question asks 'are you healthy?'; the pen hand is trembling.", [
    ["Fill it in honestly.", "The form came out clean; you passed quickly.", "You were too honest; three days under observation."],
    ["Write 'perfectly healthy' and pass.", "Nobody checked; you passed quickly.", "A cough gave you away; you were quarantined."],
  ]),
  sehir_gelir_beyani: c("The Income Declaration", "You are filing for income tax. The clerk taps the desk with a finger as questions are asked.", [
    ["'Round' the numbers.", "The ledger came out 'round'; nobody did the math.", "The rounding went the wrong way; a fine arrived."],
    ["Document every penny in the ledger.", "Your ledger was flawless; the clerk was envious.", "A page was missing from the ledger; the inquiry dragged on."],
    ["Offer the clerk tea.", "The tea was excellent; the clerk relaxed.", "The tea spilled; the paper was stained."],
  ]),
  sehir_bekci_dugugu: c("The Watchman's Whistle", "The watch has new whistles; each street corner is learning. At night your sleep is broken by 'peep peep'.", [
    ["Ask the watchman for earplugs.", "The earplugs came; you slept till morning for once.", "The earplugs made a noise as loud as the whistle."],
    ["Learn the whistle craft.", "You played a tune on the whistle; the street likes you.", "You gave the wrong signal; you roused the street."],
    ["File a quiet-street request.", "Petition accepted; at least one side is quiet.", "The petition went into the bin with the whistle."],
  ]),
  sehir_baca_kotasi: c("The Chimney Smoke Quota", "A smoke quota is in; every puff from a chimney is counted. The clerk takes notes while staring at clouds.", [
    ["Invent a smoke box.", "It fit inside the box; the city said 'wonderful'.", "The box exploded; the town was swallowed in smoke."],
    ["Run the chimney at night.", "At night nobody noticed the smoke.", "The smoke glowed in the lantern light; a fine was written."],
    ["Follow the quota, produce less.", "The air cleared; the coughing eased.", "Output stalled; customers had to wait."],
  ]),
  sehir_sapka_kontrolu: c("The Hat Inspection", "Hats are now compulsory; the inspector counts heads in the street. Your neighbor stepped out wearing a frying pan.", [
    ["Lend the neighbor a hat.", "The neighbor looked dashing in it; you shook hands.", "The hat never returned; it turned up on a roof."],
    ["Propose the pan as a fashion.", "The pan became fashion; the street laughed, you laughed.", "The inspector said 'not a hat'; you were fined."],
    ["Start selling hats.", "Hat sales boomed; you had prepared.", "Stock stayed on the shelf; the size was always wrong."],
  ]),

  sehir_mahkeme_ortak: c("A Strange Case in Court", "The court is hearing a case between a goat and a greengrocer. The judge refuses to hear the goat.", [
    ["Testify in the goat's favor.", "The goat was acquitted; even the greengrocer applauded.", "The judge said 'goats can't be testified for'."],
    ["Support the greengrocer.", "The greengrocer won; you got a basket of apples.", "The goat looked at you; guilt arrived."],
    ["Step up to the bench and help.", "The robe suited you; everyone said 'right'.", "The robe snagged; you fell and everyone laughed."],
  ]),
  sehir_pazar_meydani_ortak: c("Haggling in the Square", "The market square is crowded; a seller shouts 'the world's priciest egg'. The egg is yellow.", [
    ["Haggle for the egg.", "The egg was ordinary but its story priceless.", "The egg was rotten; the smell spread across town."],
    ["Sell the egg yourself, find another.", "You sold 'the priciest egg' at double the price.", "The customer cracked it; the egg was actually raw."],
    ["Sing in the square to draw attention.", "A crowd gathered; customers came.", "Your song was ugly; the crowd dispersed."],
  ]),
  sehir_ibadethane_ortak: c("The Bell Contest", "The temple bell competes with the neighbor's; the town has placed bets on whose rings better.", [
    ["Add weight to the bell.", "The bell rang deep; the town fell quiet.", "The weight cracked the bell; a new one is needed."],
    ["Silence the neighbor's bell.", "The neighbor's bell oddly fell silent; nobody knew.", "The bell rope was found with you; a fine was written."],
    ["Place a bet, stay neutral.", "You picked the winner; the purse grew.", "Both bells rang at once; bets were void."],
  ]),
  sehir_sur_kulesi: c("A Tower Watch Oddity", "The wall tower sentry has spotted 'a giant flock of ducks' on the horizon; the alarm bell rang.", [
    ["Set up defenses against the ducks.", "The ducks withdrew; victory was declared.", "The ducks landed on top; the tower got dirty."],
    ["Calm the sentry down.", "The sentry agreed; even the ducks relaxed.", "The sentry grew angry: 'you're fooling me'."],
    ["Hunt the ducks and feast.", "You threw a feast; the tower filled with joy.", "The ducks fled; the feast went up in smoke."],
  ]),
  sehir_han_ortak: c("The Inn's Ghost Guest", "Every night someone stays in the same inn room and vanishes by morning; no one has seen the face. The innkeeper says 'pay in advance'.", [
    ["Spend the night in that room.", "You slept all night; the guest left a 'bargain' note.", "Eerie sounds rang out; you couldn't close your eyes."],
    ["Offer the innkeeper a deal.", "The innkeeper said 'free room'; you and the ghost are partners.", "The innkeeper laughed and doubled the fee."],
    ["Skip the room, sleep in the stable.", "The horse snored; you slept in peace.", "The stable had fleas; you scratched till morning."],
  ]),
  sehir_cesme_ortak: c("Wine from the Fountain", "One morning the fountain runs with wine instead of water. A queue forms; someone has brought a bucket.", [
    ["Fill your bucket right away.", "The bucket filled; neighbors called you 'sir'.", "The wine was too strong; your head spun."],
    ["Report to the inspector.", "The inspector came; you became 'honest'.", "The inspector had already drunk; he listened to you laughing."],
    ["Sell the wine for profit.", "You sold it to villagers; the purse filled.", "It turned out to be water; customers were furious."],
  ]),
  sehir_okul_ortak: c("Silence in the Library", "The school library has posted a silence rule one morning; nobody can speak. Someone says 'psst'.", [
    ["Defend the silence.", "The librarian thanked you in tears.", "You sneezed; everyone turned to you."],
    ["Read the book aloud.", "Everyone listened; they called you 'bard'.", "The librarian threw you out the door."],
    ["Borrow a book and slip out.", "You took the book; knowledge is in your bag.", "The book was late; you paid a fine."],
  ]),
  sehir_hamam_ortak: c("Bathhouse Gossip", "Everyone whispers something in the bathhouse but the steam muffles it all. You still listen.", [
    ["Listen carefully to the gossip.", "You overheard an important secret; it helped you.", "You misheard; you blamed the wrong person."],
    ["Make up a piece of gossip.", "Your invention toured the town; everyone asked about you.", "The invention came back at you; you were disgraced."],
    ["Wash quietly, listen to no one.", "You came out clean; your soul felt light too.", "Soap got in your eye; you thought you'd go blind."],
  ]),

  sehir_adliye_sd: c("A Lost File at the Courthouse", "Your file has vanished from the courthouse; the clerk says 'there was never a file'. Upstairs there are mountains of files.", [
    ["Search for the file yourself.", "You found the file under a teacup.", "The file mountain collapsed on you; you swallowed dust."],
    ["Give the clerk a small gift.", "The file suddenly turned up.", "The gift counted as a bribe; a report was filed."],
    ["Open a new file, start over.", "Your new file is ready; the paperwork is clean.", "Two files got the same number; chaos followed."],
  ]),
  sehir_hal_borsa_sd: c("A Whisper on the Exchange", "On the exchange a merchant whispers 'potatoes will rise'. Everyone buys potatoes at once.", [
    ["Buy potatoes, try your luck.", "Potato prices soared; you made your money.", "The potatoes rotted; the exchange left you bare."],
    ["Spread the whisper, profit from it.", "Your rumor moved the price; the gain was yours.", "You were the source; a speculation fine followed."],
    ["Be careful, wait and watch.", "The panic passed; you made a small profit.", "The chance passed; you kept thinking 'what if I had bought'."],
  ]),
  sehir_ibadethane_sd: c("The Bell Rings Itself", "Lightning struck the temple bell tower; the bell now rings on its own. The flock calls it a 'miracle'.", [
    ["Announce the miracle.", "Everyone gathered beneath the tower; donations came.", "The bell rang at the wrong time; the service was cut short."],
    ["Call an engineer.", "The engineer said 'short circuit'; the miracle ended but the problem was solved.", "The engineer asked too many questions; the fee was high."],
    ["Leave the bell be.", "The bell took to ringing at night; the town got used to it.", "You lost sleep to the bell at night."],
  ]),
  sehir_karakol_sd: c("The Missing Duck at the Station", "A man came to the police station saying 'my duck is missing'; the officer says 'show ID'. The duck has no ID.", [
    ["Write a notice for the duck.", "The notice worked; the duck was found.", "The duck is still missing; the notice went in the bin."],
    ["Offer to help the officer.", "You found the duck at the pond; everyone is grateful.", "There was no duck at the pond; your feet got wet."],
    ["Doctor the duck's ID.", "You forged the duck an ID; the case closed.", "The ID was fake; you were the one fined."],
  ]),
  sehir_istasyon_sd: c("The Wrong Platform", "At the station everyone goes to the wrong platform; the sign says only 'Platform ?'. Someone says 'left'.", [
    ["Take a guess at the platform.", "You reached the right platform; the train arrived just then.", "The train went the wrong way; the ticket burned."],
    ["Ask the ticket office for the right info.", "The clerk politely directed you; the problem was solved.", "The office was closed; you waited in a long queue."],
    ["Fix the sign, serve the city.", "The sign was fixed; you were thanked.", "You broke the sign; they charged you for it."],
  ]),
  sehir_su_sebekesi_sd: c("Fish from the Tap", "The water network works, but one morning a live fish came out of the tap instead of water. The fish greets you.", [
    ["Turn the fish into dinner.", "The fish cooked nicely; you shared it with neighbors.", "The fish was too thin; it made half a portion."],
    ["Release the fish back to the river.", "The fish leapt into the water; the children applauded you.", "The fish fled to the well instead of the river."],
    ["Display the fish in a museum.", "The museum became famous for the fish; you sold tickets.", "The fish escaped at night; the museum is empty."],
  ]),
  sehir_mektep_sd: c("Report Card Day", "It's report card day at school; the teachers ask 'what did you do all year?'. Their eyes turn to you at one point.", [
    ["Answer honestly.", "The teachers smiled; your sincerity worked.", "Your honesty was too much; you turned red."],
    ["Spin a tale, shine.", "Your story enchanted everyone; you got applause.", "The story contradicted itself; the teachers grew suspicious."],
    ["Stick a 'gold' star on the report.", "The gold star shone; nobody objected.", "The star was paint; your hand turned red."],
  ]),
  sehir_baca_sd: c("The Chimney's New Face", "The factory chimney touches the clouds; birds have changed their route. Someone wrote a poem on its side.", [
    ["Find the poet and hire him.", "The poet lent the work inspiration; output strengthened.", "The poet asked for pay and did no work."],
    ["Hang ads on the chimney for income.", "The ad worked; customers flocked in.", "The wind blew the ad off; it fell in a neighbor's garden."],
    ["Write a complaint about the smoke.", "The complaint worked; the air cleared a bit.", "The complaint was thrown into the chimney."],
  ]),

  sehir_kulis_daveti: c("A Lobby Invitation", "Lobbying is under way for the law being voted at court. Someone pulls you aside in the corridor: 'your word carries weight'.", [
    ["Go to the invitation, give your word.", "Your name was mentioned in the corridor; doors opened.", "You gave your word to the wrong person; gossip spread."],
    ["Ignore the lobbying.", "You stayed calmly at home; you minded your business.", "You missed a chance; you regretted it later."],
    ["Forge a signature.", "The signature passed; the vote tilted your way.", "The signature was fake; the court noted you."],
  ]),
  sehir_insaat_ustasi: c("The Builder Arrives", "The master of the city's ongoing construction waves at you: 'Work is a bit slow, will you help?'", [
    ["Work with the master, speed things up.", "The master trusted you; the work gained speed.", "You brought the wrong bricks; the work was delayed."],
    ["Tell the master to 'rest'.", "The master rested; construction slowed a little.", "The master got angry; nothing changed."],
    ["Walk by, do nothing.", "You went on your way; construction continued.", "The master saw you; his look was heavy."],
  ]),
  sehir_saray_ziyafeti: c("A Palace Banquet", "The palace is throwing a banquet; the guest list is open to few. A nobleman winks at you.", [
    ["Attend the banquet, show respect.", "You raised a cup at court; your name was remembered.", "You grabbed the wrong cup; you were disgraced."],
    ["Sneak in uninvited.", "You went unnoticed; you even got applause.", "Guards threw you out."],
    ["Stay home, drink your soup.", "The soup was hot; the world was fine.", "The soup was salty but never mind."],
  ]),
  sehir_oylama_dedikodusu: c("Voting Gossip", "A thousand rumors about the law's vote circulate in the market. One says 'the king gave up'; another says 'accepted'.", [
    ["Spread a rumor in favor of the law.", "The rumor spread; the mood turned toward the law.", "Your rumor backfired; the law weakened."],
    ["Start a rumor against the law.", "The rumor took; the law was shaken.", "The rumor angered everyone; the law grew stronger."],
    ["Ignore the gossip.", "Your mind is at ease; the gossip didn't tire you.", "The gossip entered your dreams."],
  ]),
  sehir_fr_gabelle: c("The Salt Count", "The gabelle clerk wants to weigh the salt in your soup. 'Extra salt is smuggled salt,' he says.", [
    ["Have the salt weighed and pay the duty.", "The scale balanced; the clerk smiled, salted himself.", "The scale said 'too much'; your purse lightened."],
    ["Sneak salt in from the sea.", "Smuggled salt worked; tasty soup, plain conscience.", "The salt sack tore; a trail led to you."],
    ["Drink the soup bland and tell nobody.", "Saltless soup felt light; maybe that's good.", "The blandness lingered all day."],
  ]),
  sehir_fr_turnuva: c("Tournament Invitation", "A tournament is on; knights polish armor, farms hide horse feed. An invitation reached you.", [
    ["Join the tournament.", "You held the lance backwards but nobody noticed; applause.", "You fell off your horse; the crowd roared."],
    ["Sell drinks to the crowd.", "The crowd was thirsty; your purse filled.", "Sunset came and nobody wanted a drink."],
    ["Stitch hats for the horses.", "The hatted horses became the stars of the tournament.", "The horses ate the hats; you paid the damage."],
  ]),
  sehir_fr_kral_adaleti: c("The King's Seal", "The king sent a justice decree; everyone wants the seal. A neighbor roams about claiming 'I have the seal'.", [
    ["Question the neighbor's seal.", "The seal was fake; the judge thanked you.", "The seal was real; the neighbor sulked for a week."],
    ["Ask for your own seal.", "The seal arrived; all your affairs counted as 'official'.", "The seal was late; you queued."],
    ["Stamp the seal on a barrel and celebrate.", "The stamped barrel became the village's joy.", "The barrel was taken as 'sealed property'."],
  ]),
  sehir_fr_belediye_berati: c("The Liberty Charter", "The city hung its liberty charter; knights grumble. Someone asks 'Whom is it for?'.", [
    ["Read the charter aloud.", "The crowd applauded; the knights eyed you sidelong.", "You misread a word; everybody laughed."],
    ["Raise a cup to the knights.", "The knights softened; the peace toast worked.", "The cup fell loudly; you paid for the glass."],
    ["Wrap fish in a charter copy and sell.", "The fish were sold as 'liberated'.", "You were thrown out for mocking the charter."],
  ]),
  sehir_kr_serbest_sehir: c("The Prince's Letter", "The prince wrote the free city: 'Free again?' The city council debates its reply.", [
    ["Offer to write the reply.", "Your reply was elegant; the prince wrote no more.", "The reply was too cheeky; the prince frowned."],
    ["Lose the letter.", "With the letter gone, the debate ended.", "The letter was found in the trash; you got the blame."],
    ["Send the prince a gift.", "The prince liked the gift; the city kept its liberty.", "The gift arrived late; the prince sulked."],
  ]),
  sehir_kr_hanse_resmi: c("The Harbor Duty Queue", "The harbor duty clerk counts every crate. Someone in line says 'counting costs extra'.", [
    ["Pay the duty and pass.", "The crates passed; the clerk flourished his signature.", "The clerk lost count; you paid twice."],
    ["Turn crate counting into a race.", "Porters raced; the clerk bet, and you won.", "A crate fell into the sea during the race."],
    ["Head for another port.", "The other port was cheaper; wind at your back too.", "A storm threw you back."],
  ]),
  sehir_kr_ulke_baris: c("The Year of Peace", "Land peace was declared; bandits are jobless, swords lie in chests. A knight says 'I'm bored'.", [
    ["Throw a peace feast.", "Old foes at one table; bread was shared.", "A brawl broke out at the feast; the bill remained."],
    ["Find the bandits jobs.", "The bandits became road guards; nobody got used to it, but it worked.", "The guards robbed again."],
    ["Invite the knight to wrestle.", "The wrestling drew a crowd; the knight stopped being bored.", "Your ribs cracked; the knight didn't even apologize."],
  ]),
  sehir_kr_lonca_zorunlulugu: c("Guild Card Check", "The guild card check began. Anyone without a card 'counts as an apprentice' and carries water to tables.", [
    ["Get the card, pay the fee.", "The card is in your pocket; nobody questioned you, they even greeted.", "The card named the wrong trade; you queued for a new one."],
    ["Become an apprentice and learn.", "As an apprentice you learned a new trick.", "Carrying water locked your back."],
    ["Paint your own guild card.", "The painted card passed; the seal didn't look like a chicken.", "The paint ran in the rain; you were exposed."],
  ]),
  sehir_bz_ikona_fermani: c("The Icon Order", "Every home must have an icon. The painter takes orders, but nobody looks like the saint in the icon.", [
    ["Paint the icon yourself.", "The saint's eyes are a bit crossed but the soul is right.", "The saint looked like your neighbor; he took offense."],
    ["Order from the painter.", "The icon came; festive mood at home.", "The icon was delivered upside down; you ordered again."],
    ["Sell the frame, keep the picture.", "The frame fetched good money; the picture is plain but fine.", "Neighbors called you disrespectful."],
  ]),
  sehir_bz_fiyat_denetimi: c("The Eparch's Label", "The Eparch sticks a label on every ware. One label reads 'this egg is suspicious'.", [
    ["Peel off the label and sell.", "The customer didn't notice; the egg sold.", "The label stuck; you lost goods and face."],
    ["Drop the price to the cap.", "The goods sold fast; little profit, much peace.", "Buyers said 'this is pricey too'."],
    ["Gift the clerk an egg.", "The clerk liked the egg; the label softened.", "The egg was rotten; the clerk sulked."],
  ]),
  sehir_bz_ipek_tekeli: c("The Silkworm Problem", "The palace guards the silk monopoly. A silkworm in your home might count as 'state property'.", [
    ["Hand the worm to the palace.", "The palace thanked you; even gave the worm a title.", "The worm escaped the palace; you were blamed."],
    ["Feed it and stay quiet.", "A small silk ball emerged; quietly sold.", "The hidden silk was found; the worm is still yours."],
    ["Name it and make it a pet.", "The worm seems to know its name; joy at home.", "The worm ate its own cocoon."],
  ]),
  sehir_bz_hipodrom: c("Blue or Green?", "At the Hippodrome blue faces green. The neighborhood split; your neighbor arrived painted green.", [
    ["Bet on blue.", "Blue won; your neighbor shed green tears.", "The blue charioteer turned the wrong way."],
    ["Stay neutral and sell drinks.", "Both sides got thirsty; everybody became your customer.", "Both sides got angry at you; the drinks spilled."],
    ["Reconcile both sides.", "A blue-green flag was raised; the crowd clapped in surprise.", "Both sides hit you."],
  ]),
  sehir_sl_han_guvenligi: c("The Inn Guard", "The inn guard doesn't sleep at night; he counts camels outside. 'Three are missing,' he says.", [
    ["Count the camels together.", "The camels were asleep in the pen; the guard rejoiced.", "A camel trampled you while counting."],
    ["Leave the tax with the guard.", "The guard is grateful; night watch is tighter.", "The guard invested the money in soup."],
    ["Declare the camels 'lost' and sell them.", "The camels found another inn; profit is yours.", "The camels came back; they all recognized you."],
  ]),
  sehir_sl_ikta: c("The Sipahi's Land", "The sipahi tours his iqta; he claims every stone as 'mine'. A sheep ignores his border.", [
    ["Offer the sipahi your service.", "Your service left a mark; the sipahi gave you income.", "The sipahi counted your service late; a day wasted."],
    ["Steer the sheep from the border.", "The sheep learned the border; the sipahi was pleased.", "The sheep butted you; you're in the mud."],
    ["Write 'mine' on the stones.", "The stones became yours; even the sipahi laughed.", "The sipahi had the stones removed."],
  ]),
  sehir_sl_ahilik: c("The Ahi Sash", "Ahi brothers hold a sash-binding ceremony. The master finds one knot missing on you.", [
    ["Learn the knot from the master.", "The knot is done; the brothers called you 'brother'.", "The knot came undone; the ceremony started over."],
    ["Invent a new knot.", "The new knot caught on; apprentices copy it.", "The knot choked you; they laughed."],
    ["Make the sash fancy.", "The fancy sash drew envy; you sold fabric.", "The fanciness was too much; the master called it 'showing off'."],
  ]),
  sehir_sl_imaret: c("The Imaret Cauldron", "The imaret cauldron overflows; the poor and the flock elbow to elbow. Someone shouts 'we're out of salt'.", [
    ["Bring salt and add it.", "The soup improved; nobody complained.", "You brought sugar for salt; the soup is strange."],
    ["Stir the pot and tell a story.", "The soup went around with the story; everyone wanted seconds.", "The story dragged; the soup went cold."],
    ["Sell your own soup.", "Your own soup caught on; the imaret sulked.", "Nobody drank your soup; the imaret laughed."],
  ]),
  sehir_ey_vakif_genisletme: c("The Waqf Sign", "A waqf planted a sign beside your field: 'This is waqf too'. Your field eyes the boundary warily.", [
    ["Question the sign.", "The sign was in the wrong field; it was fixed.", "The sign was right; your field was next door."],
    ["Donate to the waqf.", "The waqf thanked you; the field is safe.", "The donation was 'insufficient'."],
    ["Move the sign to a neighbor's door.", "The sign stays at the neighbor's; silence is yours.", "The neighbor brought it back, with an expression."],
  ]),
  sehir_ey_kale_harci: c("The Tower Levy", "The fortress levy appeared; as the tower rises, so does the fee. A guard suggests 'make the fee a stone'.", [
    ["Pay the levy in stone.", "The stone found use in the tower; the officials laughed.", "The stones were crooked; the tower leaned."],
    ["Contribute to the tower and gain honor.", "Your name was carved into the tower; it will be read for years.", "Your name was misspelled."],
    ["Take the levy from a caravaneer.", "The caravaneer paid; he didn't thank you.", "The caravaneer complained to the sultan."],
  ]),
  sehir_ey_karimi: c("The Spice Caravan", "When the Karimi merchants arrive, the bazaar smells of spice; everyone sneezes. A merchant says 'no tax on smells'.", [
    ["Buy spice and resell.", "The spice sold; your mouth burned for a week.", "The spice got damp; it set like cement in the soup."],
    ["Bottle the smell.", "The bottled smell caught on; sold as 'spiced air'.", "The bottle burst; the house reeked for days."],
    ["Listen to the merchant and learn tales.", "You learned the roads' stories; you laughed a lot.", "The story never ended; you dozed off."],
  ]),
  sehir_ey_su_nizami: c("The Water Warden", "The water warden stands at every fountain; your bucket 'filled one drop too much'. The bucket is weighed.", [
    ["Pour the drop back.", "The drop was returned; the warden smiled.", "The drop fell on the ground; the warden called it 'waste'."],
    ["Have a smaller bucket made.", "The small bucket fit the measure perfectly; everyone looked.", "The small bucket also overfilled."],
    ["Gift the warden a bucket of water.", "The warden was surprised; he wrote you down as 'water's friend'.", "The warden said 'bribe'; the bucket was seized."],
  ]),
  sehir_en_fakirler_yasasi: c("The Workhouse Visit", "Under the Poor Law someone tours you around the workhouse. The guide brags 'plenty of beds'.", [
    ["Help during the visit.", "Your help was noticed; you got a prayer or two.", "Your help was logged as 'donation' and taxed."],
    ["Draft an improvement plan.", "The plan was read; at least beds got made.", "The plan was judged costly; nobody read it."],
    ["Don't tease the guide.", "The guide thanked you; the ridiculous bed story ended.", "The guide started counting beds again."],
  ]),
  sehir_en_tahil_tarifesi: c("The Grain Store", "The corn tariff made bread dear; a merchant touts his store as the 'golden barn'.", [
    ["Buy grain from the barn.", "The grain was fine; the bread delicious.", "Half the grain was wormy."],
    ["Audit the barn's books.", "The books didn't add up; the barn-keeper tried to hold onto you.", "The books added up; the barn-keeper is offended."],
    ["Sow and sell your own grain.", "The crop came; bread was nearly free this year.", "Drought struck; the field cracked."],
  ]),
  sehir_en_fabrika_denetimi: c("Inspector Day", "The factory inspector is coming; the whole mill is spotless for an hour. Even the smoke is on leave.", [
    ["Show the inspector around.", "The inspector was pleased; next day all was as before.", "The inspector sneezed at the coal dust; a poor report."],
    ["Truly clean the mill.", "The mill stayed clean for a week; workers were stunned.", "The cleaning broke a machine."],
    ["Buy the inspector tea.", "The tea went down well; the report softened.", "The tea counted as 'a bribe'."],
  ]),
  sehir_en_sendika: c("The Union Meeting", "The union meeting lasted till dawn; nobody decided anything but everyone drank tea.", [
    ["Take the floor and speak.", "Your speech drew applause; still no decision, but morale rose.", "Your speech dragged; everyone fell asleep."],
    ["Write the boss a letter.", "The letter was read; a small raise came.", "The letter went unanswered; the boss said 'unread'."],
    ["Raise a strike flag and order tea.", "The strike became a tea break; everybody enjoyed it.", "The boss cut the tea; the strike dispersed."],
  ]),
  sehir_fr_kanun_sicili: c("The Registry Clerk", "The registry clerk spelled your name three different ways; you wonder 'who am I?'. He says 'you're registered anyway'.", [
    ["Have your name corrected.", "The name was corrected; your ID now looks like you.", "The clerk went to lunch; back to the queue."],
    ["Use all three names.", "Three names brought three opportunities.", "The three names got mixed; all three fell into debt."],
    ["Present the clerk a poem.", "The clerk smiled at the poem; your name was rewritten.", "The poem was stamped as 'official paperwork'."],
  ]),
  sehir_fr_ulusal_muhafiz: c("The Guard Parade", "The National Guard parades; all retired, all serious, one has lost his direction.", [
    ["Escort the guards.", "The parade ended neatly; everybody took you for a guard.", "You marched the wrong way; you all got lost."],
    ["Direct the lost guard.", "The guard found his way; he thanked you.", "The street you pointed to was a dead end."],
    ["Sell hats at the parade.", "The hats were taken for guard caps; sold out.", "The hats were too small for the guards."],
  ]),
  sehir_fr_ferry_mektep: c("The School Bench", "Children flock to the Ferry school; benches run short. The teacher says 'learn standing'.", [
    ["Donate planks for benches.", "Benches were built; the children excited even when seated.", "The planks were crooked; benches wobbled."],
    ["Give a lesson.", "Children called you 'teacher'; even you were surprised.", "Children asked tough questions; you had no answers."],
    ["Take the children as apprentices.", "The apprentices worked; the teacher raged.", "The inspector wrote you down as 'school's enemy'."],
  ]),
  sehir_fr_imar: c("The Boulevard Plan", "The great urban plan splits your house in two: the boulevard on one side, the rent on the other.", [
    ["Move into a shop on the new boulevard.", "The boulevard was crowded; business opened up.", "The boulevard turned into a lake in the rain."],
    ["Challenge the plan with a petition.", "The petition was read; half your house was saved.", "The petition got lost in the wrong office."],
    ["Turn the house into an exhibit.", "'The half-house of the boulevard' amazed visitors; you sold tickets.", "The roof collapsed on exhibition day."],
  ]),
  sehir_os_tanzimat_vergi: c("The Tanzimat Ledger", "The new tax ledger arrived; the collector rewrites everything 'by the regulation'.", [
    ["Read the ledger carefully.", "You found a mistake; your tax shrank a bit.", "The ledger was too ornate to read."],
    ["Buy the collector coffee.", "The coffee softened him; he 'rounded' the numbers.", "The coffee counted as 'a bribe'."],
    ["Wrap pastries in the ledger.", "The pastries loved the ledger ink; your tax... was recorded anyway.", "The ledger got greasy and the collector was furious."],
  ]),
  sehir_os_duyun_kesintisi: c("The Debt Commissioner", "The Public Debt commissioner arrives on behalf of creditors and pokes at your pocket. 'Just looking,' he says.", [
    ["Offer coffee and explain.", "Over coffee he chatted; the levy eased.", "The coffee spilled and the record read 'suspicious'."],
    ["Open your books and show him.", "The books were clean; the commissioner was stunned and left.", "He found an old stain in your ledger."],
    ["Point the clerk to the wrong door.", "The clerk went to the neighbor; you drank your tea.", "The clerk came out the wrong door and returned."],
  ]),
  sehir_os_iltizam: c("The Tax-Farm Auction", "At the tax-farm auction the tax-farmer bids highest; the hall is silent, only you coughed.", [
    ["Place a bid.", "The cough counted as a bid; you became a tax-farmer, baffled.", "Your bid was too high; you fell into debt."],
    ["Watch the tax-farmer.", "The tax-farmer's tricks were a fine lesson.", "You were bored; the hall was stifling."],
    ["Warn the villagers.", "Villagers prepared; the tax-farmer was baffled.", "The tax-farmer found out you were the source."],
  ]),
  sehir_os_ticaret_mahkemesi: c("The Debt Case", "In a debt suit the defendant says 'I owe you nothing'; the court clerk is asleep.", [
    ["Show your ledger.", "The ledger convinced them; your debt was repaid.", "Everybody remembered a smudge in the ledger."],
    ["Settle with the defendant.", "You settled; the clerk still slept.", "The settlement text was unintelligible."],
    ["Wake the clerk.", "The clerk woke and rewrote the case.", "The clerk got angry; he sued you."],
  ]),
  sehir_ru_serflik_reformu: c("The Free Peasant", "After the serfdom reform a former serf shows up: 'I'm free now, give me work.'", [
    ["Give work and pay fairly.", "The peasant worked well; the neighborhood talked of you.", "He left the job half done: 'I'm free,' he said."],
    ["Lease your land.", "Rent arrived; you were counted a landlord.", "The tenant left the land and went away."],
    ["Employ him 'as a servant'.", "Cheap labor worked out; conscience stung.", "The peasant reported you; he came with papers."],
  ]),
  sehir_ru_zemstvo: c("The Zemstvo Road", "The zemstvo assembly builds a road; merchants swallow dust, children dig trenches in the mud.", [
    ["Haul stone to the road.", "The stone settled; the road firmed up.", "The stone fell on your foot."],
    ["Petition the assembly.", "The petition was read; the road will pass your door.", "The petition awaits an answer, forever."],
    ["Open an inn by the road.", "The inn filled with travelers; tea sold well.", "The road finished without the inn; travelers passed."],
  ]),
  sehir_ru_sibirya_hatti: c("The Endless Line", "The ticket queue on the Siberian line is endless; someone asks 'will this ticket take me to the moon?'.", [
    ["Buy a ticket and travel.", "On the road you saw markets; trade doors opened.", "The journey dragged; the sandwiches ran out."],
    ["Sell food to the queue.", "The queue was endless; so was the profit.", "The queue moved on; the seller was left behind."],
    ["Sell a 'moon ticket'.", "Somebody bought one; he says he still has it.", "The customer went to the police station instead of the moon."],
  ]),
  sehir_ru_mir_komunu: c("The Mir Meeting", "The mir commune divides the land; your share is somewhere in the middle, but nobody recalls where.", [
    ["Find your plot on the map.", "Your plot was found; a well appeared in it.", "Your plot turned up in a neighbor's garden."],
    ["Farm the shared land together.", "The shared planting worked; the harvest was eaten together.", "The shared planting turned into an argument."],
    ["Sell your plot.", "The plot sold well; the mir was angry.", "The mir voided the sale."],
  ]),
  sehir_lonca_ayricaligi_2: c("The Guild Oath", "Joining the guild needs an oath. The text is three pages; page two says 'free soup'.", [
    ["Memorize the oath.", "You finished the oath; the soup really was free.", "You muddled the third page; start over."],
    ["Play loose with the oath.", "The oath was taken as 'poetry'; everyone applauded.", "The guild head frowned."],
    ["Take the soup, skip the oath.", "The soup was tasty; the oath stayed half.", "The soup ran out; the oath still waits."],
  ]),
  sehir_yol_parasi_2: c("The Gatekeeper's Tip", "The gatekeeper raised the toll; a horseman whispers that 'half of it is his own'.", [
    ["Bargain with the horseman.", "The bargain worked; the gate opened a little.", "The horseman asked twice as much; it got heated."],
    ["Take another road.", "The road was long but the pocket stayed full.", "You got lost and wandered till dawn."],
    ["Pay up front and sing.", "The gatekeeper laughed at the song; the gate opened at once.", "The song was off-key; the gate shut hard."],
  ]),
  sehir_can_yasagi_2: c("A Rooster for a Bell", "Bells are banned; the village rooster announces service time by himself. Nobody can hush him.", [
    ["Declare the rooster the service clock.", "The rooster crowed, the flock gathered; the bell was forgotten.", "The rooster crowed early; the flock came sleepy."],
    ["Declare the rooster 'holy'.", "The holy rooster drew donations; he became vain.", "The priest took it as mockery."],
    ["Veil the rooster.", "The veiled rooster fell silent; the service passed quietly.", "The rooster ate the veil and crowed louder."],
  ]),
  sehir_kutsal_gun_2: c("Holiday Overtime", "Another holiday; the workshop is closed but orders pile up. A customer wants a 'holiday hammer'.", [
    ["Work quietly.", "The hammer struck softly; the order was met.", "The neighbor heard the hammer; you were fined."],
    ["Sell it as a 'holiday hammer'.", "The 'holiday hammer' became a holiday gift; sold many.", "Nobody wanted a hammer on a holiday."],
    ["Leave the order for after the holiday.", "You enjoyed the holiday; the order ran a day late.", "The customer found another master."],
  ]),
  sehir_ekmek_tavani_2: c("The Baker's Shop", "The baker sells bread labeled 'no bread'; he changed the tag to dodge the cap.", [
    ["Partner with the baker.", "The partnership paid; bread sold as 'special'.", "The inspector came; the partnership became a record."],
    ["Report the baker.", "The baker was fined; you held the bread cap.", "The baker called you 'jealous'."],
    ["Bake your own bread.", "The bread burned but you were happy.", "The bread came out like stone."],
  ]),
  sehir_pazar_vergisi_2: c("The Stall's Shadow", "The tax clerk measures your stall's shadow with a ruler. It's short in the morning, long at noon.", [
    ["Close the stall before noon.", "A short shadow means a short tax; you went home early.", "No customers came after noon."],
    ["Hide the shadow with an umbrella.", "The umbrella shortened the shadow; the clerk was baffled.", "The umbrella's shadow was measured too."],
    ["Measure the clerk's shadow.", "The clerk smiled for once; his own shadow was very long.", "The clerk took it as disrespect."],
  ]),
  sehir_agir_suc_cezasi_2: c("By the Cage", "Passing the cage on the square, the guard says 'you look suspicious'. Your face is straight.", [
    ["Tilt your face and smile.", "The smile dispelled suspicion; the guard left.", "The smile was taken as 'sly'."],
    ["Buy the guard soup.", "The soup softened the guard; tomorrow's trouble was avoided.", "The soup counted as 'a bribe'."],
    ["Walk another street.", "You went round another street; no trouble.", "You got lost on the detour."],
  ]),
  sehir_karantina_2: c("Vinegar at the Door", "At the quarantine gate everyone is dipped in vinegar; a child says 'I don't want to be a pickle'.", [
    ["Apply the vinegar yourself.", "The children trusted you; nobody became a pickle.", "Vinegar got in your eye; you wept."],
    ["Sing to the child.", "The child dove into the vinegar laughing.", "The song dragged; the queue grew cross."],
    ["Start selling vinegar.", "Vinegar was out; you filled the gap.", "The vinegar was watered; customers got angry."],
  ]),
  sehir_biyik_vergisi_2: c("The Barber Queue", "To dodge the mustache tax everyone is at the barber; he shouts 'shorter is cheaper'.", [
    ["Trim the mustache.", "The mustache shrank; your face looks odd but the purse is happy.", "The barber cut too much; you're mustache-less."],
    ["Wear a fake mustache.", "The fake mustache wasn't counted; everyone laughed.", "The mustache fell off; a record was made."],
    ["Grow it out and pay with pride.", "The long mustache earned fame; everyone looked at you.", "The mustache got in your food; mustached soup."],
  ]),
  sehir_tavuk_ruhsati_2: c("The Unlicensed Chick", "An unlicensed chick lives in your house. The guard says 'if it walks, it needs a permit'.", [
    ["Get the chick a permit.", "The chick got a permit and cheeped proudly.", "The permit said 'hen'; the chick sulked."],
    ["Carry it, don't let it walk.", "The chick traveled in pockets.", "The chick messed your jacket."],
    ["Sell the chick.", "The buyer was happy.", "The chick came back, every time."],
  ]),
  sehir_vardiya_yasasi_2: c("The Shift Clock", "The shift hours changed by law; the mill wall shows two clocks, both claiming to be right.", [
    ["Ask which clock to follow.", "The foreman said 'follow both'; did you understand?", "The foreman shouted 'whose clock is it?'."],
    ["Bring a third clock.", "The third clock tied the two together.", "Three clocks told three different times."],
    ["Leave early, return early.", "You left early; lunch was hot.", "When you returned early nobody was there."],
  ]),
  sehir_gumruk_tarifesi_2: c("The Customs Suitcase", "The customs officer opens your suitcase: 'Is this soap imported, or merely perfumed?'", [
    ["Declare the soap.", "The soap was declared; the officer sniffed.", "The duty exceeded the soap's price."],
    ["Call it 'local' soap.", "The officer sniffed it and ruled it local.", "The label was French."],
    ["Gift the soap to the officer.", "The officer smiled; waved your crate through.", "The officer said 'bribe'; the soap was seized."],
  ]),
  sehir_cocuk_isci_yasagi_2: c("The School Gate", "After the child labor ban, children at the mill gate wait: 'What do we do now?'", [
    ["Take the children to school.", "The school door opened; they even sniff the notebooks.", "The school was full; the queue long."],
    ["Take them as apprentices with lessons.", "Apprenticing felt like lessons; they learned and worked.", "The inspector said 'child labor'."],
    ["Let them play.", "The children played; the neighborhood rejoiced.", "The ball broke a window."],
  ]),
  sehir_pazar_tatili_2: c("The Sunday Sleep", "On Sunday the whole city sleeps; only you are awake. Even a rooster still crows 'Monday'.", [
    ["Sleep in too.", "A fine sleep; Monday came and you're still dozing.", "You overslept; the landlord knocked."],
    ["Take a Sunday stroll.", "Streets were quiet; the stroll was peaceful.", "Rain fell; no umbrella."],
    ["Quietly open the closed shop.", "Yours was the only open shop; everybody came.", "The inspector passed by and fined you."],
  ]),
  sehir_demiryolu_vergisi_2: c("The Stowaway", "A stowaway was caught in the wagon: 'I am not cargo, I am an idea,' he says.", [
    ["Pay his fare.", "The passenger thanked you; the ride became an idea.", "The passenger forgot you once the train stopped."],
    ["Ship him 'as cargo' cheaply.", "Even as cargo he traveled cheap.", "When the cargo shouted, nobody counted it as cargo."],
    ["Tell the conductor.", "The conductor took the passenger; the ride ended quietly.", "The passenger shouted 'snitch'."],
  ]),
  sehir_karantina_s_2: c("The Soap Queue", "Everyone rushed for soap for the quarantine; a merchant says 'this soap even cleans disease'.", [
    ["Buy the soap.", "The soap worked; at least your hands are clean.", "The soap dissolved; no lather."],
    ["Sell places in the soap queue.", "Selling places worked; the queue turned to paper.", "The inspector saw you selling places."],
    ["Make your own soap.", "The soap smelled nice; neighbors wanted some.", "The soap was caustic; your hands reddened."],
  ]),
  sehir_gelir_vergisi_2: c("The Declaration Form", "The form has a box for 'total income'; you find the box too small.", [
    ["Write the truth.", "It fit the box; the clerk thanked you.", "It overflowed the box; a second form was demanded."],
    ["Write small.", "Small writing meant small tax.", "It was read with a magnifier; a fine came."],
    ["Tell the clerk 'enlarge the box'.", "They enlarged the box; everyone thanked you.", "The clerk said 'rules are rules'."],
  ]),
  sehir_bekci_teskilati_2: c("The Night Watchman", "The night watchman stops you: 'Why are you awake at this hour?' You say 'insomnia'.", [
    ["Offer tea.", "The watchman liked the tea; the night went quieter.", "The tea spilled; the watchman got wet."],
    ["Sing him a lullaby.", "The watchman dozed off; you slipped home quietly.", "The watchman was annoyed by the song."],
    ["Join the watchman.", "You two strolled the night; nothing happened.", "You froze; the watchman never did."],
  ]),
  sehir_baca_kotasi_2: c("The Smoke Quota Is Full", "The chimney quota is full; the mill must run smokeless. The foreman says 'blow fog'.", [
    ["Work smokeless.", "The air is clean; the boiler a bit cold.", "Production stopped; nobody knew what to do."],
    ["Blow fog and call it smoke.", "Fog counted as smoke; the quota was kept.", "The inspector sniffed the fog: 'that's smoke!'"],
    ["Redirect smoke to the neighbor's chimney.", "The neighbor didn't notice; the air was easy.", "The neighbor noticed; the pipes got tangled."],
  ]),
  sehir_sapka_zorunlulugu_2: c("Hat Fashion", "Once hats became mandatory a fashion race began; someone wears a chicken-headed hat. Everyone watches the chicken.", [
    ["Wear a chicken hat.", "The hat drew applause; children followed you.", "The hat fell; even the chicken laughed."],
    ["Start renting hats.", "Rental hats were snatched up.", "The hats never returned."],
    ["Wear a pot instead.", "The pot counted as a hat; dinner was always ready.", "The pot boiled; your head warmed up."],
  ]),
  sehir_mahkeme_ortak_2: c("The Court Bell", "Each time the court bell rings a case opens; this morning it rang on its own.", [
    ["Make the bell a case.", "The bell became the 'defendant'; everyone watched the case.", "The judge said 'a bell cannot bring a case'."],
    ["Cut the bell's rope.", "The bell fell silent; the rain of suits stopped.", "The rope was tangled in the judge's hair."],
    ["Polish the bell.", "The bell shone; nobody sued.", "The bell rang for you."],
  ]),
  sehir_pazar_meydani_ortak_2: c("Cheese on the Square", "A giant cheese wheel is displayed on the square; someone says 'this cheese made me a promise'.", [
    ["Propose splitting the cheese.", "You split it; one slice each, even the cheese smiled.", "The slices differed; a quarrel began."],
    ["Pose with the cheese.", "Your cheesy portrait hung in the market.", "The cheese smell stayed for a week."],
    ["Report it to its owner.", "The owner appeared; he rewarded you.", "The owner said 'the cheese belongs to nobody'."],
  ]),
  sehir_ibadethane_ortak_2: c("The Pigeon Raid", "Pigeons invaded the dome of the house of worship; sermons mingle with their cooing.", [
    ["Pray over the pigeons.", "The pigeons fell quiet; the service passed in peace.", "The pigeons said 'amen'; laughter broke out."],
    ["Sell pigeon feed.", "The feed sold out; the birds were customers too.", "The birds took the feed and skipped the payment."],
    ["Put a ghost statue on the dome.", "The pigeons fled the 'ghost'.", "The ghost washed away in the rain."],
  ]),
  sehir_sur_kulesi_2: c("The Spyglass", "A new spyglass sits in the watchtower; the sentry says 'I see half the city'. Half is the wrong city.", [
    ["Keep watch with the spyglass.", "You spotted the caravan first; the city prepared.", "You held it backwards; everything was far."],
    ["Spy on the neighbor.", "You saw the neighbor's flowers; his garden is lovely.", "The neighbor spotted you in the spyglass."],
    ["Sell the spyglass.", "The spyglass fetched good money; the sentry sulked.", "The spyglass turned out to be 'city property'."],
  ]),
  sehir_han_ortak_2: c("One Bed at the Inn", "Only one bed is left at the inn; three travelers argue at the door. One says 'we'll sleep in turns'.", [
    ["Make them share the bed in turns.", "The rota worked; nobody snored till morning... almost.", "Nobody got up; the rota never ended."],
    ["Auction the bed.", "The bed fetched good money; the winner fell asleep at once.", "The bed was found hanging from the rafters."],
    ["Give up your own bed.", "Travelers thanked you; you slept on the floor.", "The traveler took your bed for a chest."],
  ]),
  sehir_cesme_ortak_2: c("At the Fountain", "Everyone queues at the fountain; a child says 'the water smiled at me'.", [
    ["Listen to the child.", "The water really did sparkle; you rewarded the child.", "The child told a hundred stories."],
    ["Sell water to the queue.", "The queue was thirsty; you sold bucketfuls.", "The fountain is free anyway; they chased you off."],
    ["Make a wish at the fountain.", "The wish came true... or you think it did.", "The wish brought out the neighbor."],
  ]),
  sehir_okul_ortak_2: c("The Library Smell", "An old book in the library 'gives off a smell'; students say it's the 'smell of knowledge'.", [
    ["Read the book.", "The book was an old recipe; you learned to cook.", "The book's dust made you sneeze; pages tore."],
    ["Show the librarian.", "The librarian knew it instantly and thanked you.", "The librarian whispered 'quiet!'."],
    ["Bottle and sell the smell.", "The 'smell of knowledge' bottles sold out.", "The bottles smelled of cheese."],
  ]),
  sehir_hamam_ortak_2: c("A Whisper in the Bathhouse", "Someone whispered in the bathhouse that 'the city has a secret'. The steam spread it at once.", [
    ["Ask for the secret.", "The secret was a recipe; a scent of lather rose.", "The secret was 'about you'; you blushed."],
    ["Swear to keep it.", "Your oath held; the bathhouse liked you.", "The oath dissolved in the steam."],
    ["Sell the secret for a tip.", "Tips rained down; whose secret it was got muddled.", "The secret's owner found you in the bathhouse."],
  ]),
  sehir_adliye_sd_2: c("The File Mountain", "In the court the files are so high they are climbed instead of stairs. Someone asks 'file or mountain?'.", [
    ["Find your file.", "You found your file in three hours; paper smell in your nose.", "When you found your file, it was upside down."],
    ["Sort the files.", "The sorting helped; the court thanked you.", "Your back locked; the files jumbled again."],
    ["Slide down the file mountain.", "Sliding was fun; the clerk got angry but laughed.", "The files collapsed; the damage was billed to you."],
  ]),
  sehir_hal_borsa_sd_2: c("The Exchange Bell", "The exchange bell rang; everyone shouts at once. A merchant asks 'what did I sell?'.", [
    ["Stay calm and sell one thing.", "One trade lifted the price; everyone was surprised.", "The goods went wrong; profit fell."],
    ["Shout like everyone else.", "The more you shouted, the higher the price; your voice went hoarse.", "While shouting you sold the wrong goods."],
    ["Ring the bell yourself.", "You grabbed the bell rope; the exchange applauded.", "The bell snapped; the exchange closed."],
  ]),
  sehir_ibadethane_sd_2: c("The Organ's Voice", "The house of worship's new organ / loudspeaker plays the same note. Neighbors try to guess it.", [
    ["Have the note changed.", "The new note cheered everyone; the service was lovely.", "The new note was worse than the old."],
    ["Start praising the note.", "Everyone said 'one note, many hearts'.", "Nobody took you seriously."],
    ["Plug your ears with cotton.", "A silent service; your soul rested.", "The cotton stayed in; three days of deafness."],
  ]),
  sehir_karakol_sd_2: c("The Report Book", "The station clerk writes 'no incidents'; there's no pen to write one with.", [
    ["Bring a pen.", "The pen arrived; the clerk smiled for the first time.", "The pen didn't write either; the ink had run out."],
    ["Write up the incident yourself.", "The report came out full; the clerk was amazed.", "The report was written about the wrong person."],
    ["Tell the clerk a story.", "The story entered the report; everyone read it.", "The story dragged; the clerk dozed off."],
  ]),
  sehir_istasyon_sd_2: c("The Station Clock", "The station clock shows a different time every day; passengers guess when the train leaves.", [
    ["Use your own watch.", "Your own watch was right; you caught the train.", "Your watch was slow; the train left."],
    ["Ask the station master.", "The master said 'roughly'; roughly right.", "The master didn't know either."],
    ["Write 'correct' on the clock.", "The written clock convinced everyone; the train came.", "The train ignored the writing."],
  ]),
  sehir_su_sebekesi_sd_2: c("The Tap Queue", "New taps came to the neighborhood; everyone queues to fill the first bucket. One tap plays music.", [
    ["Be first in line.", "You drank the first water; it was icy.", "The tap was dry; the queue restarted."],
    ["Sing to the tap.", "The tap accompanied you; the neighborhood cheered.", "The tap went silent; everyone laughed."],
    ["Install a water meter.", "The meter ticks away; water waste ended.", "The meter ran backwards; it gives water."],
  ]),
  sehir_mektep_sd_2: c("The Ruler at School", "At school the teacher says 'knowledge not measured with a ruler isn't knowledge'. The kids bite the ruler.", [
    ["Help with the ruler.", "The measurements worked; the children shouted 'meter'.", "The ruler broke; the measure vanished."],
    ["Replace the ruler.", "The new ruler gleamed; children feared to touch it.", "The new ruler was shorter than the old."],
    ["Make a sword from the ruler.", "The children sword-fought; even the teacher laughed.", "The sword broke; nobody could measure."],
  ]),
  sehir_baca_sd_2: c("The Cloud in the Chimney", "The mill chimney makes its own cloud; it roams the neighborhood dirtying everyone's laundry.", [
    ["Open a laundry service.", "The laundry was clean; customers were many.", "The cloud came back; the laundry darkened again."],
    ["Talk to the cloud.", "The cloud thundered 'sorry'; a while of silence.", "The cloud rained; everyone got wet."],
    ["Suggest a side chimney.", "The side chimney steered the cloud; the air improved.", "The side chimney produced two clouds."],
  ]),
  sehir_istek_tutuklama: c("The Clerk's Whisper", "A court clerk whispers: they will arrest a neighbor 'for no reason', and you'd better not testify.", [
    ["Look away and do not testify.", "The clerk nodded; your name was praised at court.", "Your neighbor stared at you; the court still liked it."],
    ["Mumble something halfway.", "The clerk half-smiled; half the favor came.", "Neither side was pleased."],
    ["Turn the clerk away at the door.", "The clerk grimaced; your conscience is clear.", "The clerk took note; the court will not forget."],
  ]),
  sehir_istek_memur: c("The Clerk's Empty Pocket", "The court heard the tax clerk's pocket is dry: 'Help him out, and your name will be noted.'", [
    ["Fill the clerk's pocket.", "The clerk patted his pocket; your name glowed at court.", "The purse vanished, and a witness saw you."],
    ["Give a small gift.", "The gift was accepted; the clerk will remember you.", "The gift was found 'small'; still, it was noted."],
    ["Tell the clerk 'no'.", "The clerk pursed his lips; pocket and conscience at ease.", "The clerk spread word that you are stingy."],
  ]),
  sehir_istek_elci: c("Before the Envoy", "A foreign envoy is visiting; the court wants you to be a 'witness' to squeeze something out of him.", [
    ["Lie in the court's favor.", "The envoy believed it; the court crowned you its favorite.", "The envoy spotted the lie; you were disgraced."],
    ["Dress up the truth a little.", "The dressed-up truth worked; the court is pleased.", "The dressing was too much; the envoy raised a brow."],
    ["Withdraw as a witness.", "The envoy left; you fooled nobody.", "The court noted you as 'unreliable'."],
  ]),
  sehir_istek_borc: c("The King's Gambling Debt", "The king lost at dice; the court hints 'a friend should cover the debt'. Eyes are on you.", [
    ["Pay the debt yourself.", "The king raised his cup; you were called 'friend'.", "The debt was paid; the king forgot, the court didn't."],
    ["Pay half and promise the rest.", "Half the debt bought half the favor.", "Your promise did not count; you still owe."],
    ["Suggest the king quit dice.", "The king laughed; the dice hid for a week.", "The king raged; the court turned its back."],
  ]),
  sehir_istek_dedikodu: c("A Rumor Order", "The court wants you to spread a rumor that a noble 'plans a rebellion'. No proof; doubt is cheap.", [
    ["Spread the rumor.", "The rumor flew; you became the court's favorite.", "The noble found you; everyone learned the tale."],
    ["Soften the rumor a little.", "The rumor became 'curiosity'; the court still smiled.", "Nobody believed it; nobody was pleased."],
    ["Debunk the rumor.", "The noble thanked you; the court frowned.", "The court wrote you off as 'too honest'."],
  ]),
  sehir_istek_av: c("The Hunting Party", "The king goes hunting; the court says 'pretend your arrow felled the king's stag'. The deer smirks.", [
    ["Pretend you shot the stag.", "The king gloated; the court's laughter was on you.", "Your arrow nicked your own foot; the king roared."],
    ["Raise a cup to the king.", "The cup rose; your name was heard at court.", "The cup tipped; wine hit the king's crown."],
    ["Skip the hunt.", "You stayed home; the deer slept soundly too.", "The court saw your name blank on the list."],
  ]),
  sehir_istek_gazete: c("A Newspaper Order", "The palace wants a favorable 'news item' printed; it expects a witness quote and some embellishment from you.", [
    ["Write the ordered story.", "The story made the headlines; the palace knew you.", "The story was exposed as false."],
    ["Keep the story short.", "The short story still served its purpose.", "The story sat in a corner; nobody read it."],
    ["Refuse to publish.", "The ink dried; your conscience is at ease.", "The palace noted your pen on the blacklist."],
  ]),
  sehir_istek_ihale: c("The Cousin's Contract", "The palace wants you to award a new road contract to 'the palace's cousin'. The cousin owns one shovel.", [
    ["Give the contract to the cousin.", "The cousin waved his shovel; the palace loved you.", "The road was a pit; the blame fell on you."],
    ["Make the cousin a partner.", "The partnership held; the palace felt a balanced joy.", "The cousin left the partnership halfway."],
    ["Put the contract up for auction.", "The auction ran clean; the palace frowned.", "The auction got heated; nobody was pleased."],
  ]),
  sehir_istek_grev: c("Strikebreakers", "A factory strike is on; the palace wants you to 'find a few men and settle it'. The men are pricey, strikers angry.", [
    ["Gather men and break the strike.", "The strike dispersed; the palace called you 'valuable'.", "A brawl broke out; the wounded were put on your tab."],
    ["Mediate.", "Both sides half-agreed; the palace was partly pleased.", "The mediation dragged on; nobody gained."],
    ["Tell the palace 'I won't get involved'.", "The strikers will remember you; so will the palace.", "Both palace and factory cooled toward you."],
  ]),
  sehir_istek_bakan: c("The Minister's Debt", "A minister's creditors are at the door; the palace hints that, 'as a friend', you should assume the debt.", [
    ["Assume the debt.", "The minister thanked you; doors opened at the palace.", "The debt grew; the minister was dismissed."],
    ["Arrange installments.", "The installments were accepted; the palace called you 'smart'.", "The creditors rejected the installments."],
    ["Tell the minister to fix it himself.", "The minister scowled; your purse was spared.", "The minister called you 'stingy' around."],
  ]),
  sehir_istek_denetim: c("Forgetting the Inspection", "The palace wants you to 'forget' a factory inspection; the owner is an old friend. The chimney keeps smoking.", [
    ["Forget the inspection.", "The inspection never happened; the palace is grateful.", "A worker complained; the name stuck to you."],
    ["Postpone the inspection and note it.", "It was postponed; the palace was a bit pleased.", "The ledger got mixed up; nobody remembered."],
    ["Do the inspection.", "The factory was fined; the palace made a sour face.", "The owner complained about you at the palace."],
  ]),
  sehir_istek_balo: c("The Palace Ball", "The palace is throwing a ball and seeks a sponsor. The sponsor's hat is funny; the bill is funnier.", [
    ["Sponsor the ball.", "Everyone laughed at your hat; the palace wrote you down.", "The bill beat the hat; you were still applauded."],
    ["Sponsor half.", "Half the sponsorship earned half the thanks.", "The hall stayed empty; the loss was yours."],
    ["Send the invitation back.", "The ball played without you; you rested at home.", "The palace noted you as a 'homebody'."],
  ]),
  sehir_istek_basvuru: c("The Court's Wish", "The court wants an 'official letter' from you to seize a noble's land. The letter will be forged.", [
    ["Write the letter and sign it.", "The letter worked; the court seated you at the head.", "The forgery was spotted; the signature stayed on you."],
    ["Write the letter, leave it unsigned.", "The unsigned letter still did the job.", "The letter was ruled 'invalid'."],
    ["Tear up the letter.", "The pieces blew away; your conscience is clean.", "The court collected the scraps, annoyed."],
  ]),
  sehir_istek_hazine: c("The Treasury's Gap", "The treasury has a gap; the court expects a 'voluntary donation' from you. 'Voluntary' is underlined.", [
    ["Make the 'voluntary' donation.", "The treasury breathed; your name was read at court.", "The donation vanished; thanks came halved."],
    ["Donate goods.", "The goods were counted; the court smiled faintly.", "The goods were judged 'rotten'."],
    ["Decline to donate.", "Your purse is safe; the court raised a brow.", "The court wrote it down as 'stubbornness'."],
  ]),
  sehir_istek_oy: c("Election Duty", "An election nears; the palace wants you to collect votes for its candidate. Your neighborhood has its own troubles.", [
    ["Buy the votes.", "The ballot box filled; the palace crowned you.", "A ballot turned up with a price tag on it."],
    ["Hold a neighborhood meeting.", "The soup was good; the votes split half and half.", "The meeting turned into a quarrel; nobody voted."],
    ["Stay neutral.", "You voted and told nobody.", "The palace disliked the word 'neutral'."],
  ]),
  sehir_istek_hisse: c("The Palace's Shares", "A palace friend's company is selling shares; the palace cares that you be among 'the first buyers'.", [
    ["Buy the shares at once.", "The shares shone; the palace wrote your name in its book.", "The shares crashed; the palace still said 'friend'."],
    ["Buy a small amount.", "A small stake earned a small thank-you.", "The stake was found 'symbolic'."],
    ["Decline the shares.", "Your purse is safe; the door closed a little.", "The palace noted you as 'risk-averse'."],
  ]),
};
