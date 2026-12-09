/**
 * Sanayi Devrimi proje haberleri (v86). Biçim ve tema kodları: `girisimHaberleri.ts`.
 * Her ülke × meslek: [kısa A, kısa B, uzun A, uzun B]; her proje: [başı, ortası (kısa Din Adamı'nda null), sonu].
 */
import type { HaberAgaci } from "./girisimHaberleri";

export const HABER_SANAYI: HaberAgaci = {
  // ── İngiltere ──
  "Sanayi Devrimi|İngiltere": {
    "Tüccar": [
      [
        ["t", "Kömür ve pamuk fiyatları dalgalanıyor.", "Coal and cotton prices are swinging."],
        ["z", "Kanal kapağı bozuldu; mavnalar kuyrukta bekliyor.", "A canal lock failed; barges queue up."],
        ["d", "Liverpool'da pamuk alıcıları fiyatı kırmaya çalışıyor.", "Cotton buyers in Liverpool try to push the price down."],
      ],
      [
        ["r", "Liman idaresi depo kirasına yeni harç koydu.", "The port authority imposed a new fee on warehouse rent."],
        ["z", "Depoda yangın çıktı; stokun bir kısmı zarar gördü.", "A fire broke out in the warehouse; part of the stock was damaged."],
        ["k", "Komşu depocular fiyat kırıp müşteri çekiyor.", "Neighbouring warehousemen cut prices and take customers."],
      ],
      [
        ["f", "Banka sefer için ağır faizli avans öneriyor.", "The bank offers an advance at heavy interest for the voyage."],
        ["v", "Ümit Burnu'nda fırtına gemiyi savuruyor.", "A storm batters the ship at the Cape of Good Hope."],
        ["r", "Kalküta'da şirket memurları çay ihracına yeni lisans harcı koydu.", "In Calcutta company clerks imposed a new licence fee on tea exports."],
      ],
      [
        ["i", "Şirket kurulu berat için itibar belgesi ve kefil istiyor.", "The company's board wants proof of standing and guarantors for the charter."],
        ["k", "Rakip bir ticaret evi aynı berat için kurul üyelerine yanaşıyor.", "A rival trading house courts board members for the same charter."],
        ["r", "Berat için son ödemeler ve noter harçları çıktı.", "Final payments and notary fees arose for the charter."],
      ],
    ],
    "Zanaatkâr": [
      [
        ["t", "Tezgâh için demir ve kayış fiyatları arttı.", "Iron and belting for the loom have risen in price."],
        ["z", "Tezgâhın mekik düzeneği iplikleri koparıyor.", "The loom's shuttle mechanism keeps snapping the threads."],
        ["d", "Fabrikatörler yeni tezgâhın fiyatını yüksek buluyor.", "Mill owners find the new loom too expensive."],
      ],
      [
        ["r", "Patent dairesi başvuruda ek harç ve kanıt istiyor.", "The patent office asks for extra fees and evidence."],
        ["k", "Rakip bir atölye benzer bir alet için başvuru yapmış.", "A rival workshop has applied for a similar tool."],
        ["d", "Ustalar alete pek ilgi göstermiyor.", "Craftsmen show little interest in the tool."],
      ],
      [
        ["f", "Yatırımcılar atölyeyi kurmak için ek teminat istiyor.", "Investors ask extra security to set up the works."],
        ["z", "Kazan denemede patladı; atölyede hasar var.", "A boiler burst during a trial; the works are damaged."],
        ["d", "Fabrikatörler makineleri almadan önce uzun denemeler istiyor.", "Mill owners want long trials before buying the engines."],
      ],
      [
        ["t", "Çelik ve dökme demir tedarikçileri fiyatı yükseltti.", "Steel and cast-iron suppliers have raised their prices."],
        ["e", "Usta işçiler grev tehdidiyle zam istiyor.", "Skilled workers demand raises under threat of strike."],
        ["i", "Demiryolu müfettişi teslim edilen parçaları titizce denetliyor.", "The railway inspector scrutinises the delivered parts."],
      ],
    ],
    "Din Adamı": [
      [
        ["f", "Bağışlar pazar okulunun kitap ve sıra masrafına yetmiyor.", "Donations fall short of the cost of books and benches for the Sunday school."],
        null,
        ["i", "Fabrika sahibi çocukları pazar günü de çalıştırmak istiyor.", "The mill owner wants the children to work on Sundays too."],
      ],
      [
        ["t", "Tuğla ve kereste fiyatı arttı.", "Brick and timber prices have risen."],
        null,
        ["z", "Çatıda sızıntı çıktı; binanın bitişi gecikiyor.", "The roof leaks; completion of the building is delayed."],
      ],
      [
        ["f", "Misyon derneği bağış toplamakta zorlanıyor.", "The mission society struggles to raise funds."],
        ["s", "Sömürgede sarı humma çıktı; misyon çalışanları hastalanıyor.", "Yellow fever has broken out in the colony; mission staff fall ill."],
        ["i", "Sömürge valisi misyon okulunun müfredatına karışmak istiyor.", "The colonial governor wants to interfere in the mission school's curriculum."],
      ],
      [
        ["f", "Kampanya için duyuru ve afiş masrafı bağışları aştı.", "Notice and poster costs for the campaign exceed the donations."],
        ["e", "Gönüllüler yoruldu; bir kısmı bırakmak istiyor.", "Volunteers are weary and some want to quit."],
        ["i", "Belediye kampanyanın yardım dağıtımını denetlemek istiyor.", "The municipality wants to oversee the campaign's aid distribution."],
      ],
    ],
  },

  // ── Fransa ──
  "Sanayi Devrimi|Fransa": {
    "Tüccar": [
      [
        ["t", "Lyon'da ham ipek fiyatı yükseldi.", "Raw silk prices have risen in Lyon."],
        ["z", "Demiryolu hattında kaza oldu; vagonlar bekliyor.", "An accident on the railway line leaves wagons waiting."],
        ["d", "Paris mağazaları ipeğe düşük fiyat öneriyor.", "Paris shops offer low prices for the silk."],
      ],
      [
        ["r", "Pasaj yönetimi kira ve ruhsat harcını artırdı.", "The arcade's management raised rent and licence fees."],
        ["k", "Karşı dükkân müşteri çekmek için indirim yapıyor.", "The shop opposite is cutting prices to draw customers."],
        ["d", "Moda değişti; vitrindeki mallar pek ilgi görmüyor.", "Fashion has changed; the window goods draw little interest."],
      ],
      [
        ["f", "Banka uzun sefer için teminatı artırdı.", "The bank raised its security for the long voyage."],
        ["v", "Kızıldeniz'de sıcak ve kum fırtınası seferi yavaşlatıyor.", "Heat and sandstorms on the Red Sea slow the voyage."],
        ["r", "Doğu limanlarında karantina ve gümrük kuralları sertleşti.", "Quarantine and customs rules tightened at Eastern ports."],
      ],
      [
        ["i", "Bakanlık görevlileri imtiyaz için nüfuzlu bir kefil istiyor.", "Ministry officials want an influential sponsor for the concession."],
        ["k", "Rakip bir şirket imtiyaz için siyasi nüfuz kullanıyor.", "A rival company uses political influence for the concession."],
        ["w", "Sömürgede isyan çıktı; hattın güvenliği tehlikede.", "A revolt in the colony endangers the route's safety."],
      ],
    ],
    "Zanaatkâr": [
      [
        ["t", "Kumaş ve süs eşyası fiyatı arttı.", "Fabric and trimmings prices rose."],
        ["e", "Terzi kalfalar mesai ücreti istiyor.", "The journeymen tailors ask for overtime pay."],
        ["d", "Mağaza sahipleri yeni modeli tutmuyor.", "Shopkeepers are not taking to the new model."],
      ],
      [
        ["r", "Patent bürosu kimyasal formül için ek belge istiyor.", "The patent bureau wants extra documents for the chemical formula."],
        ["z", "Boya kazanı yanlış karıştı; bir parti kumaş zarar gördü.", "The dye vat was mixed wrongly; a batch of cloth was spoiled."],
        ["k", "Rakip bir boya fabrikası benzer bir ürün çıkardı.", "A rival dye works launched a similar product."],
      ],
      [
        ["f", "Fuar komitesi katılım ücretini artırdı.", "The fair committee raised the participation fee."],
        ["z", "Eserin mekanizması denemede bozuldu.", "The piece's mechanism failed during a test."],
        ["i", "Fuar jürisi eseri inceleyecek: ün ya da hüsran.", "The fair jury will examine the piece: fame or failure."],
      ],
      [
        ["f", "Makine alımı için bankalar yüksek faiz istiyor.", "Banks ask high interest for the machine purchase."],
        ["e", "Makine başındaki işçiler tehlikeli çalışma yüzünden zam istiyor.", "Machine hands ask for raises over dangerous work."],
        ["k", "Küçük atölyeler yeni üretim biçimini tehdit olarak görüyor.", "Small workshops see the new production method as a threat."],
      ],
    ],
    "Din Adamı": [
      [
        ["f", "Cemiyet için bağış toplamak güçleşti.", "Gathering alms for the society has become harder."],
        null,
        ["i", "Belediye yardım ocağının dağıtımını denetlemek istiyor.", "The municipality wants to oversee the relief kitchen's distribution."],
      ],
      [
        ["t", "Kereste ve çatı kiremidi fiyatı arttı.", "Timber and roof-tile prices have risen."],
        null,
        ["z", "Kilise çatısında yeni bir çökme tehlikesi görüldü.", "A new danger of collapse appears in the church roof."],
      ],
      [
        ["f", "Hac merkezi için vakıf geliri tahmini tutmadı.", "Revenue for the shrine fell short of estimates."],
        ["s", "Hastanede bulaşıcı hastalık yayıldı.", "A contagious disease has spread in the hospital."],
        ["i", "Piskoposluk hastane yönetiminde söz sahibi olmak istiyor.", "The bishopric wants a say in the hospital's management."],
      ],
      [
        ["f", "Demiryolu şirketi tren kirası için peşin ödeme istiyor.", "The railway company demands up-front payment for the train hire."],
        ["z", "Hac treninde arıza çıktı; hacılar yolda kaldı.", "A breakdown strands pilgrims on the pilgrim train."],
        ["d", "Mevsim sonunda bağışlar beklenenden az.", "Donations at season's end fall below expectations."],
      ],
    ],
  },

  // ── Osmanlı ──
  "Sanayi Devrimi|Osmanlı": {
    "Tüccar": [
      [
        ["t", "Hasattan sonra incir ve üzüm fiyatı yükseldi.", "Fig and raisin prices rose after the harvest."],
        ["v", "Marmara'da lodos tekneleri limanda tutuyor.", "A southerly gale keeps the boats in port on the Marmara."],
        ["r", "İskele memurları yeni bir harç yazdı.", "Pier officials have written a new levy."],
      ],
      [
        ["r", "Liman müdürlüğü kantar hakkı için ek bedel istiyor.", "The harbour directorate asks an extra price for the weighing right."],
        ["k", "Komşu kantar sahibi müşterileri yanına çekiyor.", "The neighbouring weigh-house owner is drawing off customers."],
        ["d", "Bu sezon gemi trafiği düştü.", "Ship traffic fell this season."],
      ],
      [
        ["f", "İhracat için sarraflar yüksek faizli avans istiyor.", "Bankers ask high interest on the export advance."],
        ["v", "Akdeniz'de fırtına gemiyi savuruyor.", "A storm batters the ship in the Mediterranean."],
        ["d", "Avrupa limanlarında tütün ve halı fiyatları düştü.", "Tobacco and carpet prices fell in the European ports."],
      ],
      [
        ["i", "Divan görevlileri berat için hediye ve komisyon istiyor.", "Divan officials expect gifts and commissions for the berat."],
        ["k", "Rakip bir tüccar yabancı konsolosun desteğini alıyor.", "A rival merchant wins the support of a foreign consul."],
        ["r", "Berat mühürlenirken ek harç ve defter masrafı çıktı.", "Extra fees and ledger charges arose as the berat was sealed."],
      ],
    ],
    "Zanaatkâr": [
      [
        ["t", "Yerli yün fiyatı arttı.", "Local wool prices have risen."],
        ["z", "Dokuma tezgâhı arıza yaptı; üretim durdu.", "The loom broke down; production stopped."],
        ["k", "Çarşıda ithal İngiliz kumaşı ucuza satılıyor.", "Imported English cloth sells cheap in the bazaar."],
      ],
      [
        ["e", "Usta dokumacı yeni usulü öğretmek için ek ücret istiyor.", "The master weaver asks extra pay to teach the new method."],
        ["z", "Tezgâhta iplik düzeni bozuldu.", "The thread arrangement on the loom went wrong."],
        ["i", "Esnaf loncası yeni usulü adetlere aykırı buluyor.", "The guild finds the new method against custom."],
      ],
      [
        ["f", "İthal makineler için banka ve sarraf teminatı yükseldi.", "Bank and banker security for imported machines has risen."],
        ["z", "Makine gümrükte beklerken bir parça kayboldu.", "A part went missing while the machine waited at customs."],
        ["d", "Pazar yeni üretime temkinli; ürünler yavaş satılıyor.", "The market is wary of the new production; goods sell slowly."],
      ],
      [
        ["t", "Ordu siparişi duyulunca yün ve boya fiyatları arttı.", "Wool and dye prices rose when the army order was announced."],
        ["w", "Savaş hazırlığı yüzünden teslim tarihi öne çekildi.", "War preparations moved the delivery date forward."],
        ["i", "Ordu müfettişi kumaşta kusur arıyor.", "The army inspector hunts for flaws in the cloth."],
      ],
    ],
    "Din Adamı": [
      [
        ["t", "Aşevi için buğday ve odun fiyatları yükseldi.", "Wheat and firewood prices for the soup kitchen have risen."],
        null,
        ["k", "Komşu mahallenin zaviyesi dervişleri kendine çekiyor.", "The neighbouring quarter's lodge is drawing the dervishes away."],
      ],
      [
        ["f", "Bağışlar mektebin hoca maaşı ve kitap masrafına yetmiyor.", "Donations don't cover the teacher's pay and books for the school."],
        null,
        ["d", "Bazı aileler çocuklarını mektebe göndermeye çekiniyor.", "Some families hesitate to send their children to the school."],
      ],
      [
        ["f", "Hacıların yol parası ve vakıf kuruluş masrafı toplanamadı.", "Funds for the pilgrims' road and the endowment's founding could not be raised."],
        ["h", "Çölde Bedevi kabileler yolu tutmuş, geçiş parası istiyor.", "Bedouin tribes hold the desert road and demand toll."],
        ["s", "Kafilede kolera çıktı; karantina tehlikesi var.", "Cholera has broken out in the caravan; there is a danger of quarantine."],
      ],
      [
        ["f", "Vakfa söz verilen gayrimenkul gelirleri gecikiyor.", "Promised property revenue for the endowment is delayed."],
        ["e", "Müderris ve işçi kadrosu maaş zammı istiyor.", "Teachers and workers ask for pay raises."],
        ["i", "Şeyhülislamlık müfredatı denetlemek istiyor.", "The office of the Şeyhülislam wants to oversee the curriculum."],
      ],
    ],
  },

  // ── Rusya ──
  "Sanayi Devrimi|Rusya": {
    "Tüccar": [
      [
        ["t", "Sezon sonunda tahıl ve kereste fiyatı arttı.", "Grain and timber prices rose at season's end."],
        ["v", "Volga'da buz geç çözüldü; seferler gecikiyor.", "The Volga ice thawed late; sailings are delayed."],
        ["r", "Her iskelede memurlar ayrı harç istiyor.", "Officials at every landing demand their own fees."],
      ],
      [
        ["r", "Panayır yönetimi tezgâh kirasını artırdı.", "The fair's management raised the stall rent."],
        ["z", "Tezgâh çatısı kar yükü altında çöktü.", "The stall roof collapsed under snow."],
        ["d", "Panayıra gelen alıcılar bu yıl temkinli.", "Buyers at the fair are cautious this year."],
      ],
      [
        ["f", "Sefer için sarraflar yüksek faizli avans öneriyor.", "Bankers offer an advance at high interest for the expedition."],
        ["v", "Sibirya'da kar ve tipi kafileyi yolda tutuyor.", "Snow and blizzards hold the caravan on the road in Siberia."],
        ["h", "Dönüşte yol haydutları kürk yüklü kızakları kolluyor.", "On the return, road bandits lie in wait for sleds laden with fur."],
      ],
      [
        ["r", "Demiryolu idaresi posta arsası için yüksek kira istiyor.", "The railway administration asks high rent for the post's plot."],
        ["k", "Rakip bir tüccar aynı hatta yer kapmaya çalışıyor.", "A rival merchant tries to grab a spot on the same line."],
        ["d", "Hat boyundaki müşteri sayısı beklenenden az.", "Customers along the line are fewer than expected."],
      ],
    ],
    "Zanaatkâr": [
      [
        ["t", "Bakır ve kömür fiyatları yükseldi.", "Copper and coal prices have risen."],
        ["z", "Lehim yerinden sızıntı çıktı; bir parti semaver ziyan oldu.", "A soldered seam leaks; a batch of samovars is ruined."],
        ["k", "Çarşıda ucuz fabrika semaverleri rekabet ediyor.", "Cheap factory samovars compete in the market."],
      ],
      [
        ["e", "Usta dökümcü yeni usulü öğretmek için ek ücret istiyor.", "The master caster asks extra pay to teach the new method."],
        ["z", "Kalıp çatladı; döküm sırasında maden sızdı.", "A mould cracked; metal spilled during the casting."],
        ["r", "Maden müfettişi yeni usul için ruhsat istiyor.", "The mining inspector asks a licence for the new method."],
      ],
      [
        ["t", "Demir ve çelik tedarikçileri fiyatı yükseltti.", "Iron and steel suppliers have raised prices."],
        ["e", "İşçiler uzun vardiyalar yüzünden zam istiyor.", "Workers ask for raises over long shifts."],
        ["i", "Demiryolu komisyonu teslim edilen parçaları denetliyor.", "The railway commission inspects the delivered parts."],
      ],
      [
        ["f", "Ocak için sermaye ve ekipman masrafı hesabın üzerine çıktı.", "Capital and equipment costs for the ironworks exceed your reckoning."],
        ["v", "Ural kışı sert; nakliye yolları kapandı.", "The Ural winter is harsh; transport roads are closed."],
        ["d", "Demir fiyatı düştü; yeni siparişler azaldı.", "Iron prices fell; new orders dwindled."],
      ],
    ],
    "Din Adamı": [
      [
        ["f", "Hasat kötü olduğu için köylülerin bağışı az.", "The villagers' alms are small because the harvest was poor."],
        null,
        ["i", "Yerel toprak sahibi kilise arsasına itiraz ediyor.", "The local landowner objects to the church's plot."],
      ],
      [
        ["t", "Çan dökümü için bronz bulmak zor.", "Bronze for casting the bell is hard to find."],
        null,
        ["z", "Kule temelinde çatlak görüldü.", "A crack appeared in the tower's foundation."],
      ],
      [
        ["f", "Uzun yol ve erzak masrafı misyon bağışlarını aştı.", "The cost of the long road and provisions exceeds the mission's alms."],
        ["v", "Sibirya kışı misyon kafilesini yolda tutuyor.", "A Siberian winter holds the mission party on the road."],
        ["i", "Yerel idare manastırın kuruluşuna şüpheyle bakıyor.", "The local administration eyes the monastery's founding with suspicion."],
      ],
      [
        ["f", "Hacılara yol parası ve erzak toplanamadı.", "Road money and provisions for the pilgrims could not be raised."],
        ["h", "Orman yollarında haydutlar hacıları soyuyor.", "Bandits rob pilgrims on the forest roads."],
        ["s", "Kafilede tifüs çıktı; dönüş yolu tehlikede.", "Typhus broke out among the pilgrims; the return is in danger."],
      ],
    ],
  },
};
