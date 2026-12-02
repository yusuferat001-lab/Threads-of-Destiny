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
};
