/**
 * Büyük Girişim proje kataloğu (v85): çağ × ülke × meslek × (kısa | uzun).
 * Kısa (seviye 1) = yakın/küçük iş, düşük kâr; uzun (seviye 2) = uzak/büyük iş, yüksek kâr. Her ülke×meslek 4 proje: kısa A/B, uzun A/B.
 * Yalnız anlatım/adlandırma farkıdır; sayılar `GIRISIM_SEVIYELERI` ve ortak/modül/ulak sistemindedir.
 * Eşleşme yoksa `data/girisim.ts` içindeki genel (çağ/ülkesiz) türler kullanılır.
 */
import type { GirisimMeslek } from "./girisim";

/**
 * [simge, trAd, trAçıklama, enAd, enAçıklama, risk profili, tür]
 * profil: g = güvenli, r = riskli (v87: her çiftte biri güvenli, biri riskli); tür: t = tekrarlanabilir, k = kalıcı (bir kez başarılınca kalıcı bonus, tekrar edilmez). v86: kalıcı (k) YALNIZ uzun projelerde anlamlıdır; kısa projelerin hepsi t'dir.
 */
export type ProjeSatiri = [string, string, string, string, string, "g" | "r", "t" | "k"];
/** Sıra: [kısa A, kısa B, uzun A, uzun B]. */
export type ProjeCifti = [ProjeSatiri, ProjeSatiri, ProjeSatiri, ProjeSatiri];

export const GIRISIM_PROJELERI: Record<string, Record<GirisimMeslek, ProjeCifti>> = {
  // ── Orta Çağ · Fransa ──
  "Orta Çağ|Fransa": {
    "Tüccar": [
      ["🐫", "Champagne Panayırı Kervanı", "Troyes ve Provins panayırlarına kumaş, şarap ve deri götür; yakın yol, küçük ama güvenli kâr.", "Champagne Fair Convoy", "Haul cloth, wine and leather to the fairs of Troyes and Provins: a short road, a small but safe profit.", "g", "t"],
      ["🏪", "Panayır Tezgâhı Hakkı", "Troyes panayırında bir sezonluk tezgâh ve han hakkı kirala; her yıl yenilenebilir. Sezon kötü geçerse kira boşa gider, iyi geçerse bol kazandırır.", "Fair Stall Charter", "Lease a stall and inn right at the Troyes fair for a season; renewable each year. A bad season wastes the rent; a good one pays handsomely.", "r", "t"],
      ["🚢", "Doğu Baharat Seferi", "Marsilya'dan gemiyle Levant'a geç; baharat ve ipekle dön. Yol uzun, deniz acımasız, kâr büyük.", "Levant Spice Voyage", "Sail from Marseille to the Levant and return with spice and silk. A long road, a cruel sea, a great prize.", "r", "t"],
      ["📜", "Marsilya Ticaret Beratı", "Levant ticareti için şehirden uzun pazarlıkla berat al; kalıcı ayrıcalık. Kimseyi şaşırtmayan, sağlam bir yatırım.", "Marseille Trade Charter", "Win a Levant trade charter from the city after long haggling: a lasting privilege. A solid investment that rarely surprises.", "g", "k"],
    ],
    "Zanaatkâr": [
      ["🧵", "Flaman Usulü Kumaş Denemesi", "Atölyede Flanders tarzı boyalı yünlü dokumayı dene ve panayıra sür.", "Flemish-Style Cloth Trial", "Try Flemish-style dyed woollen cloth in your workshop and bring it to the fair.", "g", "t"],
      ["🎨", "Yeni Boya Tarifi", "Özel bir boya karışımı dene; tutarsa panayırda iyi para eder, tutmazsa baştan denersin. Tutmazsa emek boşa gider, tutarsa kâr büyük.", "New Dye Recipe", "Try a special dye blend; if it takes it sells well at the fair, if not you start again. If it fails the labour is lost; if it takes, the profit is large.", "r", "t"],
      ["⛪", "Katedral Vitray Siparişi", "Yıllarca sürecek büyük bir katedral için vitray ve taş işi üstlen; tamamlanırsa adın kalır, kesenin ağzı açılır.", "Cathedral Glasswork Commission", "Take on stained glass and stonework for a great cathedral that takes years; finished, it makes your name and fills your purse.", "r", "t"],
      ["🏅", "Lonca Ustalık Eseri", "Loncaya ustalık eseri sun; kabul edilirse usta unvanı ve ün kalıcı olur. Usta işi güvenli bir yoldur; tutacağı neredeyse kesin.", "Guild Masterpiece", "Present a masterpiece to the guild; if accepted, the master's title and fame are yours for good. A safe, well-trodden road; it is very likely to be accepted.", "g", "k"],
    ],
    "Din Adamı": [
      ["🕯️", "Köy Şapeli ve Sadaka Evi", "Çevre köylerde bir şapel ve sadaka evi kur; küçük bir cemaat toplan.", "Village Chapel and Almshouse", "Found a chapel and almshouse in nearby villages and gather a small flock.", "g", "t"],
      ["🔔", "Çan Kulesi ve Hayır Evi", "Köye çan kulesi ve hayır evi yaptır; bağışlar ve cemaat artar. Cemaat tepki verirse bağış kurur, verirse yağar.", "Bell Tower and Charity House", "Build a bell tower and charity house for the village; alms and the flock grow. If the flock balks the alms dry up; if it answers they pour in.", "r", "t"],
      ["🐚", "Compostela Hac Yolu", "Santiago de Compostela'ya büyük bir hac kafilesi düzenle; yol boyu konaklama ve bağış toplanır.", "Road to Compostela", "Organise a great pilgrimage to Santiago de Compostela, with lodging and alms along the way.", "r", "t"],
      ["🏰", "Manastır Kurma", "Yıllar sürecek bir manastır kur; vakıf geliri kalıcı olur. Bağış düzenli akar; ağır riskler almadan ilerler.", "Founding an Abbey", "Found an abbey over many years; its endowment becomes a lasting income. Alms flow steadily; it advances without heavy risks.", "g", "k"],
    ],
  },
  // ── Orta Çağ · Kutsal Roma ──
  "Orta Çağ|Kutsal Roma": {
    "Tüccar": [
      ["🛶", "Ren Mavnası Seferi", "Köln'den Ren boyunca mal taşı; nehir yolu kısa ve bilinen, kâr mütevazı.", "Rhine Barge Run", "Carry goods down the Rhine from Cologne: a short, known river road and a modest profit.", "g", "t"],
      ["⚖️", "Hansa Üyeliği", "Şehir hansasında iskele ve depo hakkı için başvur; kabul edilince ticaret rahatlar.", "Hanseatic Membership", "Apply for quay and warehouse rights in the city's Hansa; once accepted, trade eases.", "r", "t"],
      ["⚓", "Hansa Baltık Seferi", "Lübeck'ten Baltık'a ve Novgorod'a kürk, balmumu ve tuz için kogge gemisiyle açıl.", "Hanseatic Baltic Voyage", "Sail a cog from Lübeck to the Baltic and Novgorod for fur, wax and salt.", "r", "t"],
      ["🏗️", "Novgorod Ticaret Postası", "Novgorod'da kalıcı bir ticaret postası (kontor) kur. Yatırımı yavaş ama emin geri döner.", "Novgorod Trading Post", "Found a permanent trading post (Kontor) at Novgorod. The outlay returns slowly but surely.", "g", "k"],
    ],
    "Zanaatkâr": [
      ["🔩", "Nürnberg Metal İşi Denemesi", "Çivi, tel ve küçük demir mamullerden yeni bir ürün dene.", "Nuremberg Metalwork Trial", "Try a new line of nails, wire and small ironwares.", "g", "t"],
      ["🧰", "Yeni Alet Tezgâhı", "Daha hızlı çalışan bir alet tezgâhı geliştir; atölyende iş görür. Alet tutmazsa para gider, tutarsa atölye hızlanır.", "New Tool Bench", "Develop a faster tool bench for your workshop. If the tool flops the money is gone; if it works the workshop speeds up.", "r", "t"],
      ["🕰️", "Büyük Kule Saati", "Şehir meydanı için mekanik bir kule saati yap; yıllar süren ince iştir, ama ün getirir.", "Great Tower Clock", "Build a mechanical clock for the town square: years of delicate work, but it brings renown.", "g", "k"],
      ["🛡️", "Prens Cephanelik Siparişi", "Prensin cephaneliği için büyük zırh ve silah siparişi üstlen.", "Prince's Armoury Contract", "Take on a great order of armour and arms for the prince's armoury.", "r", "t"],
    ],
    "Din Adamı": [
      ["🍺", "Manastır Bira ve Şifa Bahçesi", "Manastırda bira ve şifalı ot bahçesi kur; çevre halkı gelir, bağış artar.", "Monastery Brewery and Herb Garden", "Found a brewery and herb garden at the monastery; the neighbourhood comes and alms grow.", "g", "t"],
      ["💧", "Şifa Hamamı ve Revir", "Manastıra şifa hamamı ve revir ekle; hastalar ve bağışlar gelir. Hastalar gelmezse yatırım yük olur, gelirse kazandırır.", "Healing Bath and Infirmary", "Add a healing bath and infirmary to the monastery; the sick and the alms come. If the sick do not come the outlay is a burden; if they do it pays.", "r", "t"],
      ["📚", "Piskoposluk Okulu ve Kütüphanesi", "Yıllar sürecek bir katedral okulu ve kitaplık kur; soylular oğullarını sana yollar.", "Cathedral School and Library", "Found a cathedral school and library over many years; nobles send their sons to you.", "g", "k"],
      ["✝️", "Roma Hac Kafilesi", "Roma'ya büyük bir hac kafilesi düzenle; yol uzun, bağışlar bol.", "Pilgrimage to Rome", "Lead a great pilgrimage to Rome: a long road and generous alms.", "r", "t"],
    ],
  },
  // ── Orta Çağ · Bizans ──
  "Orta Çağ|Bizans": {
    "Tüccar": [
      ["⛵", "Ege Adaları Seferi", "Kıyı ve adalar arasında şarap, zeytinyağı ve kumaş taşı.", "Aegean Island Voyage", "Carry wine, oil and cloth among the coast and the islands.", "g", "t"],
      ["🏝️", "Liman İskele Hakkı", "Limanda bir iskele ve kantar hakkı kirala.", "Harbour Quay Right", "Lease a quay and weighing right at the harbour.", "r", "t"],
      ["🐪", "Doğu Yolu Kervanı", "Trabzon üzerinden Orta Asya'ya uzanan büyük ipek yolu kervanına ortak ol.", "Great Eastern Caravan", "Join a grand caravan along the Silk Road from Trebizond into Central Asia.", "r", "t"],
      ["📜", "Altın Mühürlü Ticaret Fermanı", "İmparatordan altın mühürlü ticaret ayrıcalığı kopar; sarayın kapıları açılır. Saray ilişkisi sağlamsa getirisi düzenlidir.", "Chrysobull Trade Privilege", "Wrest a gold-sealed trade privilege from the Emperor; the palace doors open. With a sound court tie the returns are steady.", "g", "k"],
    ],
    "Zanaatkâr": [
      ["🟦", "Mozaik Atölyesi Denemesi", "Küçük kiliseler ve konaklar için mozaik panolar yap.", "Mosaic Workshop Trial", "Make mosaic panels for small churches and mansions.", "g", "t"],
      ["🔥", "Cam Fırını", "Küçük bir cam fırını kur; ürünlerini çarşıya sür.", "Glass Furnace", "Build a small glass furnace and bring its wares to market.", "r", "t"],
      ["🧣", "Saray İpek Dokuma Fermanı", "İmparatorluk için ipek dokuma işi üstlen; ağır sipariş, yüksek ödeme.", "Imperial Silk Commission", "Take on silk weaving for the Empire: a heavy order and a high payment.", "r", "t"],
      ["🏛️", "Büyük Kilise Onarımı", "Büyük bir kilisenin onarımını üstlen; ün kalıcıdır, iş yıllarca sürer. Güvenli bir ayrıcalık; yıllar içinde sessizce getirir.", "Great Church Restoration", "Take on the restoration of a great church: lasting fame, years of work. A safe privilege that pays quietly over the years.", "g", "k"],
    ],
    "Din Adamı": [
      ["🖼️", "İkona Atölyesi", "Manastırda ikona yazım atölyesi kur; hacılar satın alır.", "Icon Workshop", "Set up an icon-painting workshop at the monastery; pilgrims buy.", "g", "t"],
      ["📖", "Yazı Odası", "Manastırda yazı odası (scriptorium) kur; kitap geliri ve itibar artar. Okuyan çıkmazsa kitap satılmaz, çıkarsa iş büyür.", "Scriptorium", "Found a scriptorium at the monastery; book income and prestige grow. If no readers appear the books go unsold; if they do the business grows.", "r", "t"],
      ["⛰️", "Kutsal Dağ Manastırı", "Athos Dağı'nda yeni bir manastır kur; yıllar sürer, ama adın kutsal listelere geçer.", "Monastery on the Holy Mountain", "Found a new monastery on Mount Athos: it takes years, but your name enters the sacred rolls.", "r", "k"],
      ["🕊️", "Kutsal Emanet Yürüyüşü", "Bir emanetle şehirleri dolaşan büyük bir yürüyüş düzenle. Yürüyüş yıllar içinde düzenli bağış bırakır.", "Relic Procession", "Organise a great procession carrying a relic from city to city. The procession leaves steady alms over the years.", "g", "t"],
    ],
  },
  // ── Orta Çağ · Selçuklu ──
  "Orta Çağ|Selçuklu": {
    "Tüccar": [
      ["🐫", "Han Hattı Kervanı", "Konya ile Sivas arasındaki hanları izleyen küçük bir kervan yürüt.", "Han Route Caravan", "Run a small caravan along the hans between Konya and Sivas.", "g", "t"],
      ["🏛️", "Han Vakfı Hissesi", "Bir han vakfından hisse al; her kervan sana pay bırakır. Kervanlar aksarsa pay küçülür, akarsa büyür.", "Han Endowment Share", "Take a share in a han's endowment; every caravan leaves you a cut. If caravans stall the share shrinks; if they flow it grows.", "r", "t"],
      ["🏜️", "Horasan İpek Yolu Seferi", "Buhara ve Semerkant'a uzanan büyük kervan: çöl, haydut, ama ipek ve baharat.", "Great Khorasan Expedition", "A great caravan to Bukhara and Samarkand: desert and bandits, but silk and spice.", "r", "t"],
      ["📯", "Sultanlık Ticaret Fermanı", "Sultandan ticaret fermanı al; yollar ve hanlar sana açılır. Fermanın getirisi düzenlidir, yol açıktır.", "Sultan's Trade Decree", "Win a trade decree from the Sultan; roads and hans open to you. The decree's returns are steady and the road is open.", "g", "k"],
    ],
    "Zanaatkâr": [
      ["🏺", "Çini Denemesi", "Yeni bir sır ve desenle çini dene; yakın çarşıya sür.", "Tile Trial", "Try tiles with a new glaze and pattern for the nearby market.", "g", "t"],
      ["🎨", "Yeni Sır Tarifi", "Yeni bir çini sırı dene; tutarsa tarif atölyende kalır. Tarif tutmazsa kayıp ağır, tutarsa kâr büyük.", "New Glaze Recipe", "Try a new tile glaze; if it works the recipe stays in your workshop. If the recipe fails the loss is heavy; if it takes the profit is large.", "r", "t"],
      ["🕌", "Kervansaray Taş İşçiliği", "Büyük bir kervansaray için taş ve çini işini üstlen.", "Caravanserai Stonework", "Take on the stone and tilework of a great caravanserai.", "r", "t"],
      ["🕌", "Saray Çini Atölyesi", "Saray için çini atölyesi kur; ün ve sipariş kalıcıdır. Düzenli sipariş akar; büyük bir risk almazsın.", "Court Tile Atelier", "Found a tile atelier for the court: lasting fame and orders. Orders flow steadily; you take no great risk.", "g", "k"],
    ],
    "Din Adamı": [
      ["🍲", "Zaviye ve Aşevi", "Köy yolunda bir zaviye ve aşevi aç; yolcular ve köylüler gelir.", "Lodge and Soup Kitchen", "Open a lodge and soup kitchen on the village road; travellers and villagers come.", "g", "t"],
      ["💧", "Çeşme ve Sebil Vakfı", "Yol üstüne çeşme ve sebil vakfı kur; cemaatin sana bağlanır. Yol üstü cemaat çıkmazsa boşa gider, çıkarsa kök salar.", "Fountain and Sabil Endowment", "Endow a fountain and water-stall on the road; the community grows attached. If no roadside flock gathers it is wasted; if it does it takes root.", "r", "t"],
      ["🎓", "Medrese ve Külliye", "Yıllarca sürecek bir medrese ve külliye kur; vakıf geliri büyük, emek büyük.", "Madrasa Complex", "Found a madrasa and complex over many years; the endowment is large, so is the labour.", "g", "k"],
      ["🐪", "Hac Yolu Kafilesi", "Büyük bir hac kafilesine önderlik et; yol uzun, bağış bol.", "Pilgrim Road Caravan", "Lead a great pilgrim caravan: a long road and generous alms.", "r", "t"],
    ],
  },
  // ── Orta Çağ · Eyyubiler ──
  "Orta Çağ|Eyyubiler": {
    "Tüccar": [
      ["🐫", "Şam–Kahire Kervanı", "Şam ile Kahire arasında kumaş, sabun ve şeker taşı.", "Damascus–Cairo Caravan", "Carry cloth, soap and sugar between Damascus and Cairo.", "g", "t"],
      ["🏪", "Kahire Çarşı Dükkânı", "Kahire çarşısında bir dükkân hakkı kirala. Çarşı kötü giderse kira yük olur, iyi giderse kazandırır.", "Cairo Bazaar Shop", "Lease a shop right in the Cairo bazaar. If the bazaar falters the rent is a burden; if it thrives it pays.", "r", "t"],
      ["⛵", "Kızıldeniz ve Hint Seferi", "Aden üzerinden Hindistan'a baharat seferi; Karimi tüccarlarının yolu uzun ve kazançlıdır.", "Red Sea and India Voyage", "A spice voyage to India by way of Aden: the road of the Karimi merchants is long and rich.", "r", "t"],
      ["🏰", "Aden Ticaret Evi", "Aden'de kalıcı bir ticaret evi kur; Hint yolu sana açılır. Ticaret evi uzun yıllar düzenli getiri sağlar.", "Aden Trading House", "Found a permanent trading house at Aden; the Indian road opens to you. The trading house pays a steady return over long years.", "g", "k"],
    ],
    "Zanaatkâr": [
      ["⚔️", "Şam Çeliği Denemesi", "Yeni bir dövme usulüyle kılıç ve bıçak yap; çarşıya sür.", "Damascus Steel Trial", "Forge blades by a new method and take them to market.", "g", "t"],
      ["🔥", "Yeni Dövme Usulü", "Yeni bir dövme usulü dene; ocağında fark yaratır. Usul tutmazsa kayıp ağır, tutarsa kâr büyük.", "New Forging Method", "Try a new forging method; it makes a difference at your forge. If the method fails the loss is heavy; if it takes the profit is large.", "r", "t"],
      ["🏰", "Kale Cephanelik Siparişi", "Kale için büyük bir silah ve zırh siparişi üstlen.", "Citadel Armoury Commission", "Take on a great order of arms and armour for the citadel.", "r", "t"],
      ["🏭", "Şam Çelik Ocağı", "Büyük bir çelik ocağı kur; ün ve sipariş kalıcı olur. Ocak yıllarca sağlam sipariş alır; riski düşüktür.", "Damascus Steelworks", "Found a great steel forge: lasting fame and orders. The forge draws solid orders for years; the risk is low.", "g", "k"],
    ],
    "Din Adamı": [
      ["🏥", "Şifahane ve Aşevi", "Mahallede küçük bir şifahane ve aşevi kur.", "Hospital and Soup Kitchen", "Found a small hospital and soup kitchen in the quarter.", "g", "t"],
      ["📚", "Mahalle Kütüphanesi", "Mahalleye küçük bir kütüphane kur; öğrenciler ve bağışlar gelir. Öğrenci gelmezse boşa gider, gelirse bağış yağar.", "Quarter Library", "Found a small library in the quarter; students and alms come. If no students come it is wasted; if they do the alms pour in.", "r", "t"],
      ["🕋", "Kahire–Mekke Hac Kafilesi", "Kahire'den Mekke'ye büyük bir hac kafilesi düzenle; yol uzun, sorumluluk büyük.", "Cairo–Mecca Pilgrim Caravan", "Organise a great pilgrim caravan from Cairo to Mecca: a long road and a heavy duty.", "r", "t"],
      ["🕌", "Külliye ve Vakıf", "Yıllar sürecek bir külliye ve vakıf kur; gelirleri kalıcıdır.", "Complex and Endowment", "Found a complex and endowment over many years; its income is lasting.", "g", "k"],
    ],
  },
  // ── Sanayi Devrimi · İngiltere ──
  "Sanayi Devrimi|İngiltere": {
    "Tüccar": [
      ["🚤", "Kanal Mavnası Seferi", "Kanallar üzerinden Liverpool'a pamuk ve kömür taşı.", "Canal Barge Run", "Carry cotton and coal to Liverpool along the canals.", "g", "t"],
      ["🏷️", "Liman Depo Hakkı", "Liman kıyısında bir depo kirala. Piyasa düşerse kira ağır basar, yükselirse kâr büyür.", "Dockside Warehouse Lease", "Lease a warehouse on the docks. If the market falls the rent weighs heavy; if it rises the profit swells.", "r", "t"],
      ["🚢", "Hindistan Çay ve Pamuk Seferi", "Kalküta'ya gidip çay ve pamukla dön; aylar süren deniz yolu, imparatorluk pazarı.", "India Tea and Cotton Voyage", "Sail to Calcutta and return with tea and cotton: months at sea, an empire's market.", "r", "t"],
      ["📜", "Şirket Ticaret Beratı", "Büyük bir ticaret şirketinden berat al; imparatorluk limanları açılır. Berat sağlam bir dayanaktır; getirisi düzenlidir.", "Company Charter", "Win a charter from a great trading company; the empire's ports open. The charter is a firm footing; returns are steady.", "g", "k"],
    ],
    "Zanaatkâr": [
      ["🧶", "Yeni Tezgâh Denemesi", "Atölyende geliştirilmiş bir dokuma tezgâhı dene.", "Improved Loom Trial", "Try an improved loom in your workshop.", "g", "t"],
      ["🔧", "Patentli Küçük Alet", "Küçük bir alet için patent dene; tutarsa atölyene gelir getirir. Patent tutmazsa harcama boşa gider, tutarsa kâr büyük.", "Patented Small Tool", "Try patenting a small tool; if it takes it earns for your workshop. If the patent fails the spending is lost; if it takes the profit is large.", "r", "t"],
      ["🏭", "Buhar Makinesi Atölyesi", "Buharla çalışan makineler üreten bir atölye kur; sermaye ağır, çağın geleceği.", "Steam Engine Works", "Found a works that builds steam engines: heavy capital, the future of the age.", "r", "k"],
      ["🚂", "Lokomotif Parçası Sözleşmesi", "Lokomotif fabrikası için büyük parça sözleşmesi üstlen. Büyük sözleşme düzenli ve emin iş verir.", "Locomotive Parts Contract", "Take on a big parts contract for a locomotive works. A big contract gives steady, dependable work.", "g", "t"],
    ],
    "Din Adamı": [
      ["📖", "Pazar Okulu", "İşçi mahallesinde pazar okulu ve yardım derneği aç.", "Sunday School", "Open a Sunday school and relief society in the workers' quarter.", "g", "t"],
      ["🏫", "Mahalle Okulu Binası", "Mahalleye okul binası yaptır; cemaat ve bağış büyür. Okul dolmazsa yük olur, dolarsa cemaat ve bağış büyür.", "Parish School Building", "Have a school built for the parish; the flock and alms grow. If the school stays empty it is a burden; if it fills the flock and alms grow.", "r", "t"],
      ["🌍", "Denizaşırı Misyon", "Sömürgelerde okul ve hastaneli bir misyon kur; yıllar sürer, bağışlar büyür.", "Overseas Mission", "Found a mission with a school and hospital in the colonies: it takes years, and the donations grow.", "r", "k"],
      ["📦", "Büyük Hayır Kampanyası", "Şehir çapında büyük bir hayır kampanyası yürüt. Kampanya şehirde sağlam bir ün bırakır; riski düşüktür.", "Great Charity Campaign", "Run a great charity campaign across the whole city. The campaign builds a firm name in the city; the risk is low.", "g", "t"],
    ],
  },
  // ── Sanayi Devrimi · Fransa ──
  "Sanayi Devrimi|Fransa": {
    "Tüccar": [
      ["🚂", "Lyon İpek Vagonu", "Lyon ipeklerini demiryoluyla Paris ve limanlara taşı.", "Lyon Silk Freight", "Ship Lyon silks by rail to Paris and the ports.", "g", "t"],
      ["🏬", "Paris Pasajı Dükkânı", "Paris pasajlarında bir dükkân kirala. Moda tutmazsa vitrin boş kalır, tutarsa kâr büyük.", "Paris Arcade Shop", "Lease a shop in a Paris arcade. If the fashion misses the shop stands empty; if it catches the profit is large.", "r", "t"],
      ["🚢", "Süveyş ve Doğu Hattı", "Süveyş üzerinden Doğu limanlarına uzun bir ticaret seferi.", "Suez and Orient Line", "A long trading voyage to the Eastern ports by way of Suez.", "r", "t"],
      ["🚢", "Sömürge Ticaret İmtiyazı", "Sömürge ticaretinde imtiyaz kopar; kalıcı bir hat kurulur. İmtiyaz kalıcıdır; getirisi düzenli akar.", "Colonial Trade Concession", "Win a concession in colonial trade; a lasting route is founded. The concession is lasting; the returns flow steadily.", "g", "k"],
    ],
    "Zanaatkâr": [
      ["👗", "Paris Moda Ürünü Denemesi", "Yeni bir moda ürününü atölyede dene ve mağazalara sür.", "Paris Fashion Line Trial", "Try a new fashion line in the workshop and sell it to the shops.", "g", "t"],
      ["🧪", "Boya Patenti", "Yeni bir boya için patent dene; tutarsa atölyene gelir getirir. Boya tutmazsa patent masrafı boşa gider, tutarsa kâr büyük.", "Dye Patent", "Try patenting a new dye; if it takes it earns for your workshop. If the dye fails the patent costs are wasted; if it takes the profit is large.", "r", "t"],
      ["🗼", "Dünya Fuarı Büyük Eseri", "Dünya fuarında gösterilecek büyük bir eser yap; ödül, ün ve sipariş getirir.", "Great Work for the World's Fair", "Make a great piece for the World's Fair; it brings prizes, renown and orders.", "r", "t"],
      ["🏭", "Mekanik Atölye", "Makineli bir atölye kur; üretim kalıcı olarak güçlenir. Makineli atölye sağlam ve düzenli iş çıkarır.", "Mechanised Workshop", "Found a mechanised workshop; production is strengthened for good. A mechanised workshop turns out steady, sound work.", "g", "k"],
    ],
    "Din Adamı": [
      ["🤲", "Mahalle Hayır Cemiyeti", "Mahallede bir hayır cemiyeti ve yardım ocağı kur.", "Parish Charity Society", "Found a charity society and relief kitchen in the parish.", "g", "t"],
      ["⛪", "Mahalle Kilisesi Onarımı", "Mahalle kilisesini onar; cemaat sana bağlanır. Cemaat gelmezse onarım yük olur, gelirse bağlılık büyür.", "Parish Church Repair", "Repair the parish church; the flock grows attached to you. If the flock stays away the repair is a burden; if it comes the devotion grows.", "r", "t"],
      ["⛪", "Hac Merkezi ve Hastane", "Büyük bir hac merkezi ve şifa hastanesi kur; yıllık hacılar bağış getirir.", "Pilgrimage Shrine and Hospital", "Found a great shrine and hospital; the yearly pilgrims bring donations.", "g", "k"],
      ["🚆", "Hac Treni Mevsimi", "Hacılar için özel tren seferleri düzenle; yol uzun, bağış bol.", "Pilgrim Train Season", "Run special trains for pilgrims: a long season and generous alms.", "r", "t"],
    ],
  },
  // ── Sanayi Devrimi · Osmanlı ──
  "Sanayi Devrimi|Osmanlı": {
    "Tüccar": [
      ["⛴️", "İstanbul–İzmir Kıyı Seferi", "Vapur ve kayıkla kıyı boyunca incir, üzüm ve kumaş taşı.", "Istanbul–Izmir Coastal Run", "Carry figs, raisins and cloth along the coast by steamer and boat.", "g", "t"],
      ["⚓", "Kantar ve İskele Hakkı", "Limanda bir kantar ve iskele hakkı al. Limanda trafik azalırsa hak boşa gider, artarsa kazandırır.", "Weighing and Quay Right", "Secure a weighing and quay right at the harbour. If harbour traffic thins the right is wasted; if it grows it pays.", "r", "t"],
      ["🚢", "Avrupa Tütün ve Halı İhracatı", "Uzak Avrupa limanlarına tütün ve halı ihraç et; yol uzun, kâr büyük.", "Tobacco and Carpet Export", "Export tobacco and carpets to distant European ports: a long road, a large profit.", "r", "t"],
      ["📜", "Ticaret Beratı", "Padişah beratıyla uzak limanlarda ticaret ayrıcalığı kazan. Berat sağlam bir koruma sağlar; getirisi düzenlidir.", "Merchant Berat", "Win a trading privilege in far ports by imperial berat. The berat is a firm shield; returns are steady.", "g", "k"],
    ],
    "Zanaatkâr": [
      ["🧢", "Fes ve Çuha Denemesi", "Yerli yünden yeni bir çuha ve fes ürünü dene.", "Fez and Broadcloth Trial", "Try a new broadcloth and fez line from local wool.", "g", "t"],
      ["🧵", "Yeni Dokuma Usulü", "Yeni bir dokuma usulü dene; tezgâhında fark yaratır. Usul tutmazsa tezgâh boş kalır, tutarsa kâr büyük.", "New Weaving Method", "Try a new weaving method; it makes a difference at your loom. If the method fails the loom sits idle; if it takes the profit is large.", "r", "t"],
      ["🏭", "Küçük Fabrika Kurma", "İthal makinelerle küçük bir fabrika kur; sermaye ağır, çağın işi.", "Small Factory", "Found a small factory with imported machinery: heavy capital, the work of the age.", "r", "k"],
      ["🧢", "Ordu Kumaş Sözleşmesi", "Ordu için büyük bir kumaş ve fes sözleşmesi üstlen. Ordu siparişi düzenli ve emin iş verir.", "Army Cloth Contract", "Take on a big cloth and fez contract for the army. An army order gives steady, dependable work.", "g", "t"],
    ],
    "Din Adamı": [
      ["🍲", "Mahalle Zaviyesi ve Aşevi", "Mahallede bir zaviye ve aşevi aç.", "Neighbourhood Lodge and Soup Kitchen", "Open a lodge and soup kitchen in the neighbourhood.", "g", "t"],
      ["📖", "Mahalle Mektebi", "Mahalleye bir mektep aç; cemaat ve bağış büyür. Mektep dolmazsa yük olur, dolarsa cemaat ve bağış büyür.", "Neighbourhood School", "Open a school in the neighbourhood; the flock and alms grow. If the school stays empty it is a burden; if it fills the flock and alms grow.", "r", "t"],
      ["🕋", "Büyük Hac Kafilesi ve Vakıf", "Büyük bir hac kafilesi düzenle ve kalıcı bir vakıf kur.", "Great Hajj Caravan and Endowment", "Organise a great Hajj caravan and found a lasting endowment.", "r", "t"],
      ["🕌", "Külliye ve Medrese Vakfı", "Yıllar sürecek bir külliye ve medrese vakfı kur.", "Complex and Madrasa Endowment", "Found a complex and madrasa endowment over many years.", "g", "k"],
    ],
  },
  // ── Sanayi Devrimi · Rusya ──
  "Sanayi Devrimi|Rusya": {
    "Tüccar": [
      ["🛶", "Volga Mavnası Seferi", "Volga boyunca tahıl, balık ve kereste taşı.", "Volga Barge Run", "Carry grain, fish and timber along the Volga.", "g", "t"],
      ["🏪", "Panayır Tezgâhı", "Büyük panayırda bir tezgâh hakkı kirala. Panayır kötü geçerse hak boşa gider, iyi geçerse bol kazandırır.", "Fair Stall", "Lease a stall right at the great fair. If the fair goes badly the right is wasted; if well it pays handsomely.", "r", "t"],
      ["🦊", "Sibirya Kürk ve Çay Yolu", "Sibirya'nın derinine giden kürk ve çay seferi: kar, mesafe, büyük kâr.", "Siberian Fur and Tea Road", "A fur and tea expedition deep into Siberia: snow, distance and a large profit.", "r", "t"],
      ["🛤️", "Hat Üstü Ticaret Postası", "Demiryolu hattı üzerinde kalıcı bir ticaret postası kur. Hat üstü postanın getirisi düzenli akar.", "Trading Post on the Line", "Found a permanent trading post along the railway. The trading post on the line pays a steady return.", "g", "k"],
    ],
    "Zanaatkâr": [
      ["☕", "Semaver Atölyesi Denemesi", "Tula usulü semaver ve bakır mutfak eşyası dene.", "Samovar Workshop Trial", "Try Tula-style samovars and copper kitchenware.", "g", "t"],
      ["🔧", "Yeni Döküm Usulü", "Yeni bir döküm usulü dene; ocağında fark yaratır. Döküm tutmazsa ocak zarar eder, tutarsa kâr büyük.", "New Casting Method", "Try a new casting method; it makes a difference at your foundry. If the casting fails the foundry loses; if it takes the profit is large.", "r", "t"],
      ["🚂", "Demiryolu Parçaları Siparişi", "Demiryolu için büyük bir parça siparişi üstlen; ağır ve uzun iş.", "Railway Components Contract", "Take on a big order of railway parts: heavy and long work.", "r", "t"],
      ["🏭", "Ural Demir Ocağı", "Büyük bir demir ocağı kur; ün ve sipariş kalıcı olur. Ocak yıllarca sağlam sipariş alır; riski düşüktür.", "Ural Ironworks", "Found a great ironworks: lasting fame and orders. The works draw solid orders for years; the risk is low.", "g", "k"],
    ],
    "Din Adamı": [
      ["⛪", "Köy Kilisesi ve Okulu", "Köyde bir kilise ve okul kur; küçük bir cemaat kazan.", "Village Church and School", "Found a church and school in a village and win a small flock.", "g", "t"],
      ["🔔", "Köy Okulu ve Çan Kulesi", "Köye okul ve çan kulesi yaptır; cemaat büyür. Okul ve kule dolmazsa boşa gider, dolarsa cemaat büyür.", "Village School and Bell Tower", "Build a school and bell tower for the village; the flock grows. If school and tower stay empty it is wasted; if they fill the flock grows.", "r", "t"],
      ["❄️", "Uzak Doğu Manastır Misyonu", "Sibirya ve uzak doğuya manastır ve okul kur; yıllar süren zorlu bir misyon.", "Far-Eastern Monastery Mission", "Found monasteries and schools in Siberia and the Far East: a hard mission of many years.", "r", "k"],
      ["🛷", "Kutsal Yerler Hac Yürüyüşü", "Kutsal yerlere uzun bir hac yürüyüşü düzenle. Yürüyüş düzenli bağış bırakır; riski düşüktür.", "Pilgrim Walk to the Holy Sites", "Lead a long pilgrim walk to the holy sites. The walk leaves steady alms; the risk is low.", "g", "t"],
    ],
  },
};
