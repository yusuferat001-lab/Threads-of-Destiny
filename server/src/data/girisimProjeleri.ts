/**
 * Büyük Girişim proje kataloğu (v85): çağ × ülke × meslek × (kısa | uzun).
 * Kısa (seviye 1) = yakın/küçük iş, düşük kâr; uzun (seviye 2) = uzak/büyük iş, yüksek kâr.
 * Yalnız anlatım/adlandırma farkıdır; sayılar `GIRISIM_SEVIYELERI` ve ortak/modül/ulak sistemindedir.
 * Eşleşme yoksa `data/girisim.ts` içindeki genel (çağ/ülkesiz) türler kullanılır.
 */
import type { GirisimMeslek } from "./girisim";

/** [simge, trAd, trAçıklama, enAd, enAçıklama] */
export type ProjeSatiri = [string, string, string, string, string];
export type ProjeCifti = [ProjeSatiri, ProjeSatiri];

export const GIRISIM_PROJELERI: Record<string, Record<GirisimMeslek, ProjeCifti>> = {
  // ── Orta Çağ ──────────────────────────────────────────────────────────────
  "Orta Çağ|Fransa": {
    "Tüccar": [
      ["🐫", "Champagne Panayırı Kervanı", "Troyes ve Provins panayırlarına kumaş, şarap ve deri götür; yakın yol, küçük ama güvenli kâr.", "Champagne Fair Convoy", "Haul cloth, wine and leather to the fairs of Troyes and Provins: a short road, a small but safe profit."],
      ["🚢", "Doğu Baharat Seferi", "Marsilya'dan gemiyle Levant'a geç; baharat ve ipekle dön. Yol uzun, deniz acımasız, kâr büyük.", "Levant Spice Voyage", "Sail from Marseille to the Levant and return with spice and silk. A long road, a cruel sea, a great prize."],
    ],
    "Zanaatkâr": [
      ["🧵", "Flaman Usulü Kumaş Denemesi", "Atölyede Flanders tarzı boyalı yünlü dokumayı dene ve panayıra sür.", "Flemish-Style Cloth Trial", "Try Flemish-style dyed woollen cloth in your workshop and bring it to the fair."],
      ["⛪", "Katedral Vitray Siparişi", "Yıllarca sürecek büyük bir katedral için vitray ve taş işi üstlen; tamamlanırsa adın kalır, kesenin ağzı açılır.", "Cathedral Glasswork Commission", "Take on stained glass and stonework for a great cathedral that takes years; finished, it makes your name and fills your purse."],
    ],
    "Din Adamı": [
      ["🕯️", "Köy Şapeli ve Sadaka Evi", "Çevre köylerde bir şapel ve sadaka evi kur; küçük bir cemaat toplan.", "Village Chapel and Almshouse", "Found a chapel and almshouse in nearby villages and gather a small flock."],
      ["🐚", "Compostela Hac Yolu", "Santiago de Compostela'ya büyük bir hac kafilesi düzenle; yol boyu konaklama ve bağış toplanır.", "Road to Compostela", "Organise a great pilgrimage to Santiago de Compostela, with lodging and alms along the way."],
    ],
  },
  "Orta Çağ|Kutsal Roma": {
    "Tüccar": [
      ["🛶", "Ren Mavnası Seferi", "Köln'den Ren boyunca mal taşı; nehir yolu kısa ve bilinen, kâr mütevazı.", "Rhine Barge Run", "Carry goods down the Rhine from Cologne: a short, known river road and a modest profit."],
      ["⚓", "Hansa Baltık Seferi", "Lübeck'ten Baltık'a ve Novgorod'a kürk, balmumu ve tuz için kogge gemisiyle açıl.", "Hanseatic Baltic Voyage", "Sail a cog from Lübeck to the Baltic and Novgorod for fur, wax and salt."],
    ],
    "Zanaatkâr": [
      ["🔩", "Nürnberg Metal İşi Denemesi", "Çivi, tel ve küçük demir mamullerden yeni bir ürün dene.", "Nuremberg Metalwork Trial", "Try a new line of nails, wire and small ironwares."],
      ["🕰️", "Büyük Kule Saati", "Şehir meydanı için mekanik bir kule saati yap; yıllar süren ince iştir, ama ün getirir.", "Great Tower Clock", "Build a mechanical clock for the town square: years of delicate work, but it brings renown."],
    ],
    "Din Adamı": [
      ["🍺", "Manastır Bira ve Şifa Bahçesi", "Manastırda bira ve şifalı ot bahçesi kur; çevre halkı gelir, bağış artar.", "Monastery Brewery and Herb Garden", "Found a brewery and herb garden at the monastery; the neighbourhood comes and alms grow."],
      ["📚", "Piskoposluk Okulu ve Kütüphanesi", "Yıllar sürecek bir katedral okulu ve kitaplık kur; soylular oğullarını sana yollar.", "Cathedral School and Library", "Found a cathedral school and library over many years; nobles send their sons to you."],
    ],
  },
  "Orta Çağ|Bizans": {
    "Tüccar": [
      ["⛵", "Ege Adaları Seferi", "Kıyı ve adalar arasında şarap, zeytinyağı ve kumaş taşı.", "Aegean Island Voyage", "Carry wine, oil and cloth among the coast and the islands."],
      ["🐪", "Doğu Yolu Kervanı", "Trabzon üzerinden Orta Asya'ya uzanan büyük ipek yolu kervanına ortak ol.", "Great Eastern Caravan", "Join a grand caravan along the Silk Road from Trebizond into Central Asia."],
    ],
    "Zanaatkâr": [
      ["🟦", "Mozaik Atölyesi Denemesi", "Küçük kiliseler ve konaklar için mozaik panolar yap.", "Mosaic Workshop Trial", "Make mosaic panels for small churches and mansions."],
      ["🧣", "Saray İpek Dokuma Fermanı", "İmparatorluk için ipek dokuma işi üstlen; ağır sipariş, yüksek ödeme.", "Imperial Silk Commission", "Take on silk weaving for the Empire: a heavy order and a high payment."],
    ],
    "Din Adamı": [
      ["🖼️", "İkona Atölyesi", "Manastırda ikona yazım atölyesi kur; hacılar satın alır.", "Icon Workshop", "Set up an icon-painting workshop at the monastery; pilgrims buy."],
      ["⛰️", "Kutsal Dağ Manastırı", "Athos Dağı'nda yeni bir manastır kur; yıllar sürer, ama adın kutsal listelere geçer.", "Monastery on the Holy Mountain", "Found a new monastery on Mount Athos: it takes years, but your name enters the sacred rolls."],
    ],
  },
  "Orta Çağ|Selçuklu": {
    "Tüccar": [
      ["🐫", "Han Hattı Kervanı", "Konya ile Sivas arasındaki hanları izleyen küçük bir kervan yürüt.", "Han Route Caravan", "Run a small caravan along the hans between Konya and Sivas."],
      ["🏜️", "Horasan İpek Yolu Seferi", "Buhara ve Semerkant'a uzanan büyük kervan: çöl, haydut, ama ipek ve baharat.", "Great Khorasan Expedition", "A great caravan to Bukhara and Samarkand: desert and bandits, but silk and spice."],
    ],
    "Zanaatkâr": [
      ["🏺", "Çini Denemesi", "Yeni bir sır ve desenle çini dene; yakın çarşıya sür.", "Tile Trial", "Try tiles with a new glaze and pattern for the nearby market."],
      ["🕌", "Kervansaray Taş İşçiliği", "Büyük bir kervansaray için taş ve çini işini üstlen.", "Caravanserai Stonework", "Take on the stone and tilework of a great caravanserai."],
    ],
    "Din Adamı": [
      ["🍲", "Zaviye ve Aşevi", "Köy yolunda bir zaviye ve aşevi aç; yolcular ve köylüler gelir.", "Lodge and Soup Kitchen", "Open a lodge and soup kitchen on the village road; travellers and villagers come."],
      ["🎓", "Medrese ve Külliye", "Yıllarca sürecek bir medrese ve külliye kur; vakıf geliri büyük, emek büyük.", "Madrasa Complex", "Found a madrasa and complex over many years; the endowment is large, so is the labour."],
    ],
  },
  "Orta Çağ|Eyyubiler": {
    "Tüccar": [
      ["🐫", "Şam–Kahire Kervanı", "Şam ile Kahire arasında kumaş, sabun ve şeker taşı.", "Damascus–Cairo Caravan", "Carry cloth, soap and sugar between Damascus and Cairo."],
      ["⛵", "Kızıldeniz ve Hint Seferi", "Aden üzerinden Hindistan'a baharat seferi; Karimi tüccarlarının yolu uzun ve kazançlıdır.", "Red Sea and India Voyage", "A spice voyage to India by way of Aden: the road of the Karimi merchants is long and rich."],
    ],
    "Zanaatkâr": [
      ["⚔️", "Şam Çeliği Denemesi", "Yeni bir dövme usulüyle kılıç ve bıçak yap; çarşıya sür.", "Damascus Steel Trial", "Forge blades by a new method and take them to market."],
      ["🏰", "Kale Cephanelik Siparişi", "Kale için büyük bir silah ve zırh siparişi üstlen.", "Citadel Armoury Commission", "Take on a great order of arms and armour for the citadel."],
    ],
    "Din Adamı": [
      ["🏥", "Şifahane ve Aşevi", "Mahallede küçük bir şifahane ve aşevi kur.", "Hospital and Soup Kitchen", "Found a small hospital and soup kitchen in the quarter."],
      ["🕋", "Kahire–Mekke Hac Kafilesi", "Kahire'den Mekke'ye büyük bir hac kafilesi düzenle; yol uzun, sorumluluk büyük.", "Cairo–Mecca Pilgrim Caravan", "Organise a great pilgrim caravan from Cairo to Mecca: a long road and a heavy duty."],
    ],
  },
  // ── Sanayi Devrimi ────────────────────────────────────────────────────────
  "Sanayi Devrimi|İngiltere": {
    "Tüccar": [
      ["🚤", "Kanal Mavnası Seferi", "Kanallar üzerinden Liverpool'a pamuk ve kömür taşı.", "Canal Barge Run", "Carry cotton and coal to Liverpool along the canals."],
      ["🚢", "Hindistan Çay ve Pamuk Seferi", "Kalküta'ya gidip çay ve pamukla dön; aylar süren deniz yolu, imparatorluk pazarı.", "India Tea and Cotton Voyage", "Sail to Calcutta and return with tea and cotton: months at sea, an empire's market."],
    ],
    "Zanaatkâr": [
      ["🧶", "Yeni Tezgâh Denemesi", "Atölyende geliştirilmiş bir dokuma tezgâhı dene.", "Improved Loom Trial", "Try an improved loom in your workshop."],
      ["🏭", "Buhar Makinesi Atölyesi", "Buharla çalışan makineler üreten bir atölye kur; sermaye ağır, çağın geleceği.", "Steam Engine Works", "Found a works that builds steam engines: heavy capital, the future of the age."],
    ],
    "Din Adamı": [
      ["📖", "Pazar Okulu", "İşçi mahallesinde pazar okulu ve yardım derneği aç.", "Sunday School", "Open a Sunday school and relief society in the workers' quarter."],
      ["🌍", "Denizaşırı Misyon", "Sömürgelerde okul ve hastaneli bir misyon kur; yıllar sürer, bağışlar büyür.", "Overseas Mission", "Found a mission with a school and hospital in the colonies: it takes years, and the donations grow."],
    ],
  },
  "Sanayi Devrimi|Fransa": {
    "Tüccar": [
      ["🚂", "Lyon İpek Vagonu", "Lyon ipeklerini demiryoluyla Paris ve limanlara taşı.", "Lyon Silk Freight", "Ship Lyon silks by rail to Paris and the ports."],
      ["🚢", "Süveyş ve Doğu Hattı", "Süveyş üzerinden Doğu limanlarına uzun bir ticaret seferi.", "Suez and Orient Line", "A long trading voyage to the Eastern ports by way of Suez."],
    ],
    "Zanaatkâr": [
      ["👗", "Paris Moda Ürünü Denemesi", "Yeni bir moda ürününü atölyede dene ve mağazalara sür.", "Paris Fashion Line Trial", "Try a new fashion line in the workshop and sell it to the shops."],
      ["🗼", "Dünya Fuarı Büyük Eseri", "Dünya fuarında gösterilecek büyük bir eser yap; ödül, ün ve sipariş getirir.", "Great Work for the World's Fair", "Make a great piece for the World's Fair; it brings prizes, renown and orders."],
    ],
    "Din Adamı": [
      ["🤲", "Mahalle Hayır Cemiyeti", "Mahallede bir hayır cemiyeti ve yardım ocağı kur.", "Parish Charity Society", "Found a charity society and relief kitchen in the parish."],
      ["⛪", "Hac Merkezi ve Hastane", "Büyük bir hac merkezi ve şifa hastanesi kur; yıllık hacılar bağış getirir.", "Pilgrimage Shrine and Hospital", "Found a great shrine and hospital; the yearly pilgrims bring donations."],
    ],
  },
  "Sanayi Devrimi|Osmanlı": {
    "Tüccar": [
      ["⛴️", "İstanbul–İzmir Kıyı Seferi", "Vapur ve kayıkla kıyı boyunca incir, üzüm ve kumaş taşı.", "Istanbul–Izmir Coastal Run", "Carry figs, raisins and cloth along the coast by steamer and boat."],
      ["🚢", "Avrupa Tütün ve Halı İhracatı", "Uzak Avrupa limanlarına tütün ve halı ihraç et; yol uzun, kâr büyük.", "Tobacco and Carpet Export", "Export tobacco and carpets to distant European ports: a long road, a large profit."],
    ],
    "Zanaatkâr": [
      ["🧢", "Fes ve Çuha Denemesi", "Yerli yünden yeni bir çuha ve fes ürünü dene.", "Fez and Broadcloth Trial", "Try a new broadcloth and fez line from local wool."],
      ["🏭", "Küçük Fabrika Kurma", "İthal makinelerle küçük bir fabrika kur; sermaye ağır, çağın işi.", "Small Factory", "Found a small factory with imported machinery: heavy capital, the work of the age."],
    ],
    "Din Adamı": [
      ["🍲", "Mahalle Zaviyesi ve Aşevi", "Mahallede bir zaviye ve aşevi aç.", "Neighbourhood Lodge and Soup Kitchen", "Open a lodge and soup kitchen in the neighbourhood."],
      ["🕋", "Büyük Hac Kafilesi ve Vakıf", "Büyük bir hac kafilesi düzenle ve kalıcı bir vakıf kur.", "Great Hajj Caravan and Endowment", "Organise a great Hajj caravan and found a lasting endowment."],
    ],
  },
  "Sanayi Devrimi|Rusya": {
    "Tüccar": [
      ["🛶", "Volga Mavnası Seferi", "Volga boyunca tahıl, balık ve kereste taşı.", "Volga Barge Run", "Carry grain, fish and timber along the Volga."],
      ["🦊", "Sibirya Kürk ve Çay Yolu", "Sibirya'nın derinine giden kürk ve çay seferi: kar, mesafe, büyük kâr.", "Siberian Fur and Tea Road", "A fur and tea expedition deep into Siberia: snow, distance and a large profit."],
    ],
    "Zanaatkâr": [
      ["☕", "Semaver Atölyesi Denemesi", "Tula usulü semaver ve bakır mutfak eşyası dene.", "Samovar Workshop Trial", "Try Tula-style samovars and copper kitchenware."],
      ["🚂", "Demiryolu Parçaları Siparişi", "Demiryolu için büyük bir parça siparişi üstlen; ağır ve uzun iş.", "Railway Components Contract", "Take on a big order of railway parts: heavy and long work."],
    ],
    "Din Adamı": [
      ["⛪", "Köy Kilisesi ve Okulu", "Köyde bir kilise ve okul kur; küçük bir cemaat kazan.", "Village Church and School", "Found a church and school in a village and win a small flock."],
      ["❄️", "Uzak Doğu Manastır Misyonu", "Sibirya ve uzak doğuya manastır ve okul kur; yıllar süren zorlu bir misyon.", "Far-Eastern Monastery Mission", "Found monasteries and schools in Siberia and the Far East: a hard mission of many years."],
    ],
  },
};
