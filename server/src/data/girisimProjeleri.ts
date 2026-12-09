/**
 * Büyük Girişim proje kataloğu (v85): çağ × ülke × meslek × (kısa | uzun).
 * Kısa (seviye 1) = yakın/küçük iş, düşük kâr; uzun (seviye 2) = uzak/büyük iş, yüksek kâr. Her ülke×meslek 4 proje: kısa A/B, uzun A/B.
 * Yalnız anlatım/adlandırma farkıdır; sayılar `GIRISIM_SEVIYELERI` ve ortak/modül/ulak sistemindedir.
 * Eşleşme yoksa `data/girisim.ts` içindeki genel (çağ/ülkesiz) türler kullanılır.
 */
import type { GirisimMeslek } from "./girisim";

/**
 * [simge, trAd, trAçıklama, enAd, enAçıklama, risk profili, tür]
 * profil: g = güvenli, d = dengeli, r = riskli; tür: t = tekrarlanabilir, k = kalıcı (bir kez başarılınca kalıcı bonus, tekrar edilmez).
 */
export type ProjeSatiri = [string, string, string, string, string, "g" | "d" | "r", "t" | "k"];
/** Sıra: [kısa A, kısa B, uzun A, uzun B]. */
export type ProjeCifti = [ProjeSatiri, ProjeSatiri, ProjeSatiri, ProjeSatiri];

export const GIRISIM_PROJELERI: Record<string, Record<GirisimMeslek, ProjeCifti>> = {
  // ── Orta Çağ · Fransa ──
  "Orta Çağ|Fransa": {
    "Tüccar": [
      ["🐫", "Champagne Panayırı Kervanı", "Troyes ve Provins panayırlarına kumaş, şarap ve deri götür; yakın yol, küçük ama güvenli kâr.", "Champagne Fair Convoy", "Haul cloth, wine and leather to the fairs of Troyes and Provins: a short road, a small but safe profit.", "g", "t"],
      ["🏪", "Panayır Tezgâhı Hakkı", "Troyes panayırında kalıcı bir tezgâh ve han hakkı kirala.", "Fair Stall Charter", "Lease a permanent stall and inn right at the Troyes fair.", "g", "k"],
      ["🚢", "Doğu Baharat Seferi", "Marsilya'dan gemiyle Levant'a geç; baharat ve ipekle dön. Yol uzun, deniz acımasız, kâr büyük.", "Levant Spice Voyage", "Sail from Marseille to the Levant and return with spice and silk. A long road, a cruel sea, a great prize.", "r", "t"],
      ["📜", "Marsilya Ticaret Beratı", "Levant ticareti için şehirden uzun pazarlıkla berat al; kalıcı ayrıcalık.", "Marseille Trade Charter", "Win a Levant trade charter from the city after long haggling: a lasting privilege.", "r", "k"],
    ],
    "Zanaatkâr": [
      ["🧵", "Flaman Usulü Kumaş Denemesi", "Atölyede Flanders tarzı boyalı yünlü dokumayı dene ve panayıra sür.", "Flemish-Style Cloth Trial", "Try Flemish-style dyed woollen cloth in your workshop and bring it to the fair.", "d", "t"],
      ["🎨", "Yeni Boya Tarifi", "Özel bir boya karışımı bul; tutarsa tarif atölyende kalır.", "New Dye Recipe", "Hunt for a special dye blend; if it works, the recipe stays in your workshop.", "d", "k"],
      ["⛪", "Katedral Vitray Siparişi", "Yıllarca sürecek büyük bir katedral için vitray ve taş işi üstlen; tamamlanırsa adın kalır, kesenin ağzı açılır.", "Cathedral Glasswork Commission", "Take on stained glass and stonework for a great cathedral that takes years; finished, it makes your name and fills your purse.", "r", "t"],
      ["🏅", "Lonca Ustalık Eseri", "Loncaya ustalık eseri sun; kabul edilirse usta unvanı ve ün kalıcı olur.", "Guild Masterpiece", "Present a masterpiece to the guild; if accepted, the master's title and fame are yours for good.", "r", "k"],
    ],
    "Din Adamı": [
      ["🕯️", "Köy Şapeli ve Sadaka Evi", "Çevre köylerde bir şapel ve sadaka evi kur; küçük bir cemaat toplan.", "Village Chapel and Almshouse", "Found a chapel and almshouse in nearby villages and gather a small flock.", "g", "t"],
      ["🔔", "Çan Kulesi ve Hayır Evi", "Köye çan kulesi ve hayır evi yaptır; cemaat sana bağlanır.", "Bell Tower and Charity House", "Build a bell tower and charity house for the village; the flock binds itself to you.", "g", "k"],
      ["🐚", "Compostela Hac Yolu", "Santiago de Compostela'ya büyük bir hac kafilesi düzenle; yol boyu konaklama ve bağış toplanır.", "Road to Compostela", "Organise a great pilgrimage to Santiago de Compostela, with lodging and alms along the way.", "r", "t"],
      ["🏰", "Manastır Kurma", "Yıllar sürecek bir manastır kur; vakıf geliri kalıcı olur.", "Founding an Abbey", "Found an abbey over many years; its endowment becomes a lasting income.", "r", "k"],
    ],
  },
  // ── Orta Çağ · Kutsal Roma ──
  "Orta Çağ|Kutsal Roma": {
    "Tüccar": [
      ["🛶", "Ren Mavnası Seferi", "Köln'den Ren boyunca mal taşı; nehir yolu kısa ve bilinen, kâr mütevazı.", "Rhine Barge Run", "Carry goods down the Rhine from Cologne: a short, known river road and a modest profit.", "g", "t"],
      ["⚖️", "Hansa Üyeliği", "Şehir hansasına kabul edil; iskele ve depo hakkın kalıcı olur.", "Hanseatic Membership", "Be admitted to the city's Hansa; your quay and warehouse rights are lasting.", "d", "k"],
      ["⚓", "Hansa Baltık Seferi", "Lübeck'ten Baltık'a ve Novgorod'a kürk, balmumu ve tuz için kogge gemisiyle açıl.", "Hanseatic Baltic Voyage", "Sail a cog from Lübeck to the Baltic and Novgorod for fur, wax and salt.", "r", "t"],
      ["🏗️", "Novgorod Ticaret Postası", "Novgorod'da kalıcı bir ticaret postası (kontor) kur.", "Novgorod Trading Post", "Found a permanent trading post (Kontor) at Novgorod.", "r", "k"],
    ],
    "Zanaatkâr": [
      ["🔩", "Nürnberg Metal İşi Denemesi", "Çivi, tel ve küçük demir mamullerden yeni bir ürün dene.", "Nuremberg Metalwork Trial", "Try a new line of nails, wire and small ironwares.", "d", "t"],
      ["🧰", "Yeni Alet Tezgâhı", "Daha hızlı çalışan bir alet tezgâhı geliştir; atölyende kalıcı iş görür.", "New Tool Bench", "Develop a faster tool bench that serves your workshop for good.", "d", "k"],
      ["🕰️", "Büyük Kule Saati", "Şehir meydanı için mekanik bir kule saati yap; yıllar süren ince iştir, ama ün getirir.", "Great Tower Clock", "Build a mechanical clock for the town square: years of delicate work, but it brings renown.", "d", "k"],
      ["🛡️", "Prens Cephanelik Siparişi", "Prensin cephaneliği için büyük zırh ve silah siparişi üstlen.", "Prince's Armoury Contract", "Take on a great order of armour and arms for the prince's armoury.", "r", "t"],
    ],
    "Din Adamı": [
      ["🍺", "Manastır Bira ve Şifa Bahçesi", "Manastırda bira ve şifalı ot bahçesi kur; çevre halkı gelir, bağış artar.", "Monastery Brewery and Herb Garden", "Found a brewery and herb garden at the monastery; the neighbourhood comes and alms grow.", "g", "t"],
      ["💧", "Şifa Hamamı ve Revir", "Manastıra şifa hamamı ve revir ekle; hastalar ve bağışlar gelir.", "Healing Bath and Infirmary", "Add a healing bath and infirmary to the monastery; the sick and the alms come.", "g", "k"],
      ["📚", "Piskoposluk Okulu ve Kütüphanesi", "Yıllar sürecek bir katedral okulu ve kitaplık kur; soylular oğullarını sana yollar.", "Cathedral School and Library", "Found a cathedral school and library over many years; nobles send their sons to you.", "d", "k"],
      ["✝️", "Roma Hac Kafilesi", "Roma'ya büyük bir hac kafilesi düzenle; yol uzun, bağışlar bol.", "Pilgrimage to Rome", "Lead a great pilgrimage to Rome: a long road and generous alms.", "r", "t"],
    ],
  },
  // ── Orta Çağ · Bizans ──
  "Orta Çağ|Bizans": {
    "Tüccar": [
      ["⛵", "Ege Adaları Seferi", "Kıyı ve adalar arasında şarap, zeytinyağı ve kumaş taşı.", "Aegean Island Voyage", "Carry wine, oil and cloth among the coast and the islands.", "g", "t"],
      ["🏝️", "Liman İskele Hakkı", "Limanda kalıcı bir iskele ve kantar hakkı kirala.", "Harbour Quay Right", "Lease a permanent quay and weighing right at the harbour.", "d", "k"],
      ["🐪", "Doğu Yolu Kervanı", "Trabzon üzerinden Orta Asya'ya uzanan büyük ipek yolu kervanına ortak ol.", "Great Eastern Caravan", "Join a grand caravan along the Silk Road from Trebizond into Central Asia.", "r", "t"],
      ["📜", "Altın Mühürlü Ticaret Fermanı", "İmparatordan altın mühürlü ticaret ayrıcalığı kopar; sarayın kapıları açılır.", "Chrysobull Trade Privilege", "Wrest a gold-sealed trade privilege from the Emperor; the palace doors open.", "r", "k"],
    ],
    "Zanaatkâr": [
      ["🟦", "Mozaik Atölyesi Denemesi", "Küçük kiliseler ve konaklar için mozaik panolar yap.", "Mosaic Workshop Trial", "Make mosaic panels for small churches and mansions.", "g", "t"],
      ["🔥", "Cam Fırını", "Küçük bir cam fırını kur; ürünlerin kalıcı bir kalem olur.", "Glass Furnace", "Build a small glass furnace; its wares become a lasting line.", "d", "k"],
      ["🧣", "Saray İpek Dokuma Fermanı", "İmparatorluk için ipek dokuma işi üstlen; ağır sipariş, yüksek ödeme.", "Imperial Silk Commission", "Take on silk weaving for the Empire: a heavy order and a high payment.", "r", "t"],
      ["🏛️", "Büyük Kilise Onarımı", "Büyük bir kilisenin onarımını üstlen; ün kalıcıdır, iş yıllarca sürer.", "Great Church Restoration", "Take on the restoration of a great church: lasting fame, years of work.", "r", "k"],
    ],
    "Din Adamı": [
      ["🖼️", "İkona Atölyesi", "Manastırda ikona yazım atölyesi kur; hacılar satın alır.", "Icon Workshop", "Set up an icon-painting workshop at the monastery; pilgrims buy.", "g", "t"],
      ["📖", "Yazı Odası", "Manastırda yazı odası (scriptorium) kur; kitap geliri ve itibar kalıcı olur.", "Scriptorium", "Found a scriptorium at the monastery; book income and prestige become lasting.", "g", "k"],
      ["⛰️", "Kutsal Dağ Manastırı", "Athos Dağı'nda yeni bir manastır kur; yıllar sürer, ama adın kutsal listelere geçer.", "Monastery on the Holy Mountain", "Found a new monastery on Mount Athos: it takes years, but your name enters the sacred rolls.", "r", "k"],
      ["🕊️", "Kutsal Emanet Yürüyüşü", "Bir emanetle şehirleri dolaşan büyük bir yürüyüş düzenle.", "Relic Procession", "Organise a great procession carrying a relic from city to city.", "r", "t"],
    ],
  },
  // ── Orta Çağ · Selçuklu ──
  "Orta Çağ|Selçuklu": {
    "Tüccar": [
      ["🐫", "Han Hattı Kervanı", "Konya ile Sivas arasındaki hanları izleyen küçük bir kervan yürüt.", "Han Route Caravan", "Run a small caravan along the hans between Konya and Sivas.", "g", "t"],
      ["🏛️", "Han Vakfı Hissesi", "Bir han vakfında kalıcı hisse al; her kervan sana pay bırakır.", "Han Endowment Share", "Take a lasting share in a han's endowment; every caravan leaves you a cut.", "g", "k"],
      ["🏜️", "Horasan İpek Yolu Seferi", "Buhara ve Semerkant'a uzanan büyük kervan: çöl, haydut, ama ipek ve baharat.", "Great Khorasan Expedition", "A great caravan to Bukhara and Samarkand: desert and bandits, but silk and spice.", "r", "t"],
      ["📯", "Sultanlık Ticaret Fermanı", "Sultandan ticaret fermanı al; yollar ve hanlar sana açılır.", "Sultan's Trade Decree", "Win a trade decree from the Sultan; roads and hans open to you.", "r", "k"],
    ],
    "Zanaatkâr": [
      ["🏺", "Çini Denemesi", "Yeni bir sır ve desenle çini dene; yakın çarşıya sür.", "Tile Trial", "Try tiles with a new glaze and pattern for the nearby market.", "d", "t"],
      ["🎨", "Yeni Sır Tarifi", "Yeni bir çini sırı bul; tarif kalıcı olarak atölyenin olur.", "New Glaze Recipe", "Find a new tile glaze; the recipe becomes your workshop's for good.", "d", "k"],
      ["🕌", "Kervansaray Taş İşçiliği", "Büyük bir kervansaray için taş ve çini işini üstlen.", "Caravanserai Stonework", "Take on the stone and tilework of a great caravanserai.", "r", "t"],
      ["🕌", "Saray Çini Atölyesi", "Saray için çini atölyesi kur; ün ve sipariş kalıcıdır.", "Court Tile Atelier", "Found a tile atelier for the court: lasting fame and orders.", "r", "k"],
    ],
    "Din Adamı": [
      ["🍲", "Zaviye ve Aşevi", "Köy yolunda bir zaviye ve aşevi aç; yolcular ve köylüler gelir.", "Lodge and Soup Kitchen", "Open a lodge and soup kitchen on the village road; travellers and villagers come.", "g", "t"],
      ["💧", "Çeşme ve Sebil Vakfı", "Yol üstüne çeşme ve sebil vakfı kur; cemaatin sana bağlanır.", "Fountain and Sabil Endowment", "Endow a fountain and water-stall on the road; the community grows attached.", "g", "k"],
      ["🎓", "Medrese ve Külliye", "Yıllarca sürecek bir medrese ve külliye kur; vakıf geliri büyük, emek büyük.", "Madrasa Complex", "Found a madrasa and complex over many years; the endowment is large, so is the labour.", "d", "k"],
      ["🐪", "Hac Yolu Kafilesi", "Büyük bir hac kafilesine önderlik et; yol uzun, bağış bol.", "Pilgrim Road Caravan", "Lead a great pilgrim caravan: a long road and generous alms.", "r", "t"],
    ],
  },
  // ── Orta Çağ · Eyyubiler ──
  "Orta Çağ|Eyyubiler": {
    "Tüccar": [
      ["🐫", "Şam–Kahire Kervanı", "Şam ile Kahire arasında kumaş, sabun ve şeker taşı.", "Damascus–Cairo Caravan", "Carry cloth, soap and sugar between Damascus and Cairo.", "g", "t"],
      ["🏪", "Kahire Çarşı Dükkânı", "Kahire çarşısında kalıcı bir dükkân hakkı al.", "Cairo Bazaar Shop", "Secure a permanent shop right in the Cairo bazaar.", "g", "k"],
      ["⛵", "Kızıldeniz ve Hint Seferi", "Aden üzerinden Hindistan'a baharat seferi; Karimi tüccarlarının yolu uzun ve kazançlıdır.", "Red Sea and India Voyage", "A spice voyage to India by way of Aden: the road of the Karimi merchants is long and rich.", "r", "t"],
      ["🏰", "Aden Ticaret Evi", "Aden'de kalıcı bir ticaret evi kur; Hint yolu sana açılır.", "Aden Trading House", "Found a permanent trading house at Aden; the Indian road opens to you.", "r", "k"],
    ],
    "Zanaatkâr": [
      ["⚔️", "Şam Çeliği Denemesi", "Yeni bir dövme usulüyle kılıç ve bıçak yap; çarşıya sür.", "Damascus Steel Trial", "Forge blades by a new method and take them to market.", "d", "t"],
      ["🔥", "Yeni Dövme Usulü", "Yeni bir dövme usulü geliştir; ocağında kalıcı fark yaratır.", "New Forging Method", "Develop a new forging method that makes a lasting difference at your forge.", "d", "k"],
      ["🏰", "Kale Cephanelik Siparişi", "Kale için büyük bir silah ve zırh siparişi üstlen.", "Citadel Armoury Commission", "Take on a great order of arms and armour for the citadel.", "r", "t"],
      ["🏭", "Şam Çelik Ocağı", "Büyük bir çelik ocağı kur; ün ve sipariş kalıcı olur.", "Damascus Steelworks", "Found a great steel forge: lasting fame and orders.", "r", "k"],
    ],
    "Din Adamı": [
      ["🏥", "Şifahane ve Aşevi", "Mahallede küçük bir şifahane ve aşevi kur.", "Hospital and Soup Kitchen", "Found a small hospital and soup kitchen in the quarter.", "g", "t"],
      ["📚", "Mahalle Kütüphanesi", "Mahalleye küçük bir kütüphane kur; öğrenciler ve bağışlar gelir.", "Quarter Library", "Found a small library in the quarter; students and alms come.", "g", "k"],
      ["🕋", "Kahire–Mekke Hac Kafilesi", "Kahire'den Mekke'ye büyük bir hac kafilesi düzenle; yol uzun, sorumluluk büyük.", "Cairo–Mecca Pilgrim Caravan", "Organise a great pilgrim caravan from Cairo to Mecca: a long road and a heavy duty.", "r", "t"],
      ["🕌", "Külliye ve Vakıf", "Yıllar sürecek bir külliye ve vakıf kur; gelirleri kalıcıdır.", "Complex and Endowment", "Found a complex and endowment over many years; its income is lasting.", "d", "k"],
    ],
  },
  // ── Sanayi Devrimi · İngiltere ──
  "Sanayi Devrimi|İngiltere": {
    "Tüccar": [
      ["🚤", "Kanal Mavnası Seferi", "Kanallar üzerinden Liverpool'a pamuk ve kömür taşı.", "Canal Barge Run", "Carry cotton and coal to Liverpool along the canals.", "g", "t"],
      ["🏷️", "Liman Depo Hakkı", "Liman kıyısında kalıcı bir depo kirala.", "Dockside Warehouse Lease", "Lease a permanent warehouse on the docks.", "g", "k"],
      ["🚢", "Hindistan Çay ve Pamuk Seferi", "Kalküta'ya gidip çay ve pamukla dön; aylar süren deniz yolu, imparatorluk pazarı.", "India Tea and Cotton Voyage", "Sail to Calcutta and return with tea and cotton: months at sea, an empire's market.", "r", "t"],
      ["📜", "Şirket Ticaret Beratı", "Büyük bir ticaret şirketinden berat al; imparatorluk limanları açılır.", "Company Charter", "Win a charter from a great trading company; the empire's ports open.", "r", "k"],
    ],
    "Zanaatkâr": [
      ["🧶", "Yeni Tezgâh Denemesi", "Atölyende geliştirilmiş bir dokuma tezgâhı dene.", "Improved Loom Trial", "Try an improved loom in your workshop.", "d", "t"],
      ["🔧", "Patentli Küçük Alet", "Küçük bir alet için patent al; atölyende kalıcı gelir olur.", "Patented Small Tool", "Patent a small tool; it becomes a lasting income for your workshop.", "d", "k"],
      ["🏭", "Buhar Makinesi Atölyesi", "Buharla çalışan makineler üreten bir atölye kur; sermaye ağır, çağın geleceği.", "Steam Engine Works", "Found a works that builds steam engines: heavy capital, the future of the age.", "r", "k"],
      ["🚂", "Lokomotif Parçası Sözleşmesi", "Lokomotif fabrikası için büyük parça sözleşmesi üstlen.", "Locomotive Parts Contract", "Take on a big parts contract for a locomotive works.", "r", "t"],
    ],
    "Din Adamı": [
      ["📖", "Pazar Okulu", "İşçi mahallesinde pazar okulu ve yardım derneği aç.", "Sunday School", "Open a Sunday school and relief society in the workers' quarter.", "g", "t"],
      ["🏫", "Mahalle Okulu Binası", "Mahalleye okul binası yaptır; cemaat ve bağış kalıcı büyür.", "Parish School Building", "Have a school built for the parish; the flock and alms grow for good.", "g", "k"],
      ["🌍", "Denizaşırı Misyon", "Sömürgelerde okul ve hastaneli bir misyon kur; yıllar sürer, bağışlar büyür.", "Overseas Mission", "Found a mission with a school and hospital in the colonies: it takes years, and the donations grow.", "d", "k"],
      ["📦", "Büyük Hayır Kampanyası", "Şehir çapında büyük bir hayır kampanyası yürüt.", "Great Charity Campaign", "Run a great charity campaign across the whole city.", "d", "t"],
    ],
  },
  // ── Sanayi Devrimi · Fransa ──
  "Sanayi Devrimi|Fransa": {
    "Tüccar": [
      ["🚂", "Lyon İpek Vagonu", "Lyon ipeklerini demiryoluyla Paris ve limanlara taşı.", "Lyon Silk Freight", "Ship Lyon silks by rail to Paris and the ports.", "g", "t"],
      ["🏬", "Paris Pasajı Dükkânı", "Paris pasajlarında kalıcı bir dükkân kirala.", "Paris Arcade Shop", "Lease a permanent shop in a Paris arcade.", "g", "k"],
      ["🚢", "Süveyş ve Doğu Hattı", "Süveyş üzerinden Doğu limanlarına uzun bir ticaret seferi.", "Suez and Orient Line", "A long trading voyage to the Eastern ports by way of Suez.", "r", "t"],
      ["🚢", "Sömürge Ticaret İmtiyazı", "Sömürge ticaretinde imtiyaz kopar; kalıcı bir hat kurulur.", "Colonial Trade Concession", "Win a concession in colonial trade; a lasting route is founded.", "r", "k"],
    ],
    "Zanaatkâr": [
      ["👗", "Paris Moda Ürünü Denemesi", "Yeni bir moda ürününü atölyede dene ve mağazalara sür.", "Paris Fashion Line Trial", "Try a new fashion line in the workshop and sell it to the shops.", "d", "t"],
      ["🧪", "Boya Patenti", "Yeni bir boya için patent al; atölyende kalıcı gelir olur.", "Dye Patent", "Patent a new dye; it becomes a lasting income for your workshop.", "d", "k"],
      ["🗼", "Dünya Fuarı Büyük Eseri", "Dünya fuarında gösterilecek büyük bir eser yap; ödül, ün ve sipariş getirir.", "Great Work for the World's Fair", "Make a great piece for the World's Fair; it brings prizes, renown and orders.", "r", "t"],
      ["🏭", "Mekanik Atölye", "Makineli bir atölye kur; üretim kalıcı olarak güçlenir.", "Mechanised Workshop", "Found a mechanised workshop; production is strengthened for good.", "r", "k"],
    ],
    "Din Adamı": [
      ["🤲", "Mahalle Hayır Cemiyeti", "Mahallede bir hayır cemiyeti ve yardım ocağı kur.", "Parish Charity Society", "Found a charity society and relief kitchen in the parish.", "g", "t"],
      ["⛪", "Mahalle Kilisesi Onarımı", "Mahalle kilisesini onar; cemaat sana bağlanır.", "Parish Church Repair", "Repair the parish church; the flock grows attached to you.", "g", "k"],
      ["⛪", "Hac Merkezi ve Hastane", "Büyük bir hac merkezi ve şifa hastanesi kur; yıllık hacılar bağış getirir.", "Pilgrimage Shrine and Hospital", "Found a great shrine and hospital; the yearly pilgrims bring donations.", "d", "k"],
      ["🚆", "Hac Treni Mevsimi", "Hacılar için özel tren seferleri düzenle; yol uzun, bağış bol.", "Pilgrim Train Season", "Run special trains for pilgrims: a long season and generous alms.", "r", "t"],
    ],
  },
  // ── Sanayi Devrimi · Osmanlı ──
  "Sanayi Devrimi|Osmanlı": {
    "Tüccar": [
      ["⛴️", "İstanbul–İzmir Kıyı Seferi", "Vapur ve kayıkla kıyı boyunca incir, üzüm ve kumaş taşı.", "Istanbul–Izmir Coastal Run", "Carry figs, raisins and cloth along the coast by steamer and boat.", "g", "t"],
      ["⚓", "Kantar ve İskele Hakkı", "Limanda kalıcı bir kantar ve iskele hakkı al.", "Weighing and Quay Right", "Secure a permanent weighing and quay right at the harbour.", "g", "k"],
      ["🚢", "Avrupa Tütün ve Halı İhracatı", "Uzak Avrupa limanlarına tütün ve halı ihraç et; yol uzun, kâr büyük.", "Tobacco and Carpet Export", "Export tobacco and carpets to distant European ports: a long road, a large profit.", "r", "t"],
      ["📜", "Ticaret Beratı", "Padişah beratıyla uzak limanlarda ticaret ayrıcalığı kazan.", "Merchant Berat", "Win a trading privilege in far ports by imperial berat.", "r", "k"],
    ],
    "Zanaatkâr": [
      ["🧢", "Fes ve Çuha Denemesi", "Yerli yünden yeni bir çuha ve fes ürünü dene.", "Fez and Broadcloth Trial", "Try a new broadcloth and fez line from local wool.", "d", "t"],
      ["🧵", "Yeni Dokuma Usulü", "Yeni bir dokuma usulü geliştir; tezgâhında kalıcı fark yaratır.", "New Weaving Method", "Develop a new weaving method that makes a lasting difference at your loom.", "d", "k"],
      ["🏭", "Küçük Fabrika Kurma", "İthal makinelerle küçük bir fabrika kur; sermaye ağır, çağın işi.", "Small Factory", "Found a small factory with imported machinery: heavy capital, the work of the age.", "r", "k"],
      ["🧢", "Ordu Kumaş Sözleşmesi", "Ordu için büyük bir kumaş ve fes sözleşmesi üstlen.", "Army Cloth Contract", "Take on a big cloth and fez contract for the army.", "r", "t"],
    ],
    "Din Adamı": [
      ["🍲", "Mahalle Zaviyesi ve Aşevi", "Mahallede bir zaviye ve aşevi aç.", "Neighbourhood Lodge and Soup Kitchen", "Open a lodge and soup kitchen in the neighbourhood.", "g", "t"],
      ["📖", "Mahalle Mektebi", "Mahalleye bir mektep aç; cemaat ve bağış kalıcı büyür.", "Neighbourhood School", "Open a school in the neighbourhood; the flock and alms grow for good.", "g", "k"],
      ["🕋", "Büyük Hac Kafilesi ve Vakıf", "Büyük bir hac kafilesi düzenle ve kalıcı bir vakıf kur.", "Great Hajj Caravan and Endowment", "Organise a great Hajj caravan and found a lasting endowment.", "r", "t"],
      ["🕌", "Külliye ve Medrese Vakfı", "Yıllar sürecek bir külliye ve medrese vakfı kur.", "Complex and Madrasa Endowment", "Found a complex and madrasa endowment over many years.", "d", "k"],
    ],
  },
  // ── Sanayi Devrimi · Rusya ──
  "Sanayi Devrimi|Rusya": {
    "Tüccar": [
      ["🛶", "Volga Mavnası Seferi", "Volga boyunca tahıl, balık ve kereste taşı.", "Volga Barge Run", "Carry grain, fish and timber along the Volga.", "g", "t"],
      ["🏪", "Panayır Tezgâhı", "Büyük panayırda kalıcı bir tezgâh hakkı kirala.", "Fair Stall", "Lease a permanent stall right at the great fair.", "g", "k"],
      ["🦊", "Sibirya Kürk ve Çay Yolu", "Sibirya'nın derinine giden kürk ve çay seferi: kar, mesafe, büyük kâr.", "Siberian Fur and Tea Road", "A fur and tea expedition deep into Siberia: snow, distance and a large profit.", "r", "t"],
      ["🛤️", "Hat Üstü Ticaret Postası", "Demiryolu hattı üzerinde kalıcı bir ticaret postası kur.", "Trading Post on the Line", "Found a permanent trading post along the railway.", "r", "k"],
    ],
    "Zanaatkâr": [
      ["☕", "Semaver Atölyesi Denemesi", "Tula usulü semaver ve bakır mutfak eşyası dene.", "Samovar Workshop Trial", "Try Tula-style samovars and copper kitchenware.", "d", "t"],
      ["🔧", "Yeni Döküm Usulü", "Yeni bir döküm usulü geliştir; ocağında kalıcı fark yaratır.", "New Casting Method", "Develop a new casting method that makes a lasting difference at your foundry.", "d", "k"],
      ["🚂", "Demiryolu Parçaları Siparişi", "Demiryolu için büyük bir parça siparişi üstlen; ağır ve uzun iş.", "Railway Components Contract", "Take on a big order of railway parts: heavy and long work.", "r", "t"],
      ["🏭", "Ural Demir Ocağı", "Büyük bir demir ocağı kur; ün ve sipariş kalıcı olur.", "Ural Ironworks", "Found a great ironworks: lasting fame and orders.", "r", "k"],
    ],
    "Din Adamı": [
      ["⛪", "Köy Kilisesi ve Okulu", "Köyde bir kilise ve okul kur; küçük bir cemaat kazan.", "Village Church and School", "Found a church and school in a village and win a small flock.", "g", "t"],
      ["🔔", "Köy Okulu ve Çan Kulesi", "Köye okul ve çan kulesi yaptır; cemaat kalıcı büyür.", "Village School and Bell Tower", "Build a school and bell tower for the village; the flock grows for good.", "g", "k"],
      ["❄️", "Uzak Doğu Manastır Misyonu", "Sibirya ve uzak doğuya manastır ve okul kur; yıllar süren zorlu bir misyon.", "Far-Eastern Monastery Mission", "Found monasteries and schools in Siberia and the Far East: a hard mission of many years.", "r", "k"],
      ["🛷", "Kutsal Yerler Hac Yürüyüşü", "Kutsal yerlere uzun bir hac yürüyüşü düzenle.", "Pilgrim Walk to the Holy Sites", "Lead a long pilgrim walk to the holy sites.", "r", "t"],
    ],
  },
};
