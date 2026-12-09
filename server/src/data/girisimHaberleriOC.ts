/**
 * Orta Çağ proje haberleri (v86). Biçim ve tema kodları: `girisimHaberleri.ts`.
 * Her ülke × meslek: [kısa A, kısa B, uzun A, uzun B]; her proje: [başı, ortası (kısa Din Adamı'nda null), sonu].
 */
import type { HaberAgaci } from "./girisimHaberleri";

export const HABER_ORTA_CAG: HaberAgaci = {
  // ── Fransa ──
  "Orta Çağ|Fransa": {
    "Tüccar": [
      [
        ["f", "Sarraf, Troyes'ya gidecek kumaş ve şarap yükü için avansı kısıyor.", "The banker is cutting the advance for the cloth and wine bound for Troyes."],
        ["h", "Provins yolunda kervan kollayan haydut çeteleri görüldü.", "Bandit gangs lie in wait for caravans on the Provins road."],
        ["k", "Panayırda rakip tüccarlar aynı kumaşı daha ucuza satıyor.", "At the fair, rival merchants sell the same cloth cheaper."],
      ],
      [
        ["r", "Panayır kâtibi tezgâh hakkı için ek harç istiyor.", "The fair's clerk demands an extra fee for the stall right."],
        ["d", "Sezon başında panayıra gelen müşteri beklenenden az.", "Fewer customers than expected are coming to the fair this season."],
        ["k", "Komşu tezgâh sahibi senin yerini çalmaya çalışıyor.", "A neighbouring stallholder is trying to steal your pitch."],
      ],
      [
        ["f", "Marsilya sarrafları Levant seferi için ağır faiz istiyor.", "Marseille's bankers demand heavy interest for the Levant voyage."],
        ["v", "Akdeniz'de fırtına mevsimi erken bastırdı; yol uzuyor.", "The storm season came early on the Mediterranean; the voyage lengthens."],
        ["h", "Dönüşte korsan gemileri baharat yüklü gemileri kolluyor.", "On the return, pirate ships stalk spice-laden vessels."],
      ],
      [
        ["i", "Şehir meclisi berat için kefil ve itibar belgesi istiyor.", "The city council wants guarantors and proof of standing for the charter."],
        ["k", "Rakip bir tüccar evi aynı berat için meclise rüşvet sunuyor.", "A rival merchant house offers the council bribes for the same charter."],
        ["r", "Berat harcı artırıldı; son mühür için ek ödeme isteniyor.", "The charter fee was raised; an extra payment is asked for the final seal."],
      ],
    ],
    "Zanaatkâr": [
      [
        ["t", "Flanders yününün fiyatı bir gecede fırladı.", "The price of Flemish wool shot up overnight."],
        ["z", "Boyahanede kazan taştı; bir parti kumaş lekelendi.", "A vat overflowed in the dye-house; a batch of cloth is stained."],
        ["d", "Panayır alıcıları yeni dokumanın rengini tuhaf buluyor.", "Fair buyers find the colour of the new weave strange."],
      ],
      [
        ["t", "Aranan bitki ve toprak boyaları kıtlaştı.", "The plant and earth pigments you need have grown scarce."],
        ["e", "Boyacı kalfa tarifin sırrını başka atölyeye satmaya hazır.", "Your journeyman dyer is ready to sell the secret to another workshop."],
        ["i", "Lonca boyacıları yeni tarifi usulsüz ilan etmek istiyor.", "The guild dyers want to declare the new recipe irregular."],
      ],
      [
        ["f", "Katedral kurulu ilk ödemeyi geciktiriyor; cam ve kurşun peşin alınmalı.", "The cathedral chapter delays the first payment; glass and lead must be bought up front."],
        ["z", "Fırında bir parti vitray çatladı; pano baştan yapılmalı.", "A batch of glass cracked in the kiln; the panel must be redone."],
        ["i", "Piskopos taslaktaki azizin yüzünü beğenmedi, değiştirmek istiyor.", "The bishop dislikes the saint's face in the design and wants it changed."],
      ],
      [
        ["e", "Ustalık eserinde yardım edecek kalfa daha yüksek ücret istiyor.", "The journeyman helping with the masterpiece asks for higher pay."],
        ["k", "Rakip bir usta aynı yıl kendi eserini sunmaya hazırlanıyor.", "A rival master is preparing to present his own piece the same year."],
        ["i", "Lonca jürisi eserde kusur arıyor; sert bir inceleme bekleniyor.", "The guild jury hunts for flaws; a harsh inspection awaits."],
      ],
    ],
    "Din Adamı": [
      [
        ["f", "Köylüler bağış sözü verdi ama ürün kötü, sadaka tutuk geliyor.", "Villagers pledged alms, but the harvest is poor and gifts come slowly."],
        null,
        ["r", "Piskoposluk şapel için resmî izin ve harç istiyor.", "The bishopric wants a formal licence and fee for the chapel."],
      ],
      [
        ["t", "Çan dökümü için bronz ve usta bulmak zorlaştı.", "Bronze and a founder for the bell are hard to find."],
        null,
        ["z", "Kule iskelesi sallanıyor; yapı kazası tehlikesi var.", "The tower scaffolding sways; there is a danger of an accident."],
      ],
      [
        ["f", "Hacı kafilesi için erzak ve konaklama parası yetmiyor.", "Money for provisions and lodging for the pilgrim band falls short."],
        ["h", "Pireneler geçidinde haydutlar hacıları soyuyor.", "Bandits rob pilgrims at the Pyrenean pass."],
        ["s", "Kafilede ateşli hastalık çıktı; geri dönüş tehlikede.", "A fever broke out in the band; the return is in danger."],
      ],
      [
        ["r", "Arazi için hem piskopos hem kral ayrı hak talep ediyor.", "Both bishop and king claim rights over the land for the abbey."],
        ["e", "İnşaat ustaları zam istiyor, taş ocağı işçileri işi bıraktı.", "Builders ask for higher pay and the quarry workers have downed tools."],
        ["i", "Rahipler manastır kuralına itiraz ediyor; piskopos inceleme istiyor.", "The monks object to the abbey's rule; the bishop asks for an inquiry."],
      ],
    ],
  },

  // ── Kutsal Roma ──
  "Orta Çağ|Kutsal Roma": {
    "Tüccar": [
      [
        ["t", "Köln'de mavna kirası bir anda arttı.", "Barge hire at Cologne suddenly went up."],
        ["v", "Ren taştı; akıntı mavnaları sürüklüyor.", "The Rhine is in flood; the current drags the barges."],
        ["r", "Nehir boyunca her derebeyi ayrı geçiş harcı istiyor.", "Every lord along the river demands his own toll."],
      ],
      [
        ["i", "Hansa meclisi başvurunda sicilini ve kefilini sorguluyor.", "The Hansa council probes your record and guarantors."],
        ["k", "Hansa'dan bir tüccar senin iskele hakkına göz dikti.", "A Hansa merchant has his eye on your quay right."],
        ["r", "Üyelik aidatı ve depo harcı yenilendi.", "Membership dues and warehouse fees have been revised."],
      ],
      [
        ["f", "Kogge gemisi için sarraflar ağır teminat istiyor.", "Bankers demand heavy security for the cog."],
        ["v", "Baltık'ta kış buzu erken bastırdı; gemiler limanda kalabilir.", "Winter ice sets in early on the Baltic; ships may be stuck in port."],
        ["h", "Dönüşte Baltık korsanları kürk ve balmumu yüklü gemileri kolluyor.", "On the return, Baltic pirates stalk ships laden with fur and wax."],
      ],
      [
        ["r", "Novgorod boyarları kontor için yüksek kira istiyor.", "The Novgorod boyars ask a high rent for the Kontor."],
        ["k", "Rakip bir Hansa şehri aynı postaya göz dikti.", "A rival Hansa city covets the same post."],
        ["e", "Kontordaki yerel kâtip ve muhafızlar zam istiyor.", "The local clerk and guards at the Kontor ask for raises."],
      ],
    ],
    "Zanaatkâr": [
      [
        ["t", "Demir ve bakır fiyatları yükseldi.", "Iron and copper prices have climbed."],
        ["z", "Tel çekme tezgâhı kırıldı; üretim durdu.", "The wire-drawing bench broke; production stopped."],
        ["d", "Pazar esnafı çivi ve teli eskiye göre ucuza istiyor.", "Market traders want nails and wire cheaper than before."],
      ],
      [
        ["e", "Tezgâh tasarımını bilen kalfa başka atölyeye gitmek istiyor.", "The journeyman who knows the bench design wants to go to another workshop."],
        ["z", "Deneme tezgâhının dişlisi çatladı.", "A gear on the trial bench cracked."],
        ["i", "Lonca yeni aleti kural dışı sayıyor.", "The guild deems the new tool contrary to its rules."],
      ],
      [
        ["f", "Şehir meclisi saat için söz verdiği avansı kısmak istiyor.", "The town council wants to cut the advance promised for the clock."],
        ["z", "Dişli çarklar ayarı tutturmuyor; saat sürekli şaşıyor.", "The gears will not keep time; the clock keeps drifting."],
        ["i", "Meclis saati meydana kurmadan önce sıkı denetim istiyor.", "The council wants a strict inspection before the clock is raised in the square."],
      ],
      [
        ["t", "Zırh için çelik ve deri tedarikçileri fiyat artırdı.", "Steel and leather suppliers raised their prices for the armour."],
        ["w", "Prens savaşa hazırlanıyor; teslim tarihi öne çekildi.", "The prince readies for war; the delivery date is moved forward."],
        ["i", "Cephanelik müfettişi teslim edilen zırhlarda kusur arıyor.", "The armoury inspector hunts for flaws in the delivered armour."],
      ],
    ],
    "Din Adamı": [
      [
        ["t", "Şifalı ot tohumu ve arpa bulmak zorlaştı.", "Herb seed and barley are hard to come by."],
        null,
        ["d", "Çevre halkı yeni birayı ve ot çaylarını denemeye çekiniyor.", "The neighbours hesitate to try the new beer and herbal brews."],
      ],
      [
        ["f", "Hamam için su kanalı masrafı tahminden fazla çıktı.", "The water channel for the bath costs more than expected."],
        null,
        ["s", "Revire gelen hastalar arasında bulaşıcı bir hastalık görüldü.", "A contagious disease appears among the patients at the infirmary."],
      ],
      [
        ["f", "Soylular okul için söz verdikleri bağışı geciktiriyor.", "The nobles delay the donations they promised for the school."],
        ["e", "Okula öğretmen olacak bilgin ücret ve konut istiyor.", "The scholar who will teach asks for pay and lodging."],
        ["i", "Piskopos kütüphanedeki bazı kitapları sakıncalı buluyor.", "The bishop finds some books in the library objectionable."],
      ],
      [
        ["f", "Hacıların toplaması gereken yol parası eksik kaldı.", "The pilgrims' road money has fallen short."],
        ["h", "Alp geçitlerinde haydutlar hacıları soyuyor.", "Bandits rob pilgrims at the Alpine passes."],
        ["w", "Roma'da iki hizip çatışıyor; şehre giriş güvensiz.", "Two factions clash in Rome; entering the city is unsafe."],
      ],
    ],
  },

  // ── Bizans ──
  "Orta Çağ|Bizans": {
    "Tüccar": [
      [
        ["t", "Hasat kötü gidince şarap ve zeytinyağı fiyatı arttı.", "Wine and oil prices rose after a poor harvest."],
        ["v", "Ege'de meltem azdı; küçük tekneler adalar arası geçemiyor.", "The meltemi rages on the Aegean; small boats cannot cross between the isles."],
        ["h", "Adalar arasında korsanlar yük teknelerini yağmalıyor.", "Pirates plunder cargo boats among the isles."],
      ],
      [
        ["r", "Liman memuru iskele hakkı için ek harç istiyor.", "The harbour official asks an extra fee for the quay right."],
        ["k", "Komşu iskele sahibi müşterilerini çekmeye çalışıyor.", "The neighbouring quay owner is trying to draw away your customers."],
        ["d", "Bu sezon limana uğrayan gemi sayısı azaldı.", "Fewer ships have called at the harbour this season."],
      ],
      [
        ["f", "Kervana ortak olmak için peşin bir pay isteniyor.", "An up-front share is demanded to join the caravan."],
        ["h", "Doğu Anadolu'da Türkmen akıncıları kervan yollarını tutuyor.", "Turkmen raiders hold the caravan roads in eastern Anatolia."],
        ["r", "Trabzon dönüşünde gümrük yeni bir kantar vergisi koydu.", "On the return at Trebizond, customs imposed a new weighing tax."],
      ],
      [
        ["i", "Saray görevlileri ferman için armağan bekliyor.", "Court officials expect gifts for the decree."],
        ["k", "Venedikli bir tüccar aynı ayrıcalık için saray eşrafını yanına çekiyor.", "A Venetian merchant is winning over court notables for the same privilege."],
        ["r", "Ferman mührü için son harçlar ve divan ücretleri çıktı.", "Final fees and chancery charges arose for the decree's seal."],
      ],
    ],
    "Zanaatkâr": [
      [
        ["t", "Mozaik küpleri için renkli cam ve taş bulmak zorlaştı.", "Coloured glass and stone for tesserae are hard to find."],
        ["e", "Mozaikçi kalfa atölyeden ayrılıp başka bir ustayla çalışmak istiyor.", "Your mosaicist journeyman wants to leave for another master."],
        ["d", "Küçük kiliseler bağış toplayamadığı için siparişleri erteliyor.", "Small churches postpone orders because they cannot raise funds."],
      ],
      [
        ["t", "Fırın için odun ve kum fiyatları arttı.", "Firewood and sand prices for the furnace have risen."],
        ["z", "Fırın çatladı; ateş sızıntısı atölyeyi tehdit ediyor.", "The furnace cracked; escaping fire threatens the workshop."],
        ["k", "Çarşıda ithal camlar senin ürünlerini sıkıştırıyor.", "Imported glass squeezes your wares in the bazaar."],
      ],
      [
        ["t", "Saray için ipek iplik ve boya pahalandı.", "Silk thread and dye for the palace have grown dear."],
        ["e", "Dokumacılar ağır sipariş yüzünden fazla mesai istiyor.", "Weavers ask for overtime because of the heavy order."],
        ["i", "Saray denetçisi dokumada kusur arıyor; kabul riske girdi.", "The palace inspector hunts for flaws; acceptance is at risk."],
      ],
      [
        ["f", "Kilise ilk ödemeyi geciktirdi; iskele ve taş masrafı peşin.", "The church delays the first payment; scaffolding and stone are paid up front."],
        ["z", "Kubbe duvarında çatlak büyüyor; onarım planı değişmeli.", "A crack in the dome wall is growing; the repair plan must change."],
        ["i", "Patrikhane onarımı sıkı inceleyecek; tek hata ününü zedeler.", "The patriarchate will inspect closely; a single flaw would stain your name."],
      ],
    ],
    "Din Adamı": [
      [
        ["t", "İkona için altın yaprağı ve yumurta boyası bulmak zorlaştı.", "Gold leaf and egg tempera for icons are hard to find."],
        null,
        ["d", "Hacılar bu sezon ikona almaya isteksiz.", "Pilgrims are unwilling to buy icons this season."],
      ],
      [
        ["t", "Parşömen ve mürekkep kıtlaştı.", "Parchment and ink have grown scarce."],
        null,
        ["i", "Keşiş kâtipler eski metinleri değiştirdiğin için seni kınıyor.", "Scribes rebuke you for altering the old texts."],
      ],
      [
        ["i", "Athos'taki yerleşik manastırlar yeni bir manastıra karşı çıkıyor.", "The established monasteries on Athos oppose a new one."],
        ["e", "Rahipler dağdaki sert yaşam yüzünden bırakıp gitmeyi düşünüyor.", "Monks consider leaving because of the harsh life on the mountain."],
        ["r", "Patrikhane manastır tüzüğünü onaylamayı bekletiyor.", "The patriarchate delays approving the monastery's charter."],
      ],
      [
        ["f", "Emanet için sandık ve ziynet masrafı bağışları aşıyor.", "The cost of the reliquary and trappings exceeds the alms."],
        ["h", "Yürüyüş yolunda emaneti çalmak isteyen haydutlar var.", "Thieves on the route want to steal the relic."],
        ["i", "Yerel piskopos emanetin gerçekliğini sorguluyor.", "The local bishop questions the relic's authenticity."],
      ],
    ],
  },

  // ── Selçuklu ──
  "Orta Çağ|Selçuklu": {
    "Tüccar": [
      [
        ["t", "Konya'da deve ve katır kirası arttı.", "Camel and mule hire has gone up in Konya."],
        ["v", "Tuz Gölü civarında kar ve tipi yolu kapattı.", "Snow and blizzards closed the road near the Salt Lake."],
        ["r", "Sivas hanının kâtibi yeni bir konaklama vergisi istiyor.", "The Sivas han's clerk asks a new lodging tax."],
      ],
      [
        ["f", "Vakıf müdürü hisse bedelinin peşin ödenmesini istiyor.", "The endowment steward demands the share price in full up front."],
        ["d", "Bu yıl hana uğrayan kervan sayısı azaldı.", "Fewer caravans have stopped at the han this year."],
        ["i", "Vakıf müfettişi hesap defterini inceleyecek.", "The endowment inspector will audit the accounts."],
      ],
      [
        ["f", "Büyük sefer için sarraflar yüksek faizli avans istiyor.", "Bankers ask high interest on the advance for the great expedition."],
        ["h", "Horasan çölünde haydut baskınları arttı.", "Bandit raids have grown in the Khorasan desert."],
        ["k", "Semerkant'ta rakip kervan tüccarları fiyatı kırıyor.", "Rival caravan traders cut prices in Samarkand."],
      ],
      [
        ["i", "Divan görevlileri ferman için hediye ve komisyon istiyor.", "Divan officials expect gifts and commissions for the decree."],
        ["k", "Rakip bir tüccar vezire yakın biriyle görüşüyor.", "A rival merchant is meeting someone close to the vizier."],
        ["r", "Ferman yazımı için ek harç ve mühür bedeli çıktı.", "An extra fee and sealing charge arose for the decree."],
      ],
    ],
    "Zanaatkâr": [
      [
        ["t", "Çini sırı için gereken kobalt pahalandı.", "The cobalt needed for tile glaze has gone up in price."],
        ["z", "Fırında bir sıra çini çatladı.", "A tray of tiles cracked in the kiln."],
        ["d", "Çarşı esnafı yeni desenleri tutmuyor, eskilerini istiyor.", "Bazaar traders reject the new patterns and want the old ones."],
      ],
      [
        ["t", "Yeni sır için nadir mineraller kıtlaştı.", "The rare minerals for the new glaze have grown scarce."],
        ["e", "Çırak tarifin sırrını başka ustaya anlatıyor.", "An apprentice is telling the recipe's secret to another master."],
        ["k", "Rakip çini ustası benzer bir sır çıkardı.", "A rival tile-maker has produced a similar glaze."],
      ],
      [
        ["f", "Kervansaray yapımcısı ödemeyi taksitlendirmek istiyor.", "The caravanserai's builder wants to pay in instalments."],
        ["z", "Taş ocağında göçük oldu; blok sevkiyatı gecikiyor.", "A collapse at the quarry delays stone shipments."],
        ["i", "Vakıf müfettişi kemer ve çini işlerini sıkı denetliyor.", "The endowment inspector scrutinises the arches and tilework."],
      ],
      [
        ["r", "Saray atölyesi için ruhsat ve harç ödenmeli.", "A licence and fees must be paid for the court atelier."],
        ["k", "Sarayda başka bir çini ustası da yer edinmek istiyor.", "Another tile master also wants a place at court."],
        ["d", "Saray yeni modaya yöneldi; desenlerin değişmesini istiyor.", "The court turns to a new fashion and wants the patterns changed."],
      ],
    ],
    "Din Adamı": [
      [
        ["t", "Zaviye aşevi için buğday ve odun bulmak zorlaştı.", "Wheat and firewood for the lodge's soup kitchen are hard to find."],
        null,
        ["k", "Yakındaki başka bir zaviye yolcuları kendine çekiyor.", "Another lodge nearby draws the travellers away."],
      ],
      [
        ["t", "Çeşme için borulama taşı ve usta bulmak zor.", "Piping stone and a craftsman for the fountain are hard to find."],
        null,
        ["z", "Su yolu tıkandı; sebilde su akmıyor.", "The water line is blocked; the sabil runs dry."],
      ],
      [
        ["f", "Vakfa söz verilen gelir gelmiyor; yapım parası eksik.", "Promised revenue for the endowment does not arrive; building funds fall short."],
        ["e", "Kıdemli müderrisler maaş zammı istiyor.", "The senior teachers ask for pay raises."],
        ["i", "Kadı, medrese programındaki bir dersi tartışmalı buluyor.", "The qadi finds one lesson in the madrasa curriculum contentious."],
      ],
      [
        ["f", "Hacıların yol parası ve erzak bedeli toplanamadı.", "The pilgrims' road money and provisions could not be raised."],
        ["h", "Çölde Bedevi çeteler hacıların yolunu kesiyor.", "Bedouin bands cut the pilgrims' road in the desert."],
        ["s", "Mekke dönüşünde kafilede hastalık yayıldı.", "Disease spread through the band on the return from Mecca."],
      ],
    ],
  },

  // ── Eyyubiler ──
  "Orta Çağ|Eyyubiler": {
    "Tüccar": [
      [
        ["t", "Şeker ve sabun fiyatları yükseldi.", "Sugar and soap prices have risen."],
        ["h", "Sina yolunda Frenk akıncıları ve haydutlar kervan kolluyor.", "Frankish raiders and bandits lie in wait for caravans on the Sinai road."],
        ["r", "Kahire gümrüğü sabun ve kumaşa yeni bir harç koydu.", "Cairo customs imposed a new levy on soap and cloth."],
      ],
      [
        ["r", "Çarşı nazırı dükkân hakkı için ek harç istiyor.", "The bazaar's overseer asks an extra fee for the shop right."],
        ["k", "Komşu dükkân sahibi senin müşterilerini çekmeye çalışıyor.", "The neighbouring shopkeeper is trying to draw off your customers."],
        ["d", "Ödeme güçlüğü yüzünden şehirde alışveriş durgun.", "Trade is slack in the city because of payment troubles."],
      ],
      [
        ["f", "Karimi tüccarları sefer için ağır ortaklık payı istiyor.", "The Karimi merchants ask a heavy partnership share for the voyage."],
        ["v", "Muson rüzgârları şaştı; gemiler Aden'de bekliyor.", "The monsoon winds have shifted; ships wait at Aden."],
        ["h", "Kızıldeniz korsanları baharat yüklü gemileri tutuyor.", "Red Sea pirates seize spice-laden ships."],
      ],
      [
        ["r", "Aden emiri ticaret evi için yüksek kira ve armağan istiyor.", "The emir of Aden asks high rent and gifts for the trading house."],
        ["e", "Evi yönetecek yerli kâtip ve muhafızlar zam istiyor.", "The local clerk and guards who run the house ask for raises."],
        ["k", "Rakip Hint tüccarları Aden'de aynı hatta göz dikmiş.", "Rival Indian traders eye the same route at Aden."],
      ],
    ],
    "Zanaatkâr": [
      [
        ["t", "Çelik dövmek için kömür ve demir cevheri pahalandı.", "Coal and iron ore for forging steel have risen in price."],
        ["z", "Dövme sırasında bir parti kılıç çatladı.", "A batch of blades cracked during forging."],
        ["d", "Çarşı alıcıları kılıcın eğriliğini beğenmedi, pazarlık sert.", "Bazaar buyers dislike the curve of the blade and haggle hard."],
      ],
      [
        ["e", "Usta dövmeci yeni usulü öğretmek için ek ücret istiyor.", "The master smith asks extra pay to teach the new method."],
        ["z", "Yeni usulde ocağın ısısı kontrolden çıktı.", "The forge's heat got out of control with the new method."],
        ["k", "Rakip bir demirci usulü kopyalamaya çalışıyor.", "A rival smith is trying to copy the method."],
      ],
      [
        ["t", "Zırh ve kılıç için demir ve deri fiyatı arttı.", "Iron and leather for armour and swords have gone up."],
        ["w", "Haçlı hareketi yüzünden teslim tarihi öne çekildi.", "Because of Crusader movements the delivery date is moved forward."],
        ["i", "Kale kumandanı teslim edilen silahlarda kusur arıyor.", "The castle commander hunts for flaws in the delivered weapons."],
      ],
      [
        ["f", "Büyük ocak için kömür ve usta masrafı hesabın üstüne çıktı.", "Coal and master-smith costs for the great forge exceed your estimate."],
        ["z", "Ocak duvarında çatlak çıktı; ısı kaybı üretimi aksatıyor.", "A crack in the forge wall causes heat loss and slows production."],
        ["d", "Ünlü Şam çeliği için yeni sipariş gelmiyor; pazar durgun.", "No new orders for the famed Damascus steel; the market is quiet."],
      ],
    ],
    "Din Adamı": [
      [
        ["t", "Şifahane için ilaç otu ve kazan bulmak zor.", "Medicinal herbs and cauldrons for the hospital are hard to find."],
        null,
        ["s", "Mahallede ateşli hastalık yayıldı; aşevi ve şifahane kalabalık.", "A fever has spread through the quarter; the hospital and kitchen are crowded."],
      ],
      [
        ["t", "Kâğıt ve mürekkep fiyatı arttı.", "Paper and ink prices have gone up."],
        null,
        ["i", "Bazı âlimler kütüphanedeki kitapların seçimini eleştiriyor.", "Some scholars criticise the choice of books in the library."],
      ],
      [
        ["f", "Hacıların yol parası ve deve kirası toplanamadı.", "The pilgrims' road money and camel hire could not be gathered."],
        ["h", "Sina ve Hicaz yolunda Bedevi baskınları var.", "There are Bedouin raids on the Sinai and Hijaz road."],
        ["s", "Kafilede susuzluk ve hastalık yayıldı.", "Thirst and disease have spread through the caravan."],
      ],
      [
        ["f", "Vakıf geliri için söz verilen dükkânlar kiraya verilemiyor.", "The shops promised for the endowment's income cannot be let."],
        ["e", "Taş ustaları ve işçiler ücret zammı istiyor.", "Masons and labourers ask for pay raises."],
        ["i", "Emir, külliyenin kapısındaki yazıtı değiştirmeni istiyor.", "The emir wants you to change the inscription on the complex's gate."],
      ],
    ],
  },
};
