/**
 * Sabit katalogların İngilizce görünen adları/açıklamaları.
 * Anahtar = Türkçe kaynak değerin KENDİSİ (oyun mantığı Türkçe değeri kullanmaya
 * devam eder; bu tablo yalnızca gösterim katmanında `K(dil, tr)` ile çözülür).
 * Bir anahtarın karşılığı yoksa Türkçe metin olduğu gibi gösterilir.
 *
 * Özel isimler KASITLI olarak çevrilmez: para birimleri (Livre, Mark, Kuruş...),
 * hükümdar/NPC/evcil hayvan isimleri, tarihi savaş rakip adları. Kavramlar çevrilir.
 */
export const KATALOG_EN: Record<string, string> = {
  "Rakibe İftira At": "Slander Your Rival",
  "Eparkhos": "Eparch",
  "Prévôt": "Provost",
  "Burggraf": "Burgrave",
  "Belediye Başkanı": "Mayor",
  "Préfet": "Prefect",
  "Gubernator": "Governor",
  "Muhtesip": "Muhtasib",
  "Ahi Baba": "Ahi Baba",
  "Metropolit": "Metropolitan",
  "Müftü": "Mufti",
  "Subaşı": "Subashi",
  "Albay": "Colonel",
  "Paşa": "Pasha",
  "General": "General",
  "Loncabaşı": "Guild Head",
  "Esnaf Kethüdası": "Tradesmen's Steward",
  "Ticaret Nazırı": "Minister of Trade",
  "Lonca Başkanı": "Guild Chairman",
  "Ticaret Odası Başkanı": "Chamber of Commerce President",
  "Sanayi Odası Başkanı": "Chamber of Industry President",
  // ---------------------------------------------------------------------------
  // Bölgeler (state.bolge — hem filtre anahtarı hem gösterim; burada yalnız gösterim çevrilir)
  // ---------------------------------------------------------------------------
  "Fransa": "France",
  "Kutsal Roma": "Holy Roman Empire",
  "Bizans": "Byzantium",
  "Selçuklu": "Seljuk Empire",
  "Eyyubiler": "Ayyubid Sultanate",
  "İngiltere": "England",
  "Osmanlı": "Ottoman Empire",
  "Rusya": "Russia",

  // Çağlar
  "Orta Çağ": "Middle Ages",
  "Sanayi Devrimi": "Industrial Revolution",

  // Din / kültür
  "Katolik": "Catholic",
  "Ortodoks": "Orthodox",
  "Sünni İslam": "Sunni Islam",
  "Anglikan": "Anglican",
  "Bilinmiyor": "Unknown",

  // Meslekler
  "Asker": "Soldier",
  "Tüccar": "Merchant",
  "Din Adamı": "Clergyman",

  // Olay kategorileri
  "savas": "war",
  "ticaret": "trade",
  "din": "faith",
  "siyaset": "politics",
  "saglik": "health",
  "sosyal": "social",

  // ---------------------------------------------------------------------------
  // Mesleğe yatkınlık kademesi unvanları (2026-09 sonu) — bkz. data/meslekYatkinlik.ts
  // ---------------------------------------------------------------------------
  // Orta Çağ
  "Savaş Korkusu": "Fear of Battle",
  "Acemi Çaylak": "Green Recruit",
  "Kılıca Yatkın": "Natural with a Blade",
  "Doğuştan Savaşçı": "Born Warrior",
  "Yiğit Savaşçı": "Valiant Fighter",
  "Keskin Pazarlıkçı": "Sharp Haggler",
  "Halkın Sevdiği Vaiz": "Beloved Preacher",
  "Parmakları Altın": "Golden Fingers",
  "Gözü Pek Subay": "Daring Officer",
  "Kurnaz Girişimci": "Shrewd Entrepreneur",
  "Gönülleri Fetheden": "Winner of Hearts",
  "Zanaatın Gözdesi": "Darling of the Craft",
  "Pazarlıktan Anlamaz": "Hopeless Haggler",
  "Sıradan Satıcı": "Ordinary Peddler",
  "Ticari Zekası Parlak": "Sharp Trading Mind",
  "Şeytan Tüyü": "Touch of the Devil",
  "Tam Bir Günahkâr": "Utter Sinner",
  "Arada Kalmış": "Wavering Faith",
  "İnancı Sağlam": "Steadfast Believer",
  "Seçilmiş Kişi": "The Chosen One",
  "Malzeme İsrafı": "Wastes Every Material",
  "Sıradan Çırak": "Ordinary Apprentice",
  "Eli Becerikli": "Skilled Hands",
  "Hünerli Eller (Doğuştan Mucit)": "Gifted Hands (Born Inventor)",
  // Sanayi Devrimi
  "Cepheden Kaçan": "Deserter at Heart",
  "Sıradan Er": "Ordinary Private",
  "Silaha Yatkın": "Natural with a Rifle",
  "Doğuştan Komutan": "Born Commander",
  "İşten Anlamaz": "Hopeless Businessman",
  "Vasat Esnaf": "Average Shopkeeper",
  "Keskin İş Adamı": "Sharp Businessman",
  "Doğuştan Sermayedar": "Born Tycoon",
  "İnancı Sarsılmış": "Faith Shaken",
  "Sıradan Vaiz": "Ordinary Preacher",
  "Vicdanı Güçlü": "Strong of Conscience",
  "Kutsanmış Ruh": "Blessed Soul",
  "Elinden İş Gelmez": "All Thumbs",
  "Vasat İşçi": "Average Worker",
  "Usta İşi": "Master's Touch",
  "Doğuştan Mühendis": "Born Engineer",

  // ---------------------------------------------------------------------------
  // Kişilik özellikleri (16)
  // ---------------------------------------------------------------------------
  "Sinirli": "Hot-Tempered",
  "Sakin": "Calm",
  "Kibirli": "Arrogant",
  "Alaycı": "Sardonic",
  "Umutlu": "Hopeful",
  "Umutsuz": "Despairing",
  "Depresif": "Depressive",
  "Cesur": "Brave",
  "Hüzünlü": "Melancholic",
  "Sosyal": "Sociable",
  "İçedönük": "Introverted",
  "Sivri Dilli": "Sharp-Tongued",
  "Yumuşak Başlı": "Gentle-Natured",
  "Rekabetçi": "Competitive",
  "Hırslı": "Ambitious",
  "Vicdanlı": "Conscientious",

  // Ekip üyesi kişilik etiketleri (kozmetik)
  "Sadık": "Loyal",
  "Korkak": "Cowardly",
  "Kurnaz": "Cunning",
  "Tembel": "Lazy",
  "Güvenilmez": "Untrustworthy",
  "Çalışkan": "Hardworking",

  // ---------------------------------------------------------------------------
  // Aile meslekleri (ad)
  // ---------------------------------------------------------------------------
  "Çiftçi": "Farmer",
  "Köle": "Slave",
  "Soylu": "Noble",
  "Sanatçı": "Artist",
  "Fabrika İşçisi": "Factory Worker",
  "Zanaatkâr": "Craftsman",
  "Hekim": "Physician",
  "Denizci": "Sailor",
  "Madenci": "Miner",
  "Kaçakçı": "Smuggler",
  "Tefeci": "Moneylender",
  "Kâtip": "Scribe",
  "Cellat": "Executioner",
  "Saray Hizmetkârı": "Palace Servant",
  "Sürgün": "Exile",

  // Aile açılış anlatıları ({bolge} yer tutucusu korunur)
  "Baban {bolge} limanlarından kalkan gemilerde yıllarca çalıştı, bir seferden hiç dönmedi. Sen liman meyhanelerinde büyüdün; yabancı dilleri, hileli zarları ve fırtınadan önceki sessizliği tanırsın.":
    "Your father worked for years on ships leaving the harbors of {bolge}; from one voyage he never returned. You grew up in dockside taverns; you know foreign tongues, loaded dice, and the silence before a storm.",
  "Baban {bolge} divanında kayıt tutar, insanların doğumunu ve borcunu aynı defterin sayfalarına yazardı. Okuma yazmayı ve kimin kime ne borçlu olduğunu erken öğrendin. Kalem tutan eller güçlüdür ama yumruk yediğinde kırılır.":
    "Your father kept records in the {bolge} chancery, writing people's births and their debts on the pages of the same ledger. You learned to read and write early, and who owed what to whom. Hands that hold a pen are powerful, but they break when they take a punch.",

  // fabrika_iscisi kalıcı durumu
  "Tozlu Ciğerler": "Dusty Lungs",
  "Karantina": "Quarantine",
  "Tedbirli çalışma": "Careful operation",
  "Korku": "Fear",

  // ---------------------------------------------------------------------------
  // Rütbe unvanları (5 kademe × meslek × çağ + İslam varyantı)
  // ---------------------------------------------------------------------------
  // Asker — Orta Çağ
  "Er": "Private",
  "Onbaşı": "Corporal",
  "Silahşor": "Man-at-Arms",
  "Kumandan": "Commander",
  "Serdar": "Warlord",
  // Asker — Sanayi Devrimi
  "Çavuş": "Sergeant",
  "Yüzbaşı": "Captain",
  "Binbaşı": "Major",
  "Piyade Er": "Foot Soldier",
  "Silahtar": "Squire",
  "Sancak Şövalyesi": "Banneret",
  "Mareşal": "Marshal",
  "Sancak Beyi": "Banner Lord",
  "Ordu Komutanı": "Army Commander",
  "Stratiotes": "Stratiotes",
  "Dekarkhos": "Dekarchos",
  "Kentarkhos": "Kentarchos",
  "Taksiarkhos": "Taxiarchos",
  "Strategos": "Strategos",
  "Gulam": "Ghulam",
  "Sipahi": "Sipahi",
  "Alemdar": "Standard-Bearer",
  "Sipehsalar": "Commander-in-Chief",
  "Nefer": "Private",
  "Miralay": "Colonel",
  "Ryadovoy": "Ryadovoy",
  "Yefreytor": "Yefreytor",
  "Feldfebel": "Feldwebel",
  "Kapitan": "Kapitan",
  "Polkovnik": "Polkovnik",
  // Tüccar — Orta Çağ
  "Çırak Tüccar": "Apprentice Trader",
  "Seyyar Satıcı": "Peddler",
  "Pazarcı": "Market Trader",
  "Lonca Ustası": "Guild Master",
  "Lonca Reisi": "Guild President",
  // Tüccar — Sanayi Devrimi
  "Kâtip Çırak": "Clerk's Apprentice",
  "Tezgâhtar": "Shop Clerk",
  "Şirket Ortağı": "Company Partner",
  "Fabrika Patronu": "Factory Owner",
  "Sanayi Baronu": "Industrial Baron",
  // Din Adamı — Orta Çağ (Hristiyan)
  "Acemi Rahip": "Novice Priest",
  "Rahip": "Priest",
  "Vaiz": "Preacher",
  "Başrahip": "Abbot",
  "Piskopos": "Bishop",
  // Din Adamı — Sanayi Devrimi (Hristiyan)
  "Papaz Yardımcısı": "Curate",
  "Papaz": "Pastor",
  "Başpapaz": "Head Pastor",
  // Din Adamı — Sünni İslam
  "Medrese Talebesi": "Madrasa Student",
  "Müezzin": "Muezzin",
  "İmam": "Imam",
  "Baş İmam": "Chief Imam",

  // Kariyer sayfası — yönetimle bağlar unvanları (§35)
  "Hükümdar": "Ruler",
  "Vali": "Governor",
  "Bölge Beyi": "Regional Lord",
  "Ordu Kumandanı": "Army Commander",
  "Karargâh Komutanı": "Garrison Commander",
  "Kadı": "Qadi",
  "Başpiskopos": "Archbishop",
  "Patron": "Boss",
  "Usta": "Master",
  "şehri yöneten kişi": "the person who rules the city",
  "patronun": "your patron",

  // Şehir yönetimi unvanları (post-max-rank)
  "Bölge Komutanı": "Regional Commander",
  "Ordu Generali": "Army General",
  "Savaş Konseyi Üyesi": "War Council Member",
  "Krallığın Kalkanı": "Shield of the Realm",
  "Ticaret Baronu": "Trade Baron",
  "Şehrin Hazine Nazırı": "City Treasury Minister",
  "Ticaret İmparatoru": "Merchant Emperor",
  "Piskopos Vekili": "Bishop's Deputy",
  "Baş Piskopos": "Archbishop",
  "Kutsal Meclis Üyesi": "Holy Council Member",
  "Ruhani Önder": "Spiritual Leader",

  // ---------------------------------------------------------------------------
  // Yerleşimler
  // ---------------------------------------------------------------------------
  "Kasaba": "Town",

  // ---------------------------------------------------------------------------
  // Konutlar (Faz 9, 2026-09 sonu: 6 kademeden 5'e indirildi, isimler yenilendi)
  // ---------------------------------------------------------------------------
  "Nemli Baraka": "Damp Shack",
  "Mütevazı Yuva": "Modest Home",
  "Sıcak Ocak": "Warm Hearth",
  "Sağlam Konut": "Sturdy House",
  "Görkemli Konak": "Grand Manor",
  "Rüzgârın duvarlardan geçtiği, sürekli nemli ve soğuk bir barınak; burada yaşamak bedenini ağır şekilde yıpratır, moralini ve az da olsa adını düşürür. Sadece geçici bir dip.":
    "A shelter so drafty the wind cuts straight through the walls, damp and cold all year round; living here wears your body down heavily and dents your spirits, and your name a little too. Only a temporary low point.",
  "Sıradan ama gerçek bir yuva; kendi dört duvarının verdiği küçük bir huzur var. Artık ev seni yıpratmıyor.":
    "Plain but a real home; there is a small peace in having your own four walls. The house no longer wears you down.",
  "Küçük ama sımsıcak, içi sevgiyle döşenmiş bir ev; gösterişten çok huzur ve neşe sunuyor, komşuların arasında da adından iyi söz ettiriyor.":
    "Small but warm, a home furnished with love; it offers peace and joy more than show, and still gets your name spoken well of among the neighbors.",
  "Kalın duvarları, iyi havalandırması ve temiz suyuyla bedenini gerçekten koruyan, sağlam ve konforlu bir ev.":
    "A sturdy, comfortable house whose thick walls, good ventilation and clean water genuinely protect your body.",
  "Bölgenin konuştuğu, gerçekten görkemli bir çatı; hem bedenin hem ruhun bu konforda rahat eder, adın da kapılarından çok öteye taşınır.":
    "A truly magnificent roof that the whole region talks about; both body and soul rest easy in this comfort, and your name travels far beyond its gates.",

  // ---------------------------------------------------------------------------
  // Yaşam tarzları (Faz 9, 2026-09 sonu: 6 kademeden 5'e indirildi, isimler yenilendi)
  // ---------------------------------------------------------------------------
  "Bayat Artık": "Stale Scraps",
  "Sade Sofra": "Plain Table",
  "Keyifli Sofra": "Cozy Table",
  "Dengeli Sofra": "Balanced Table",
  "Şölen Sofrası": "Feast Table",
  "Küflenmeye yüz tutmuş artıklar ve bayat kırıntılar; karnını doyurur ama bedenini ağır şekilde yıpratır, moralini ve az da olsa adını düşürür. Sadece çaresizlikten seçilecek bir dip.":
    "Half-moldy leftovers and stale crumbs; it fills your stomach but wears your body down heavily and dents your spirits, and your name a little too. A low point chosen only out of desperation.",
  "Dengeli bir sofra; ne artısı ne eksisi var. Artık yemek seni yıpratmıyor.":
    "A balanced table; neither plus nor minus. Food no longer wears you down.",
  "Şatafatsız ama lezzetli, canını sıcacık hissettiren bir sofra; sağlıktan çok keyif ve moral için yenir.":
    "An unpretentious but tasty table that leaves you feeling warm inside; you eat it for joy and spirits more than for health.",
  "Taze ve besleyici, bedenini gerçekten güçlendiren dengeli bir beslenme düzeni.":
    "A fresh, nourishing, well-balanced diet that genuinely strengthens your body.",
  "Her akşam sanki bir şölenmiş gibi yersin; gerçekten pahalı ama bu sofradan kalkanlar hem doyar hem de senden söz eder.":
    "Every evening you eat as if at a feast; truly expensive, but those who rise from this table both leave full and talk about you.",

  // ---------------------------------------------------------------------------
  // Mağaza eşyaları
  // ---------------------------------------------------------------------------
  "Kaliteli Erzak Sepeti": "Fine Provisions Basket",
  "Şifalı Otlar Demeti": "Bundle of Healing Herbs",
  "Eczaneden Hazır İlaç": "Ready-Made Apothecary Medicine",
  "Şifalı Merhem": "Healing Salve",
  "Kuvvet Şurubu": "Strength Tonic",
  "Nadide Baharat Çeşnisi": "Rare Spice Blend",
  "İpek Halı": "Silk Carpet",
  "Nadide Tablo": "Rare Painting",
  "Değerli Mücevher": "Precious Jewel",
  "Antika Eser": "Antique Artifact",
  "Taze ekmek, peynir ve kurutulmuş et; günlerce dayanan doyurucu bir sepet.":
    "Fresh bread, cheese and dried meat; a filling basket that keeps for days.",
  "Yöre kadınlarının topladığı, ateş düşürüp yara iyileştirdiği bilinen otlar.":
    "Herbs gathered by the local women, known to bring down fever and heal wounds.",
  "Yeni açılan eczanenin raflarında satılan, şişe etiketli hazır bir ilaç.":
    "A ready-made, bottle-labeled medicine sold on the shelves of the newly opened apothecary.",
  "Cerrah çırağının hazırladığı, yara ve ağrılara iyi geldiği söylenen koyu bir merhem; sargısı biraz da ferahlık verir.":
    "A dark salve prepared by the surgeon's apprentice, said to be good for wounds and aches; its dressing also brings a little relief.",
  "Gazetelere reklamı çıkan, 'bütün dertlere derman' diye satılan tatlı bir tonik.":
    "A sweet tonic advertised in the papers and sold as 'a cure for every ailment'.",
  "Uzak diyarlardan gelen, en sade yemeği bile bir ziyafete çeviren baharat karışımı.":
    "A spice blend from distant lands that turns even the plainest meal into a feast.",
  "Uzak bir kervanla gelen, karmaşık desenli, elde dokunmuş bir ipek halı.":
    "A hand-woven silk carpet with an intricate pattern, brought by a distant caravan.",
  "Şehrin konuştuğu bir ressamın elinden çıkma, salonun baş köşesine asılacak bir tablo.":
    "A painting from the hand of an artist the whole city talks about, fit for the place of honor in your hall.",
  "Kuyumcunun vitrininde göz kamaştıran, taşıyanın servetini haykıran bir mücevher.":
    "A jewel that dazzles in the goldsmith's window and shouts the wearer's wealth.",
  "Geçmiş bir çağdan kalma, hikâyesi kadar değerli de olan nadir bir eser.":
    "A rare artifact from a past age, as valuable as its story.",
  "Işıklı El Yazması": "Illuminated Manuscript",
  "Altın Zeminli İkon": "Gold-Ground Icon",
  "Vitray Pencere Paneli": "Stained-Glass Panel",
  "Oyma Fildişi Diptik": "Carved Ivory Diptych",
  "Gotik Taş Heykel": "Gothic Stone Statue",
  "Altın İşlemeli Duvar Tapiseri": "Gold-Threaded Wall Tapestry",
  "Yağlıboya Manzara Tablosu": "Oil Landscape Painting",
  "Mermer Büst": "Marble Bust",
  "Nakışlı Porselen Takım": "Painted Porcelain Set",
  "Gümüş Şamdan Takımı": "Silver Candelabra Set",
  "Ünlü Ressama Yaptırılmış Portre": "Portrait by a Famed Painter",
  // Teçhizat etki etiketleri
  "Askerî gücü artırır": "Boosts military strength",
  "Savaşta can kaybını azaltır": "Reduces your own wounds in battle",
  "Ölü ve yaralıyı azaltır": "Reduces dead and wounded",
  "Düşman tahminini netleştirir": "Sharpens enemy estimates",
  "Kârı artırır": "Raises profit",
  "Satış değerini yükseltir": "Raises sale value",
  "İş giderlerini düşürür": "Lowers business costs",
  "Yıllık şöhret kazandırır": "Earns renown every year",
  "Her yıl sağlığı korur": "Protects health every year",
  "Her yıl huzur verir": "Brings calm every year",
  "Yaşam giderini azaltır": "Lowers living costs",
  // Teçhizat (mağaza)
  "Usta İşi Kılıç": "Master-Forged Sword",
  "Demirci ustasının günlerce dövdüğü, dengesi kusursuz bir kılıç; elinde ordunun gücü büyür.": "A sword the smith hammered for days, perfectly balanced; the army's strength grows in your hand.",
  "Halkalı Zırh Gömleği": "Mail Hauberk",
  "Yüzlerce çelik halkadan örülü, darbeyi dağıtan ağır bir gömlek; savaşta yarayı hafifletir.": "A heavy shirt woven of hundreds of steel rings that spreads the blow; it eases wounds in battle.",
  "Takviyeli Kalkan ve Miğfer": "Reinforced Shield and Helm",
  "Demir kenarlı kalkan ve kalın miğfer; askerlerin ölme ve yaralanma ihtimalini azaltır.": "An iron-rimmed shield and a thick helm; fewer of your soldiers die or fall wounded.",
  "Keşif Haritası ve Pusula": "Scout's Map and Compass",
  "Arazi ve yolların işlendiği ince bir harita; düşman gücü hakkındaki tahminlerin netleşir.": "A fine map of terrain and roads; your estimates of enemy strength grow sharper.",
  "Çelik Namlulu Tüfek": "Steel-Barrel Rifle",
  "Yivli namlusuyla uzaktan isabet eden modern bir tüfek; ordunun ateş gücü artar.": "A modern rifle that hits from afar with its rifled barrel; the army's firepower grows.",
  "Çelik Göğüslük": "Steel Cuirass",
  "Şarapnel ve kurşunu yavaşlatan ince bir çelik göğüslük; savaşta yarayı hafifletir.": "A thin steel cuirass that slows shrapnel and bullets; it eases wounds in battle.",
  "Takviyeli Kask ve Siperlik": "Reinforced Helmet and Visor",
  "Çelik kask ve siperlik; askerlerin ölme ve yaralanma ihtimalini azaltır.": "A steel helmet and visor; fewer of your soldiers die or fall wounded.",
  "Dürbün ve Saha Haritası": "Field Glass and Field Map",
  "Uzağı yakın eden bir dürbün ve ayrıntılı saha haritası; düşman gücü tahminin netleşir.": "A glass that brings distance close and a detailed field map; your estimates of enemy strength grow sharper.",
  "Mühürlü Ticaret Fermanı": "Sealed Trade Charter",
  "Şehir kapılarını ve pazar yerlerini sana açan mühürlü bir ferman; kârın artar.": "A sealed charter that opens city gates and marketplaces to you; your profit grows.",
  "Ayar Terazisi ve Tartı Takımı": "Calibrated Scales and Weights",
  "Güvenilir tartıyla satılan mal, kolay alıcı bulur ve daha iyi fiyat getirir.": "Goods sold on honest scales find buyers easily and fetch a better price.",
  "Güvenli Kervan Sandıkları": "Secure Caravan Chests",
  "Yolda mal kaybını ve bozulmayı azaltan sağlam sandıklar; alış ve ikmal giderlerin düşer.": "Sturdy chests that cut loss and spoilage on the road; your purchasing and supply costs fall.",
  "Tüccar Loncası Mührü": "Merchant Guild Seal",
  "Loncanın saygın üyesi olduğunu gösteren mühür; adın yıllar içinde yayılır.": "The seal of a respected guild member; your name spreads with the years.",
  "Çift Girişli Defter Takımı": "Double-Entry Ledger Set",
  "Kârı ve zararı net gösteren modern defter; ticaretin daha kârlı yürür.": "A modern ledger that shows profit and loss plainly; your trade runs more profitably.",
  "Kalite Damgası ve Marka Mührü": "Quality Stamp and Brand Seal",
  "Mallarına güven veren bir marka damgası; müşteri daha iyi fiyat öder.": "A brand stamp that gives your goods credibility; customers pay a better price.",
  "Yük Sigortası ve Demiryolu Sözleşmesi": "Cargo Insurance and Rail Contract",
  "Yük hasarını ve nakliyeyi ucuzlatan sözleşme; alış ve ikmal giderlerin düşer.": "A contract that makes cargo losses and freight cheaper; your purchasing and supply costs fall.",
  "Ticaret Odası Madalyası": "Chamber of Commerce Medal",
  "Ticaret odasının verdiği saygın bir madalya; adın yıllar içinde yayılır.": "A respected medal from the chamber of commerce; your name spreads with the years.",
  "Usta Takımı": "Master's Toolset",
  "Yılların ustalığıyla seçilmiş keskin takımlar; işlerin daha çok kâr bırakır.": "Sharp tools chosen with years of mastery; your work leaves more profit.",
  "Lonca Kalite Damgası": "Guild Quality Mark",
  "Ürünlerine vurulan lonca damgası; müşteri daha iyi fiyat öder.": "A guild mark stamped on your wares; customers pay a better price.",
  "Kuru Hammadde Ambarı": "Dry Raw-Material Store",
  "Hammaddeyi bozulmadan saklayan kuru bir ambar; hammadde giderlerin düşer.": "A dry store that keeps raw material from spoiling; your material costs fall.",
  "Usta Belgesi ve Önlüğü": "Master's Certificate and Apron",
  "Ustalık belgesi ve işlemeli önlük; adın yıllar içinde yayılır.": "A master's certificate and embroidered apron; your name spreads with the years.",
  "Hassas Tezgâh Takımı": "Precision Bench Set",
  "Dişli ve mengeneleriyle ince iş çıkaran tezgâh takımı; işlerin daha çok kâr bırakır.": "A bench set of gears and vises for fine work; your work leaves more profit.",
  "Ölçü ve Kalıp Takımı": "Gauge and Mold Set",
  "Her parçayı aynı ölçüde çıkaran kalıplar; müşteri daha iyi fiyat öder.": "Molds that turn out every part to the same size; customers pay a better price.",
  "Toptan Hammadde Sözleşmesi": "Wholesale Material Contract",
  "Hammaddeyi toptan ve ucuz getiren sözleşme; hammadde giderlerin düşer.": "A contract that brings raw material in bulk and cheap; your material costs fall.",
  "Sanayi Fuarı Madalyası": "Industrial Fair Medal",
  "Fuarda alınan bir madalya; adın yıllar içinde yayılır.": "A medal won at the fair; your name spreads with the years.",
  "Gümüş Kaplı Bağış Kutusu": "Silver-Plated Alms Box",
  "Cemaatin gönlünü açan görkemli bir kutu; bağışlar artar.": "A fine box that opens the congregation's heart; donations grow.",
  "İşlemeli Ayin Kitabı": "Embroidered Service Book",
  "Güzel ciltli ayin kitabı; öğretin daha çok etkiler, cemaat daha cömert olur.": "A beautifully bound service book; your teaching moves more hearts and the congregation gives more.",
  "Mum ve Buhur Deposu": "Candle and Incense Store",
  "Toptan alınmış mum ve buhurun saklandığı depo; ibadethane giderlerin düşer.": "A store of wax and incense bought in bulk; your upkeep costs fall.",
  "Kutsal Emanet Kutusu": "Reliquary Casket",
  "Saygı gören bir emanet; adın yıllar içinde yayılır.": "A revered relic; your name spreads with the years.",
  "Misyon Bağış Defteri": "Mission Donation Ledger",
  "Cemaatin katkısını düzenli toplayan bir defter; bağışlar artar.": "A ledger that gathers the congregation's gifts steadily; donations grow.",
  "Orgcu ve Koro Takımı": "Organ and Choir Set",
  "Ayinleri görkemli kılan org ve koro; öğretin daha çok etkiler, cemaat daha cömert olur.": "An organ and choir that make services grand; your teaching moves more hearts and the congregation gives more.",
  "Gaz Lambaları ve Isıtma": "Gas Lamps and Heating",
  "Aydınlatma ve ısıtmayı ucuzlatan yeni bir düzen; ibadethane giderlerin düşer.": "A new setup that makes lighting and heating cheaper; your upkeep costs fall.",
  "Çan ve Vaaz Kürsüsü": "Bell and Pulpit",
  "Mahallenin her yerinden duyulan bir çan ve görkemli kürsü; adın yıllar içinde yayılır.": "A bell heard across the district and a grand pulpit; your name spreads with the years.",
  "Yün Pelerin": "Wool Cloak",
  "Soğuğa ve yağmura karşı sımsıcak, kalın bir pelerin; her yıl sağlığın biraz daha iyi korunur.": "A thick cloak against cold and rain; your health is better preserved each year.",
  "Okuma Gözlüğü": "Reading Spectacles",
  "Akşamları okumanın tadını çıkarmanı sağlayan cam gözlük; her yıl biraz daha huzurlusun.": "Glass spectacles that let you enjoy evening reading; you are a little more content each year.",
  "Mühür Yüzüğü": "Signet Ring",
  "Parmağındaki işlemeli mühür; adın yıllar içinde yayılır.": "An engraved seal on your finger; your name spreads with the years.",
  "Pazarlık Çantası": "Bargaining Satchel",
  "Pazarda hesabını yaptıran, bütçeni toplayan bir çanta; yaşam giderlerin biraz azalır.": "A satchel that keeps your marketplace sums straight; your living costs fall a little.",
  "Seyyah Matarası": "Traveler's Flask",
  "Yolda ve evde iş gören dayanıklı bir matara; yaşam giderlerin azalır.": "A sturdy flask useful on the road and at home; your living costs fall.",
  "Kristal Avize": "Crystal Chandelier",
  "Süslü Eyer ve Koşum Takımı": "Ornate Saddle and Harness",
  "Soylu Binek Atı": "Noble Riding Horse",
  "Zırhlı Savaş Atı": "Armored Warhorse",
  "Hafif Fayton": "Light Phaeton",
  "Landau Arabası": "Landau Carriage",
  "Küçük Buharlı Yat": "Small Steam Yacht",
  "Keşişlerin yıllarca altın yaldızla süslediği, sayfa kenarları minyatürlü bir kitap.":
    "A book the monks spent years adorning with gold leaf, its margins filled with miniatures.",
  "Kutsal bir sima, altın zemin üzerine ince fırça darbeleriyle işlenmiş; kiliselerin kıskandığı bir parça.":
    "A holy face rendered in fine brushstrokes on a gold ground; a piece even churches envy.",
  "Renkli camın kurşunla birleştiği, güneşe tutulunca odayı boyayan bir panel.":
    "A panel of colored glass joined with lead that paints the room when held to the sun.",
  "Katlanır iki kanatlı, ince kabartmalı fildişi levha; seyyahlar bile yolculukta yanında taşırdı.":
    "A folding two-leaf ivory plaque with delicate relief; even travelers carried one on the road.",
  "Katedral atölyesinde yontulmuş, yüzündeki ifadeyle ziyaretçiyi susturan bir heykel.":
    "A statue carved in a cathedral workshop whose expression silences every visitor.",
  "Bir av sahnesini anlatan, altın ve gümüş iplikle dokunmuş dev bir duvar halısı.":
    "A huge wall hanging woven with gold and silver thread, telling a hunting scene.",
  "Sergilerde adı geçen bir ressamın, ışığı yakalamasıyla övülen yağlıboya manzarası.":
    "An oil landscape by a painter spoken of at the exhibitions, praised for how it catches the light.",
  "Atölyede, ölçüleri titizlikle alınarak yontulmuş, salonun köşesine yakışan bir büst.":
    "A bust carved in the studio with painstaking measurements, perfect for a corner of the salon.",
  "Elle boyanmış, ince cidarlı porselen çay takımı; misafirler dokunmaya bile çekinir.":
    "A hand-painted, thin-walled porcelain tea set; guests hesitate even to touch it.",
  "Atölyesinin imzasını taşıyan, kabartmalı ağır gümüş bir şamdan takımı.":
    "A heavy embossed silver candelabra set bearing the workshop's mark.",
  "Şehrin en çok konuşulan ressamına poz verdiğin, altın çerçeveli boy portren.":
    "A full-length portrait in a gilded frame, painted by the most talked-about artist in town.",
  "Yüzlerce kristal damlasıyla ışığı dağıtan, salonu saraya çeviren bir avize.":
    "A chandelier of hundreds of crystal drops that scatters the light and turns your salon into a palace.",
  "Gümüş tokalı, işlemeli deri bir eyer takımı; ata binmeyenler bile bakar.":
    "An embroidered leather saddle set with silver buckles; even non-riders stare.",
  "Yürüyüşü kusursuz, soylu bir soydan gelen, caddede başları çeviren bir at.":
    "A horse of noble blood with a flawless gait that turns heads on the street.",
  "Göğsü zırhla örtülü, turnuvalarda ve törenlerde şövalyeleri taşıyan görkemli bir at.":
    "A magnificent horse with an armored chest, carrying knights at tournaments and ceremonies.",
  "Yaylı, açık bir fayton; pazar gezintilerinin en gözde aracı.":
    "A sprung, open phaeton; the favorite vehicle for Sunday outings.",
  "Ters çevrilebilir tavanlı, iki atlı, saten döşemeli şık bir araba.":
    "An elegant two-horse carriage with a folding top and satin upholstery.",
  "Bacası ince ince tüten, nehir ve körfez gezileri için yaptırılmış parlak bir yat.":
    "A gleaming yacht with a slim, smoking funnel, built for river and bay cruises.",

  // ---------------------------------------------------------------------------
  // Sosyalleşme mekânları
  // ---------------------------------------------------------------------------
  "Meyhane": "Tavern",
  "Pub": "Pub",
  "Hamam": "Bathhouse",
  "Kahvehane": "Coffeehouse",
  "Kervansaray": "Caravanserai",
  "Ordugâh Çadırı": "Camp Tent",
  "Cemaat Sofrası": "Congregation Table",
  "Lonca Meclisi": "Guild Assembly",
  "Pazar Meydanı": "Market Square",
  "Soylu Salonu": "Noble Salon",
  "Şarabın, dedikodunun ve kavganın bir arada aktığı, kapısından her tabakadan insanın girip çıktığı gürültülü mekân.":
    "A loud place where wine, gossip and brawls flow together, its door used by people of every station.",
  "Ocak başında bira, dart ve işçi sınıfının en taze dedikodularıyla dolu, mahallenin kalbi sayılan İngiliz meyhanesi.":
    "An English public house counted as the heart of the neighborhood: ale by the hearth, darts, and the working class's freshest gossip.",
  "Buharın içinde kimsenin rütbesinin görünmediği; iş bağlantılarının, evlilik konuşmalarının ve şehir dedikodusunun asıl mekânı.":
    "In the steam no one's rank shows; the true venue for business connections, marriage talks and city gossip.",
  "Nargilenin dumanı, tavla taşlarının sesi ve bir meddahın hikâyesi eşliğinde saatlerce oturulan mahalle kahvehanesi.":
    "A neighborhood coffeehouse where you sit for hours amid pipe smoke, the clatter of backgammon pieces and a storyteller's tale.",
  "Uzak diyarlardan gelen tüccarların, hikâyelerin ve garip eşyaların bir gecelik konakladığı taş avlu.":
    "A stone courtyard where merchants, stories and strange goods from distant lands lodge for a night.",
  "Nöbet aralarında askerlerin ateş başında toplanıp kadeh tokuşturduğu, hikâye ve meydan okumanın eksik olmadığı çadır.":
    "A tent where, between watches, soldiers gather by the fire and clink cups, never short of stories and challenges.",
  "Ayin sonrası din adamlarının bir araya gelip cemaat işlerini, dedikoduyu ve derin sırları paylaştığı sade sofra.":
    "A plain table where, after the service, clergymen gather to share congregation business, gossip and deep secrets.",
  "Esnafın fiyat, rekabet ve dedikodu konuştuğu; bazen sert pazarlıkların masaya yumruk indirdiği toplantı salonu.":
    "A meeting hall where tradesmen discuss prices, rivalry and gossip; sometimes hard bargaining brings a fist down on the table.",
  "Şehrin nabzının attığı, herkesin birbirini tanıdığı ya da tanıyormuş gibi davrandığı açık meydan.":
    "An open square where the city's pulse beats and everyone knows one another, or pretends to.",
  "Kristal kadehlerin tokuşturulduğu, entrikanın kadife eldiven altında döndüğü davetli gecesi.":
    "An invitation-only evening where crystal glasses clink and intrigue turns beneath a velvet glove.",

  // ---------------------------------------------------------------------------
  // Karanlık işler
  // ---------------------------------------------------------------------------
  "Rakibini Korkut": "Intimidate Your Rival",
  "Zevkine Adam Döv": "Beat Someone for Sport",
  "Rakibini Dövdür": "Have Your Rival Beaten",
  "Birini Soy": "Rob Someone",
  "Rakibin İş Yerini Yak": "Burn Down Your Rival's Business",

  // ---------------------------------------------------------------------------
  // Piyasa mülkleri
  // ---------------------------------------------------------------------------
  "Küçük Tarla": "Small Plot",
  "Buğday Tarlası": "Wheat Field",
  "Demirci Atölyesi": "Blacksmith's Workshop",
  "Şehir Hanı": "City Inn",
  "Ticaret Kervanı": "Trade Caravan",
  "Karaborsa Deposu": "Black Market Warehouse",
  "En ucuz ve en istikrarlı yatırım: getirisi küçük ama kıtlıkta bile neredeyse hiç zarar ettirmez. Garanti arayan için.":
    "The cheapest, steadiest investment: small returns, but it barely loses money even in a famine. For those who want a sure thing.",
  "Kıtlık (küçük kayıp)": "Famine (small loss)",
  "Ekonomi iyiyken bereketli bir hasat getirir; kıtlıkta zarar ettirir.":
    "Brings a bountiful harvest when the economy is good; loses money in a famine.",
  "Savaş ve isyan dönemlerinde ordu siparişleriyle kazancı katlanır; uzun barışta sürünür.":
    "In times of war and revolt, army orders multiply its earnings; in a long peace it barely gets by.",
  "Nüfus artışı ve barış döneminde dolup taşar; veba ya da savaşta iflasın eşiğine gelir.":
    "Overflows during population growth and peace; comes to the brink of bankruptcy in plague or war.",
  "Barış ve bolluk döneminin en kazançlı yatırımı; savaş çıkarsa tamamen kaybolma riski taşır.":
    "The most profitable investment in times of peace and plenty; if war breaks out it risks being lost entirely.",
  "Kıtlık, veba ve savaşta dehşet para basar; ama her yıl aranma seviyeni artırır ve vicdanını aşındırır.":
    "Prints money in famine, plague and war; but every year it raises your wanted level and erodes your conscience.",
  "Bolluk (iyi ekonomi)": "Plenty (good economy)",
  "Kıtlık": "Famine",
  "Savaş veya isyan": "War or revolt",
  "Uzun barış": "Long peace",
  "Nüfus artışı ve barış": "Population growth and peace",
  "Veba veya savaş": "Plague or war",
  "Barış ve bolluk": "Peace and plenty",
  "Savaş (yağma/batma riski)": "War (risk of plunder/loss)",
  "Kıtlık, veba veya savaş": "Famine, plague or war",
  "Barış ve bolluk (getirisi zayıflar)": "Peace and plenty (yield weakens)",

  // ---------------------------------------------------------------------------
  // Evcil hayvan türleri (isimler çevrilmez, türler çevrilir)
  // ---------------------------------------------------------------------------
  "Kedi": "Cat",
  "Köpek": "Dog",
  "Şahin": "Falcon",
  "Karga": "Crow",
  "At": "Horse",

  // ---------------------------------------------------------------------------
  // Hizipler
  // ---------------------------------------------------------------------------
  "Eski Muhafızlar": "Old Guard",
  "Yeni Nizam": "New Order",
  "Liman Loncası": "Harbor Guild",
  "Pazar Birliği": "Market Union",
  "Gelenekçiler": "Traditionalists",
  "Yenilikçiler": "Reformers",

  // ---------------------------------------------------------------------------
  // Hayat amaçları
  // ---------------------------------------------------------------------------
  "Şehrin En Zengini Olmak": "Become the Richest in the City",
  "Servetini 180'in üzerine çıkar.": "Raise your wealth above 180.",
  "Efsanevi Bir Şöhret Kazanmak": "Win Legendary Fame",
  "Şöhretini neredeyse zirveye taşı.": "Carry your fame almost to its peak.",
  "Kutsal Topraklara Ulaşmak": "Reach the Holy Land",
  "Ahlakını neredeyse kusursuz bir seviyeye taşı.": "Raise your morality to an almost flawless level.",
  "Büyük Bir Aile Kurmak": "Raise a Large Family",
  "En az 3 yaşayan çocuğa sahip ol.": "Have at least 3 living children.",

  // ---------------------------------------------------------------------------
  // Bölge istatistikleri (nüfus tahmini + notlar)
  // ---------------------------------------------------------------------------
  "~15 milyon": "~15 million",
  "~8 milyon": "~8 million",
  "~6 milyon": "~6 million",
  "~3 milyon": "~3 million",
  "~5 milyon": "~5 million",
  "~18 milyon": "~18 million",
  "~34 milyon": "~34 million",
  "~30 milyon": "~30 million",
  "~60 milyon": "~60 million",
  "Paris, Avrupa'nın en kalabalık şehirlerinden biri sayılıyor.":
    "Paris is reckoned one of the most populous cities in Europe.",
  "Şaraphaneler ve panayırlar, kırsaldaki köylerin en büyük gelir kapısı.":
    "Wineries and fairs are the largest source of income for the countryside villages.",
  "Yüzlerce küçük prensliğe, dükalığa ve serbest şehre bölünmüş bir topraksın.":
    "You are a land split into hundreds of small principalities, duchies and free cities.",
  "İmparator seçimle işbaşına gelir; taht doğrudan babadan oğula geçmez.":
    "The emperor comes to power by election; the throne does not pass directly from father to son.",
  "Konstantinopolis surları, kuşatmalara karşı yüzyıllardır aşılamıyor.":
    "The walls of Constantinople have withstood sieges for centuries.",
  "İpek Yolu'nun son durağı olarak doğu ile batı arasında köprü görevi görüyorsun.":
    "As the final stop of the Silk Road, you serve as a bridge between East and West.",
  "Kervansaraylar, tüccarları konaklatmak için devlet eliyle inşa ediliyor.":
    "Caravanserais are built by the state to lodge merchants.",
  "Medreseler, hem dini hem de fen ilimlerinin öğretildiği başlıca eğitim kurumları.":
    "Madrasas are the principal institutions where both religious and natural sciences are taught.",
  "Nil'in taşkınları, yıllık hasadın bereketini doğrudan belirliyor.":
    "The flooding of the Nile directly determines the abundance of the yearly harvest.",
  "Kahire, dönemin en büyük ilim ve ticaret merkezlerinden biri.":
    "Cairo is one of the greatest centers of learning and trade of the age.",
  "Fabrika bacaları, büyük şehirlerin gökyüzünü artık is bulutlarıyla paylaşıyor.":
    "Factory chimneys now share the sky of the great cities with clouds of soot.",
  "Demiryolu ağı, ülkeyi baştan başa haftalar yerine saatler içinde geçilebilir kılıyor.":
    "The railway network makes the country crossable in hours rather than weeks.",
  "Devrim sonrası art arda yönetim değişiklikleri hâlâ gündelik hayata yansıyor.":
    "The successive changes of government after the revolution still mark daily life.",
  "Paris'in bulvarları, dönemin en modern şehir planlama örneklerinden sayılıyor.":
    "The boulevards of Paris are reckoned among the most modern examples of city planning of the age.",
  "Tanzimat sonrası reformlar, taşrada farklı hızlarda hissediliyor.":
    "The post-Tanzimat reforms are felt at different speeds in the provinces.",
  "İstanbul, hâlâ üç kıtayı birbirine bağlayan en kalabalık liman şehirlerinden biri.":
    "Istanbul is still one of the most populous port cities linking three continents.",
  "İmparatorluğun büyük kısmı hâlâ toprağa bağlı köylülerden oluşuyor.":
    "Most of the empire still consists of peasants bound to the land.",
  "Sibirya'ya doğru yerleşim, devlet eliyle teşvik edilen bir göç dalgasına dönüşüyor.":
    "Settlement toward Siberia is turning into a wave of migration encouraged by the state.",

  // ---------------------------------------------------------------------------
  // Hükümdar unvan önekleri (liderGetir → "<unvan> <isim>"; sadece önek çevrilir)
  // ---------------------------------------------------------------------------
  "Kral": "King",
  "Kraliçe": "Queen",
  "İmparator": "Emperor",
  "İmparatoriçe": "Empress",
  "Sultan": "Sultan",
  "Padişah": "Sultan",
  "Han": "Khan",
  "Çar": "Tsar",
  "Prens": "Prince",
  "Dük": "Duke",
  "Kont": "Count",
  "Halife": "Caliph",
  "Papa": "Pope",
  "Bey": "Bey",
  "Emir": "Emir",

  // Sefer yer adları ({sefer_yeri})
  "Kudüs": "Jerusalem", "Akka": "Acre", "Antakya": "Antioch", "Trablus": "Tripoli", "Askalon": "Ascalon", "Dımaşk": "Damascus", "Kahire": "Cairo", "Urfa": "Edessa", "Sur": "Tyre", "Hama": "Hama",
  "Hısn el-Ekrad": "Krak des Chevaliers", "Hıttin": "Hattin", "Kerek": "Kerak", "Tiberya": "Tiberias", "Haleb": "Aleppo", "Belvoir": "Belvoir", "Safed": "Safed", "Sayda": "Sidon",
  "Kalküta": "Calcutta", "Bombay": "Bombay", "Madras": "Madras", "Zanzibar": "Zanzibar", "Lagos": "Lagos", "Batavya": "Batavia", "Singapur": "Singapore", "Hong Kong": "Hong Kong", "Saygon": "Saigon", "Cape Town": "Cape Town",
  "kutsal topraklar": "the holy lands",

  // Komşu güçler (savaş/flavor metinlerinde {komsu})
  "İngiltere Krallığı": "Kingdom of England",
  "Kutsal Roma İmparatorluğu": "Holy Roman Empire",
  "Flandre Kontluğu": "County of Flanders",
  "Aragon Krallığı": "Kingdom of Aragon",
  "Papalık Devleti": "Papal States",
  "Lombardiya Şehir Birliği": "Lombard League",
  "Fransa Krallığı": "Kingdom of France",
  "Macar Krallığı": "Kingdom of Hungary",
  "Selçuklu Sultanlığı": "Seljuk Sultanate",
  "Bulgar Çarlığı": "Bulgarian Empire",
  "Normanlar": "the Normans",
  "Venedik Cumhuriyeti": "Republic of Venice",
  "Haçlı Kontlukları": "the Crusader states",
  "Gürcü Krallığı": "Kingdom of Georgia",
  "Danişmendliler": "the Danishmends",
  "Haçlı Kudüs Krallığı": "Crusader Kingdom of Jerusalem",
  "Zengiler": "the Zengids",
  "Bizans İmparatorluğu": "Byzantine Empire",
  "Rusya İmparatorluğu": "Russian Empire",
  "Afgan Emirliği": "Emirate of Afghanistan",
  "Sih İmparatorluğu": "Sikh Empire",
  "Yunanistan Krallığı": "Kingdom of Greece",
  "Mısır Hidivliği": "Khedivate of Egypt",
  "Sırp Prensliği": "Principality of Serbia",
  "Osmanlı İmparatorluğu": "Ottoman Empire",
  "Polonya": "Poland",
  "komşu bir güç": "a neighboring power",
  "Haçlı Ordusu": "the Crusader army",
  "Latin İmparatorluğu": "Latin Empire",
  "Fransa İmparatorluğu": "French Empire",
  "Avrupa Koalisyonu": "European Coalition",
  "Kutsal Roma İmparatorluğu ve müttefikleri": "the Holy Roman Empire and its allies",

  // Ekip üyesi rolleri (gerekliEkipRolu ile eşleşen kanonik değerler; gösterimde çevrilir)
  "muhafız": "guard",
  "kâtip": "scribe",
  "casus": "spy",
  "danışman": "adviser",
  "silahşor": "man-at-arms",
  "tüccar yardımcısı": "trade assistant",
  "vaiz yardımcısı": "preaching assistant",
  "korumaci": "bodyguard",
  "gözcü": "lookout",
  "aşçı": "cook",

  // Faz 7 / çağa özel ek aileler (ad + açılış anlatısı)
  "Şövalye": "Knight",
  "Hacı Ailesi": "Pilgrim Family",
  "Soytarı": "Jester",
  "Mühendis": "Engineer",
  "Gazeteci": "Journalist",
  "Sirk Ailesi": "Circus Family",
  "Define Avcısı": "Treasure Hunter",
  "Falcı Ailesi": "Fortune-Teller Family",
  "Kumarbaz Aile": "Gambler Family",
  "Tavuk Hırsızı Ailesi": "Chicken-Thief Family",
  "Palavracı": "Braggart",
  "Obur": "Glutton",

  // Olaylardan kazanılan ünvanlar (unvan_kazan)
  "Dağların Efsanesi": "Legend of the Mountains",
  "Kadeh Kralı": "King of the Cup",
  "Salonun Onurlu Kılıcı": "Honorable Blade of the Hall",
  "Şeytanı Geri Çeviren": "The One Who Refused the Devil",
  "Hacı": "Pilgrim",
  "Kudüs Hacısı": "Pilgrim of Jerusalem",
  "Kutsal Toprak Hacısı": "Pilgrim of the Holy Land",
  "Kutsal Toprak Gezgini": "Wanderer of the Holy Land",
  "Sanayinin Vicdanı": "Conscience of Industry",
  "Borsanın Kumarbazı": "Gambler of the Exchange",
  "Hayır Nişanı Sahibi": "Bearer of the Charity Medal",
  "Vakfın Kurucusu": "Founder of the Foundation",
  "Dengeli Çoban": "The Balanced Shepherd",
  "Değişmez Ses": "The Unchanging Voice",
  "Halkın Papazı": "The People's Priest",
  "Veba Tüccarı": "Plague Merchant",
  "Kanlı Kumandan": "The Bloody Commander",
  "Merhametli Komutan": "The Merciful Commander",
  "Açgözlü Baron": "The Greedy Baron",
  "Halkın Tüccarı": "The People's Merchant",
  "Keçi Fatihi": "Conqueror of Goats",
  "Tabya Fatihi": "Conqueror of the Redoubt",
  "Domuz Fatihi": "Conqueror of Pigs",
  "Aslan Terbiyecisi": "Lion Tamer",
  "İpek Kralı": "Silk King",
  "Cesur Yürek": "Brave Heart",
  "Şifa Veren": "The Healer",
  "Efsanevi Keçi Fatihi": "Legendary Conqueror of Goats",
  "Yenilikçi Usta": "Innovative Master",
  "Kraliyet Muhafızı": "Royal Guard",
  "Yenilmez Şampiyon": "Undefeated Champion",
  "Kraliyet Tedarikçisi": "Royal Purveyor",
  "Kutsal Emanetin Bekçisi": "Keeper of the Holy Relic",
  "Sarayın Baş Zanaatkârı": "Master Craftsman of the Palace",

  // Efsanevi (komik/nadir) ölüm başlıkları (efsanevi_olum)
  "Fıçıyla Şelaleden İnen Adam": "The Man Who Went Over the Falls in a Barrel",
  "Zafer Madalyası": "Medal of Victory",
  "Yaralı Gazi": "Wounded Veteran",
  "Kale Fatihi": "Conqueror of Castles",
  "Haydut Kıran": "Bandit Breaker",
  "Ejderha Nefesini Yutan Kahraman": "The Hero Who Swallowed Dragon's Breath",
  "Kralın Bıyığını Çizerken Düşen": "Fell While Drawing a Moustache on the King",
  "Arıların Fikrini Sormadan Bal Alan": "Took the Honey Without Asking the Bees",
  "Bir Bahis Uğruna Nefesini Fazla Tutan": "Held His Breath Too Long for a Bet",
  "Dev Kabağın Altında Kalan": "Crushed Under a Giant Pumpkin",
  "Buzun Kalınlığına Fazla Güvenen": "Trusted the Ice Too Much",
  "Gülleyi Ayağının Üstüne Düşüren": "Dropped the Cannonball on His Own Foot",
  "Değirmen Kanadıyla Uçmayı Deneyen": "Tried to Fly on a Windmill Sail",
  "Domuzla Yarışıp Kaybeden Adam": "The Man Who Raced a Pig and Lost",
  "Bez Kanatlara Güvenen Öncü": "The Pioneer Who Trusted Cloth Wings",
  "Çürük Köprüye 'Dayanır' Diyen": "Said 'It'll Hold' About a Rotten Bridge",
  "Fırtınada Demir Çubukla En Uzun Duran": "Held an Iron Rod Longest in the Storm",
  "Buhar Kazanına Çekiçle Cevap Veren": "Answered the Steam Boiler with a Hammer",
  "Dört yol ağzında verdiği sözün bedelini ödedi": "Paid the Price of a Promise Made at the Crossroads",
  "Balın Şehidi": "Martyr of Honey",
  "Kemerini Çözemeyen Balon Gönüllüsü": "The Balloon Volunteer Who Couldn't Undo His Belt",
  "Kafese Elini Sokan Meraklı Seyirci": "The Curious Onlooker Who Put His Hand in the Cage",
  "Kendi Kazdığı Kuyuya Düşen": "Fell into the Well He Dug Himself",
  "Keçi Kovalarken Kervan Arabasının Altında Kalan": "Run Over by a Caravan Wagon While Chasing a Goat",

  // Olaylarla eklenen süreli/kalıcı durumlar (durum_ekle.ad)
  "Üstündeki Gölge": "A Shadow Over You",
  "Yolculuk Özlemi": "Longing for the Road",
  "Kırık Kaburga": "Broken Rib",
  "Gece Kabusları": "Nightmares",
  "Vicdan Ağırlığı": "Weight of Conscience",
  "Yol Ateşi": "Road Fever",
  "Gözetim Altında": "Under Watch",
  "Tropik Humma": "Tropical Fever",
  "Tifo Belirtileri": "Signs of Typhoid",
  "Mucizevi Şifa": "Miraculous Healing",
  "Hekim Gözetiminde": "Under a Physician's Care",
  "Ev Tedavisi": "Home Remedy",
  "Gazi Yarası": "Veteran's Wound",
  "Veba Pençesi": "Grip of the Plague",
  "Lanetin Gölgesi": "Shadow of the Curse",
  "Kumar Bağımlılığı": "Gambling Addiction",
  "Gerçek Aşk Beklentisi": "Waiting for True Love",
  "Yalnızlığın Ağırlığı": "Weight of Loneliness",
  "Suikast Yarası": "Assassin's Wound",
  "Boşanma Eşiği": "On the Brink of Divorce",
  "Kronik Eklem Ağrısı": "Chronic Joint Pain",
  "Aile Dükkânı Getirisi": "Family Shop Income",
  "Borç Tahsilatı Bekleniyor": "Debt Collection Pending",
  "İyi Eğitilmiş Birlik": "Well-Trained Unit",
  "Kopuk Uzuv": "Severed Limb",
  "Baskın Yarası": "Raid Wound",
  "Komuta Yarası": "Command Wound",
  "Kan Davası — Beklemede": "Blood Feud — Pending",
  "Afyon Bağımlılığı": "Opium Addiction",
  "Unutulmuş Bir İyilik": "A Forgotten Kindness",
  // Meslek pazarı (2026-10)
  "Pazar Payı": "Market Share",
  "Ticari Güç": "Trade Power",
  "Cemaat Payı": "Congregation Share",
  "Ruhani Güç": "Spiritual Power",
  "Üretim Payı": "Production Share",
  "Zanaat Gücü": "Craft Power",
  "Askeri Güç": "Military Power",
  // Mesleğe özel karanlık işler (2026-10)
  "Rakibin Kervanını Yağmalat": "Have Your Rival's Caravan Raided",
  "Karaborsa Yarat": "Rig the Black Market",
  "Gümrüğe Rüşvet": "Bribe the Customs House",
  "Sahte Mucize": "Stage a False Miracle",
  "Rakibi Aforoz Ettir": "Have Your Rival Excommunicated",
  "Valiye Şantaj": "Blackmail the Governor",
  "Rakibin Formülünü Çal": "Steal Your Rival's Formula",
  "Hammaddeyi Kapat": "Corner the Raw Materials",
  "Lonca Kararını Çarpıt": "Rig the Guild Vote",
  "Kaos Çıkar, Koruma Sat": "Stir Chaos, Sell Protection",
  "Düşman Komutanıyla Düello": "A Duel with the Enemy Commander",
  "Kervan Baskını": "Caravan Raid",
  "Ganimeti Sakla": "Skim the Spoils",
  // Ajan rolleri (2026-10)
  "Hırsız": "Thief",
  "Kabadayı": "Thug",
  "Casus": "Spy",
  "Suikastçı": "Assassin",
  "Rakibi Ortadan Kaldırt": "Have Your Rival Removed",
  "Kervanbaşı": "Caravan Master",
  "Muhasebeci": "Bookkeeper",
  "Satın Alma Memuru": "Purchasing Agent",
  "Satış Memuru": "Sales Clerk",
  // Ekip rolü: oyuncunun yanında çalışan çocuğu
  "Varis": "Heir",

  // Şehir sistemi Faz 6: 30 aile kökeni (komik adlar + kısa açılış anlatıları)
  "Ailen kuşaklardır {bolge} toprağını eker. Hasat kötü geçse de horoz yine şafakta öter.":
    "Your family has tilled the soil of {bolge} for generations. Even when the harvest fails, the rooster still crows at dawn.",
  "Baban da deden de {bolge} ordusunda görev yaptı; evde çorba bile rütbe sırasıyla dağıtılır.":
    "Your father and grandfather both served in the army of {bolge}; even the soup at home is served by rank.",
  "Ailen {bolge} çarşısında alıp satmaktan başka iş bilmez; beşiğin bile pazarlıkla alındı.":
    "Your family knows nothing but buying and selling in the bazaar of {bolge}; even your cradle was bought after haggling.",
  "Ailen {bolge} cemaatine hizmet eder; sofrada dua uzundur, çorba hep soğuk.":
    "Your family serves the congregation of {bolge}; grace at the table is long and the soup is always cold.",
  "Ailen {bolge}'de nesillerdir tezgâh başında; dedenin çekici evin en kıymetli eşyası.":
    "Your family has stood at the workbench in {bolge} for generations; grandfather's hammer is the most precious thing in the house.",
  "Ailen {bolge} halkını iyileştirir; evde kimse hasta olmaya cesaret edemez, kan alınır.":
    "Your family heals the people of {bolge}; nobody at home dares to fall ill, because the leeches come out.",
  "Ailen {bolge}'de zırh taşır; atın yemi ailenin yemeğinden pahalı.":
    "Your family wears armor in {bolge}; the horse's feed costs more than the family's dinner.",
  "Ailen {bolge}'de bir efendiye bağlıydı; özgürlük belgen elinde, adını bu kez kendin seçtin.":
    "Your family was bound to a master in {bolge}; your freedom papers are in hand and this time you chose your own name.",
  "Kesesi Delik Soylu Ailesi": "Hole-Pocketed Noble Family",
  "Armalar ihtişamlı, kasa boş; atalar şatoyu bile \"geçici olarak\" rehine verdi.":
    "The coats of arms are grand and the coffers empty; your ancestors pawned even the castle \"temporarily\".",
  "Aç Ama Sanatçı Ailesi": "Starving Artist Family",
  "Ailen {bolge}'de şiir yazar, sonra akşam yemeği için o şiiri satmaya çalışır.":
    "Your family writes poems in {bolge}, then tries to sell those poems to pay for supper.",
  "Düdüğe Bağlı İşçi Ailesi": "Whistle-Bound Worker Family",
  "Ailenin saati fabrika düdüğüdür; yemek, uyku ve düğün hep düdükten sonra.":
    "Your family's clock is the factory whistle; meals, sleep and weddings all come after the whistle.",
  "Karaya Basamayan Denizci Ailesi": "Landlocked Sailor Family",
  "Ailen karada da yalpalar; \"denizde böyle değildi\" evin deyimidir.":
    "Your family sways even on land; \"it wasn't like this at sea\" is the household motto.",
  "Köstebek Madenci Ailesi": "Mole Miner Family",
  "Ailen güneşi yılda bir görür ve kamaşır; ama kömür kokusunu her yerde bulur.":
    "Your family sees the sun once a year and is dazzled by it; yet they can smell coal anywhere.",
  "Yalan Beyan Ailesi": "False Declaration Family",
  "Ailen {bolge} gümrüğünden hep \"sadece peynir\" diyerek geçti; peynirin içini sorma.":
    "Your family always passed the customs of {bolge} saying \"just cheese\"; don't ask what was inside the cheese.",
  "Faizi Sevgiyle Hesaplayan Aile": "Loving Interest Family",
  "Evde doğum günü hediyesi bile vadeli gelir; sevgi faizle büyür.":
    "Even birthday presents come on installments at home; affection grows with interest.",
  "Mürekkep Lekeli Kâtip Ailesi": "Ink-Stained Scribe Family",
  "Ailen {bolge}'nin bütün yazısını tutar; kimse okumaz ama herkes imza ister.":
    "Your family keeps all the writing of {bolge}; nobody reads it but everybody wants a signature.",
  "Mesai Bitmeyen Cellat Ailesi": "Overtime Executioner Family",
  "Adınız duyulunca komşu selam vermez ama bayramda herkes çorba getirir. Nedense.":
    "When your name is heard, neighbors skip the greeting, yet at festivals everyone brings soup. Strangely.",
  "Kapı Dinleyen Hizmetkâr Ailesi": "Door-Listening Servant Family",
  "Sarayın her sırrını bilir, kimseye söylemezsiniz; yalnız pazarda, fısıltıyla.":
    "You know every secret of the palace and tell no one; only at the market, in whispers.",
  "Valizi Hazır Sürgün Ailesi": "Packed-Bags Exile Family",
  "{bolge}'ye sürülerek geldiniz ve valizleri hiç açmadınız; bir sonraki sürgün yakın.":
    "You were exiled to {bolge} and never unpacked the suitcases; the next exile is near.",
  "Yolda Kaybolan Hacı Ailesi": "Lost-on-the-Road Pilgrim Family",
  "Ailen hacca gitti, yol üç yıl sürdü; en çok yolu anlatır.":
    "Your family went on pilgrimage and the road took years; mostly they talk about the road.",
  "Krala Dil Çıkaran Soytarı Ailesi": "King-Teasing Jester Family",
  "Ailen krallara şaka yapmayı meslek edindi; çoğu hâlâ başı yerinde.":
    "Your family made a living joking at kings; most of them still have their heads.",
  "Çizimi Patlayan Mühendis Ailesi": "Blown-Blueprint Engineer Family",
  "Ailen her şeyi \"daha verimli\" yapar; son köprü de bu yüzden iki yana çıkmaz.":
    "Your family makes everything \"more efficient\"; that is why the last bridge reaches neither bank.",
  "Dedikodu Gazetesi Ailesi": "Gossip Gazette Family",
  "Ailen önce haberi yazar, sonra olup olmadığına bakar; doğrulama ertesi gün gelir.":
    "Your family writes the story first and checks whether it happened later; the correction runs the next day.",
  "Aslan Kaçıran Sirk Ailesi": "Escaped-Lion Circus Family",
  "Ailen sirkte doğdu, aslan çoktan kaçtı; alkış hâlâ kulaklarında.":
    "Your family was born in the circus; the lion escaped long ago, but the applause still rings in their ears.",
  "Haritası Ters Define Avcısı Ailesi": "Upside-Down-Map Treasure Hunter Family",
  "{bolge}'de her çukurda altın arar, tek bulduğu komşunun kuyusudur.":
    "Your family digs for gold in every pit of {bolge}; all they ever find is the neighbor's well.",
  "Hep Tutmayan Falcı Ailesi": "Always-Wrong Fortune-Teller Family",
  "Ailen geleceği bilir; yarın ne olacağını hep dünden söyler.":
    "Your family knows the future; they always tell tomorrow's news from yesterday.",
  "Zarı Yanlış Atan Aile": "Wrong-Roll Gambler Family",
  "Servetini zarla kazandı, zarla yitirdi; evde sofra bile tura-yazı ile kurulur.":
    "Your family won its fortune with dice and lost it with dice; even the table is set by coin toss.",
  "Ailen {bolge} kümesleri için bir efsanedir; horozlar bile adını bilir.":
    "Your family is a legend among the henhouses of {bolge}; even the roosters know your name.",
  "Dedikoducu Hamamcı Ailesi": "Gossiping Bathkeeper Family",
  "Ailen {bolge}'de her sırrı buharda duyar; hamamdan çıkan herkes bir şey öğrenmiştir.":
    "Your family hears every secret in the steam of {bolge}; everyone leaving the bathhouse has learned something.",
  "Yalancı Şahit Ailesi": "False Witness Family",
  "Ailen mahkemede \"şahidim\" diyerek geçinir; kimin adına şahit olduğu hep karışır.":
    "Your family lives by saying \"I witnessed it\" in court; who they witnessed for always gets muddled.",


  // Şehir sistemi: gündem / inşaat dalgalanma nedenleri (data/sehir.ts)
  "Kral bu düzenlemeyi istiyor": "The king wants this regulation",
  "Sarayda hoş karşılandı": "Well received at court",
  "Esnaf destek veriyor": "The tradesmen back it",
  "Halk olumlu karşıladı": "The people welcomed it",
  "Soylular arkasında durdu": "The nobles stood behind it",
  "Danışmanlar ikna oldu": "The advisors were convinced",
  "Kral istemiyor": "The king does not want it",
  "Sarayda hoş karşılanmadı": "Poorly received at court",
  "Karşı grup diretiyor": "The opposing faction is digging in",
  "Halkın tepkisi büyüyor": "Public anger is growing",
  "Soylular karşı çıktı": "The nobles objected",
  "Hazine endişesi dile getirildi": "Treasury worries were raised",
  "Kral hızlı bitsin diye kaynak ayırdı": "The king set aside funds to finish sooner",
  "Aylarca süren yağmur işi aksattı": "Months of rain held up the work",
  "Taş ocağında göçük oldu": "A cave-in hit the quarry",
  "Bir soylu bağış yaptı": "A noble made a donation",
  "Ustalar işi hızlandırdı": "The masons sped things up",
  "Bolluk işleri hızlandırdı": "Plenty sped the work along",
  "Malzeme gecikti": "Materials were delayed",
  "İşçiler anlaşamadı": "The workers fell out",
  "Kıtlık vurdu, işçi azaldı": "Famine struck; workers dwindled",
  "Savaş çıktı, inşaat yavaşladı": "War broke out; construction slowed",
  "Salgın yüzünden işçiler çekildi": "Workers left because of the plague",
  "Durgunluk kasayı kuruttu": "The slump drained the coffers",
  // Şehir sistemi: politika / bina adları ve açıklamaları (data/sehir.ts)
  "Lonca Ayrıcalığı": "Guild Privilege",
  "Yol Parası": "Road Toll",
  "Çan Yasağı": "Bell Ban",
  "Kutsal Gün Çoğaltma": "Holy Day Multiplication",
  "Ekmek Fiyat Tavanı": "Bread Price Cap",
  "Pazar Vergisi": "Market Tax",
  "Ağır Suç Cezaları": "Harsh Crime Penalties",
  "Karantina Yasası": "Quarantine Law",
  "Bıyık Vergisi": "Mustache Tax",
  "Tavuk Yürüyüş Ruhsatı": "Chicken Walking Permit",
  "Zunftrecht (Lonca Hakkı)": "Zunftrecht (Guild Right)",
  "Ahi Ayrıcalığı": "Ahi Privilege",
  "Péage (Geçiş Resmi)": "Péage (Passage Toll)",
  "Geleit (Kervan Koruma Resmi)": "Geleit (Caravan Escort Toll)",
  "Kommerkion Geçidi": "Kommerkion Passage",
  "Octroi (Şehir Giriş Vergisi)": "Octroi (City Entry Tax)",
  "Marktzoll (Pazar Resmi)": "Marktzoll (Market Toll)",
  "Bac-ı Bazar": "Bac-i Bazar (Market Duty)",
  "Mükûs": "Mukus (Customs Duty)",
  "Lazaret Düzeni": "Lazaret Order",
  "Hastalık Seti": "Plague Ordinance",
  "Karantina-i Sıhhiye": "Health Quarantine",
  "Karantina Nizamnamesi": "Quarantine Regulation",
  "Temettü Vergisi": "Profit Tax (Temettü)",
  "Loncalar kapıyı kapattı; usta ceketini çıkarmadan pazarlık yapıyor.":
    "The guilds shut the door; the master haggles without taking off his coat.",
  "Her köprüde bir kapıcı, her kapıcıda bir elini açan cebi var.":
    "A gatekeeper at every bridge, and every gatekeeper has an open palm.",
  "Çanlar sustu; horozlar şaşırdı, rahipler küstü, komşular uyudu.":
    "The bells fell silent; the roosters are baffled, the priests sulk, the neighbors sleep.",
  "Takvimde bir yılda yetmiş bayram var; atölyeler pazarlıkla kapanıyor.":
    "The calendar holds seventy holidays a year; workshops close by negotiation.",
  "Ekmek ucuzladı, fırıncı ağlıyor; halk ağlayan fırıncıdan ekmek alıyor.":
    "Bread got cheaper and the baker weeps; the people buy bread from a weeping baker.",
  "Tezgâh başına bir vergi, vergi başına bir memur, memur başına bir kese.":
    "One tax per stall, one clerk per tax, one purse per clerk.",
  "Meydandaki kafes doldu; cüzdanlar sıkı tutuluyor, herkes gülmeyi bıraktı.":
    "The cage on the square filled up; purses are held tight and everyone stopped smiling.",
  "Kapılar kapanır, kervanlar bekler; tek kurtulan hastalık kuyruğu.":
    "Gates close, caravans wait; the only thing that escapes is the queue of the sick.",
  "Bıyık uzunluğuna göre vergi; herkes aynada kendini ölçüyor, kese ise tek başına küçülüyor.":
    "Tax by mustache length; everyone measures themselves in the mirror, while the purse shrinks all by itself.",
  "Tavuklar artık ruhsatsız yürüyemiyor; kümes hırsızları kâğıt işine boğuldu.":
    "Chickens can no longer walk without a permit; henhouse thieves drowned in paperwork.",
  "Tuz Vergisi (Gabelle)": "Salt Tax (Gabelle)",
  "Tuz saraya, çorba sana; tadı acı.": "Salt to the palace, soup to you; it tastes bitter.",
  "Turnuva Teşviki": "Tournament Subsidy",
  "Şövalyeler meydanda boy gösteriyor; çiftlikler ise at yemi hesabıyla ağlıyor.":
    "Knights strut on the field while farms weep over horse-feed bills.",
  "Kral Adaleti Fermanı": "King's Justice Decree",
  "Kralın adalet mührü her kapıda; haksızlık da mühürle geziyor.":
    "The king's seal of justice is on every door; injustice now travels sealed too.",
  "Şehir Hürriyet Beratı": "City Liberty Charter",
  "Şehirliler özgür, şövalyeler öfkeli; berat kime yazıldıysa o gülüyor.":
    "Townsfolk are free, knights furious; whoever the charter names is laughing.",
  "Serbest Şehir Hakkı": "Free City Right",
  "Şehir kendi kendini yönetiyor; prens uzaktan bıyık buruyor.":
    "The city governs itself; the prince twirls his mustache from afar.",
  "Liman Resmi": "Harbor Duty",
  "Gemi başına resim, resim başına tören; ambarlar doluyor, kesen boşalıyor.":
    "A fee per ship, a ceremony per fee; warehouses fill, purses empty.",
  "Ülke Barışı (Landfrieden)": "Land Peace (Landfrieden)",
  "Yol haydutlarına ferman geldi: bu yıl barış var. Yırtık çuvallar bile sevinçli.":
    "A decree reached the road bandits: peace this year. Even torn sacks are glad.",
  "Lonca Zorunluluğu": "Guild Mandate",
  "Lonca kartın yoksa ekmeğini ağzında çiğneyemezsin; usta kartlar ceplerde.":
    "Without a guild card you can't even chew your bread; master cards sit in pockets.",
  "İkona Saygı Fermanı": "Icon Reverence Decree",
  "Her eve bir ikona; ressamlar bayramda, marangozlar çerçeve sırasında.":
    "An icon in every home; painters celebrate, carpenters queue for frames.",
  "Eparkhos Fiyat Denetimi": "Eparch Price Control",
  "Eparkhos fiyatı koydu, tüccar tezgâhın altına baktı; hiç iş yok gibi.":
    "The Eparch set the price, the merchant peeked under the counter; nothing to see here.",
  "İpek Devlet Tekeli": "State Silk Monopoly",
  "İpek saraya aittir; ipek böceği de, belki bir de rüyaları.":
    "Silk belongs to the palace; so do the silkworms, and perhaps their dreams.",
  "Hipodrom Şenlikleri": "Hippodrome Festivities",
  "Mavi takım mı yeşil mi? Kavga kaçınılmaz, harcamalar da öyle.":
    "Blue team or green? A brawl is inevitable, and so is the spending.",
  "Han Güvenliği Vergisi": "Inn Security Tax",
  "Kervansaraylarda bekçi çoğaldı, kervancılar bir daha soyulmadı. Ama keseyi bekçi soyuyor.":
    "Caravanserais got more guards and caravaneers stopped being robbed. But the guard robs the purse.",
  "İkta Düzeni": "Iqta System",
  "Toprak sipahiye, hesap tüccara; kimse kimseden memnun ama herkes rahat.":
    "Land to the sipahi, the bill to the merchant; nobody pleases anybody but everyone's comfortable.",
  "Ahilik Düzeni": "Ahi Order",
  "Esnaf kardeşlik kemerini bağladı; pazarlıkta bile edep.":
    "Tradesmen tied the brotherhood belt; even haggling has manners.",
  "İmaret Aşevleri": "Imaret Soup Kitchens",
  "Her sokakta bir kazan kaynıyor; cemaat yoksul doyurmaktan ödeme bekliyor.":
    "A cauldron simmers on every street; the congregation awaits payment for feeding the poor.",
  "Vakıf Muafiyeti Genişletme": "Waqf Exemption Expansion",
  "Vakıflar vergiden muaf, vergi yükü başkalarının omzunda; omuzlar tuhaf.":
    "Waqfs are tax-exempt, the burden rests on other shoulders; the shoulders are odd.",
  "Kale Harcı": "Fortress Levy",
  "Yeni kale kule mi dikiyor yoksa kuleye harç mı yazıyor; harç hep kule gibi yüksek.":
    "Is the new fortress raising a tower or levying a tower of fees? The fee is always tower-high.",
  "Kârimî Ticaret Muafiyeti": "Karimi Trade Exemption",
  "Baharat kervanları vergiden muaf; sipahiler ise baharsız yemek yiyor.":
    "Spice caravans are tax-exempt; the sipahis eat unseasoned food.",
  "Su Hakkı Nizamı": "Water Rights Order",
  "Su nöbetçisi her çeşmede; boyacılar mavi akıtamıyor, bulaşıcılar azaldı.":
    "A water warden at every fountain; dyers can't let the blue run, and contagion has eased.",
  "Fabrika Vardiya Yasası": "Factory Shift Act",
  "Gümrük Tarifesi": "Customs Tariff",
  "Çocuk İşçi Yasağı": "Child Labor Ban",
  "Pazar Günü Tatili": "Sunday Holiday",
  "Demiryolu Vergisi": "Railway Tax",
  "Gelir Vergisi Nizamnamesi": "Income Tax Regulation",
  "Bekçi Teşkilatı Yasası": "Watchmen Corps Act",
  "Baca Duman Kotası": "Chimney Smoke Quota",
  "Şapka Zorunluluğu": "Hat Mandate",
  "Quarantine Act": "Quarantine Act",
  "Loi Sanitaire": "Loi Sanitaire",
  "Karantinnyi Ustav": "Karantinnyi Ustav",
  "Income Tax": "Income Tax",
  "Impôt sur le Revenu": "Impôt sur le Revenu",
  "Podohodnıy Nalog": "Podohodny Nalog",
  "Düdük çalınca iş biter; patronun saati hâlâ çalışıyor ama kimse dinlemiyor.":
    "When the whistle blows work ends; the boss's clock still runs but nobody listens.",
  "Dış mal pahalı, yerli mal gururlu; cep ise ikisinden de şikâyetçi.":
    "Foreign goods are pricey, local goods proud; the pocket complains about both.",
  "Çocuklar okula, fabrikalar zamana karşı; mühendisler yetişkin arıyor.":
    "Kids to school, factories against the clock; engineers are looking for adults.",
  "Pazar sessiz, pazartesi telaşlı; tezgâhlar iç çekiyor.": "Sunday is quiet, Monday frantic; the workbenches sigh.",
  "Raylar parlıyor, kervanlar küsüyor; bilet kasası kesenin yarısı.":
    "The rails gleam, the caravans sulk; the ticket booth takes half the purse.",
  "Liman kapıları kapalı, hastalık dışarıda, tüccar kapıda.":
    "Harbor gates shut, disease outside, merchants at the door.",
  "Defter tutan memurlar sevinçli, kazançlar saklanıyor.": "Bookkeeping clerks rejoice; earnings go into hiding.",
  "Gece bekçisi her köşe başında; düdükleri gece yarısı konserine dönüşüyor.":
    "A night watchman on every corner; their whistles become a midnight concert.",
  "Bacalar kota dolunca duman çıkarmayı bırakıyor; kış gelince kota da bitiyor.":
    "Chimneys stop smoking once the quota is full; when winter comes the quota is gone.",
  "Şapkasız çıkmak yasak; şapkacılar zengin, kafalar sıcak.":
    "Going out hatless is forbidden; hatters get rich, heads get warm.",
  "Fakirler Yasası": "Poor Law",
  "Yoksullar için bir yasa, zenginler için bir vergi; ikisi de birbirinden bıktı.":
    "A law for the poor, a tax for the rich; both are fed up with each other.",
  "Tahıl Tarifesi": "Corn Tariff",
  "Ekmek pahalı, toprak sahipleri mutlu; fırıncı sevinçli, ithalatçı kapıda bekliyor.":
    "Bread is dear, landlords are happy; the baker is pleased, the importer waits at the door.",
  "Fabrika Müfettişliği": "Factory Inspectorate",
  "Müfettiş gelince fabrikalar bir saatliğine temiz; müfettiş gidince kömür de gitmiş.":
    "When the inspector comes, factories are clean for an hour; when he leaves, the coal is gone too.",
  "Sendika Serbestisi": "Union Freedom",
  "İşçiler örgütlendi, patronlar mektup yazıyor; mektup cevapsız.":
    "Workers organized, bosses write letters; the letters go unanswered.",
  "Medeni Sicil Düzeni": "Civil Registry Order",
  "Her doğum, ölüm ve vergi kâğıt; evraksız kimse kaçak sayılmıyor.":
    "Every birth, death and tax is paper; nobody without papers counts as a fugitive.",
  "Ulusal Muhafız Seferberliği": "National Guard Mobilization",
  "Her sokağın bir muhafızı var; hepsi emekli, ama hepsi ciddi.":
    "Every street has a guard; all retired, all serious.",
  "Ferry Mektep Yasaları": "Ferry School Laws",
  "Çocuklar okula koşuyor, ustalar çırak arıyor.": "Children run to school, masters look for apprentices.",
  "Büyük İmar Planı": "Great Urban Plan",
  "Geniş bulvarlar, dar ceplerle bir arada; çekiç sesi kulağı delmiyor, kiralar deliyor.":
    "Wide boulevards beside narrow pockets; the hammering doesn't pierce ears, the rents do.",
  "Tanzimat Vergi Düzeni": "Tanzimat Tax Order",
  "Vergi artık nizamnameye göre alınıyor; kese hâlâ hesabı kaybediyor.":
    "Tax is now collected by regulation; the purse still loses the count.",
  "Düyun-ı Umumiye Kesintisi": "Public Debt Levy",
  "Borç alacaklılarına her yıl bir kesinti; saray lokmasını sayıyor.":
    "A cut for the creditors each year; the palace counts its morsels.",
  "İltizam Düzeni": "Tax-Farming System",
  "Vergiyi artıran artırana; mültezim sevinçli, köylü öfkeli.":
    "Whoever bids highest gets the tax; the tax-farmer cheers, the peasant fumes.",
  "Ticaret Mahkemeleri Nizamnamesi": "Commercial Courts Regulation",
  "Alacak dava edilir, dava kâğıt, kâğıt yorgun; tüccar rahat uyuyor.":
    "Debts are sued, suits are paper, paper is tired; the merchant sleeps soundly.",
  "Serflik Reformu": "Serfdom Reform",
  "Köylüler artık serbest, toprak soyluları artık sinirli.": "Peasants are free now, the landed nobles irritable.",
  "Zemstvo Meclisi": "Zemstvo Assembly",
  "Yerel meclis yol yapıyor, tüccar toz yutuyor; ama yol var.":
    "The local assembly builds roads, merchants swallow dust; but there is a road.",
  "Sibirya Demiryolu Hattı": "Siberian Railway Line",
  "Raylar sonsuza uzanıyor, bilet sonsuza kadar pahalı.": "The rails stretch forever; the ticket is forever pricey.",
  "Mir Köy Komünü": "Mir Village Commune",
  "Köy kendi toprağını bölüşüyor; ortak olanı pazarlıkla satan yok.":
    "The village divides its own land; nobody haggles over what is shared.",
  "Mahkeme": "Courthouse",
  "İbadethane": "House of Worship",
  "Sur / Nöbet Kulesi": "Wall / Watchtower",
  "Han / Kervansaray": "Inn / Caravanserai",
  "Çeşme / Su Yolu": "Fountain / Aqueduct",
  "Okul / Kütüphane": "School / Library",
  "Prévôté Mahkemesi": "Prévôté Court",
  "Schöffengericht": "Schöffengericht",
  "Praitorion": "Praetorion",
  "Divan-ı Mezalim": "Divan-i Mezalim",
  "Dâru'l-Adl": "Dar al-Adl",
  "Halle": "Halle",
  "Marktplatz": "Marktplatz",
  "Agora": "Agora",
  "Bedesten": "Bedesten (Covered Market)",
  "Suk": "Souk",
  "Katedral": "Cathedral",
  "Münster": "Münster",
  "Bazilika": "Basilica",
  "Ulu Camii": "Grand Mosque",
  "Ulu Cami": "Grand Mosque",
  "Donjon": "Donjon",
  "Stadtmauer": "Stadtmauer",
  "Sur Kulesi": "Wall Tower",
  "Burç": "Bastion",
  "Kale Burcu": "Fortress Bastion",
  "Auberge": "Auberge",
  "Gasthaus": "Gasthaus",
  "Pandokheion": "Pandokheion",
  "Hân": "Khan",
  "Fontaine": "Fontaine",
  "Brunnen": "Brunnen",
  "Sarnıç": "Cistern",
  "Çeşme": "Fountain",
  "Sebil": "Sebil (Public Fountain)",
  "Katedral Okulu": "Cathedral School",
  "Manastır Okulu": "Monastery School",
  "Skriptorium": "Scriptorium",
  "Medrese": "Madrasa",
  "Dâru'l-Hadis": "Dar al-Hadith",
  "Étuves": "Étuves",
  "Badestube": "Badestube",
  "Balaneion": "Balaneion",
  "Hammâm": "Hammam",
  "Adliye": "Court of Justice",
  "Hal / Borsa": "Market Hall / Exchange",
  "Cami / Kilise": "Mosque / Church",
  "Karakol": "Police Station",
  "Tren İstasyonu": "Train Station",
  "Su Şebekesi": "Water Network",
  "Mektep": "School",
  "Fabrika Bacası": "Factory Chimney",
  "Magistrate's Court": "Magistrate's Court",
  "Palais de Justice": "Palais de Justice",
  "Nizamiye Mahkemesi": "Nizamiye Court",
  "Mirovoy Sud": "Mirovoy Sud",
  "Corn Exchange": "Corn Exchange",
  "Bourse": "Bourse",
  "Esham ve Tahvilat Borsası": "Stock and Bond Exchange",
  "Birja": "Birzha",
  "Parish Church": "Parish Church",
  "Église": "Église",
  "Cami": "Mosque",
  "Pravoslav Kilisesi": "Orthodox Church",
  "Constabulary": "Constabulary",
  "Gendarmerie": "Gendarmerie",
  "Zaptiye Karakolu": "Zaptiye Station",
  "Gorodovoy Karakolu": "Gorodovoy Station",
  "Railway Station": "Railway Station",
  "Gare": "Gare",
  "Demiryolu İstasyonu": "Railway Station",
  "Vokzal": "Vokzal",
  "Waterworks": "Waterworks",
  "Château d'eau": "Château d'eau",
  "Su Nezareti Şebekesi": "Water Ministry Network",
  "Vodoprovod": "Vodoprovod",
  "Board School": "Board School",
  "École Communale": "École Communale",
  "İbtidai Mektep": "Primary School",
  "Zemstvo Okulu": "Zemstvo School",
  "Mill Chimney": "Mill Chimney",
  "Cheminée d'Usine": "Cheminée d'Usine",
  "Fabrikanın Bacası": "The Factory's Chimney",
  "Hâkimin bıyığı uzadıkça davalar kısalıyor; kimse neden olduğunu bilmiyor.":
    "The longer the judge's mustache, the shorter the cases; nobody knows why.",
  "Taş döşeli meydanda artık pazarlık da taş gibi sert.": "On the cobbled square, even the haggling is stone-hard.",
  "Kubbe büyüdükçe bağış kutusu da büyüyor; ses yankısı da.":
    "As the dome grows, so does the donation box; and the echo.",
  "Kule yükseldikçe nöbetçilerin hikâyeleri de yükseliyor.": "As the tower rises, so do the sentries' stories.",
  "Yolcular çorbalarını içiyor, kese yükü hafifliyor.": "Travelers sip their soup, and the purse gets lighter.",
  "Temiz su akıyor; fısıltıya göre ruhlar da arınıyor.": "Clean water flows; whispers say souls are cleansed too.",
  "Okuyanlar çoğaldı; yazı bilen herkes kendini vezir sanıyor.":
    "Readers multiplied; everyone who can write fancies himself a vizier.",
  "Buharda herkes kardeş; çıkınca yine komşu.": "In the steam everyone's a brother; outside, just neighbors again.",
  "Merdivenler yüksek, bekleme koridoru daha da yüksek.": "The stairs are high, the waiting corridor higher still.",
  "Hal sabahı başlıyor, söylentiler akşama kadar sürüyor.": "The hall opens at dawn, rumors last until evening.",
  "Çan ya da ezan; kulak bir sessizlik özlüyor.": "Bell or call to prayer; the ear longs for silence.",
  "Nöbetçi çay içerken şehir uyuyor; ya da öyle sanıyor.":
    "The sentry sips tea while the city sleeps; or thinks it does.",
  "Düdük öttü, saat durdu; bilet kuyruğu yürümeye devam ediyor.":
    "The whistle blew, the clock stopped; the ticket queue keeps walking.",
  "Borular döşendi, musluklar şarkı söylüyor.": "Pipes are laid, the taps are singing.",
  "Çocuklar harf ezberliyor, anneler bunu kutluyor.": "Children memorize letters, mothers celebrate.",
  "Duman gökyüzünü boyadı; maaşlar da boyanmış gibi.": "Smoke painted the sky; wages look painted on too.",
  "Kommerkion": "Kommerkion",
};
