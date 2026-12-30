'use strict';

// Historically sourced Turkish translations of documented passages by Napoleon Bonaparte.
// Every entry has [text, source, date] where `source` is a human-readable bibliographic
// citation and `date` is the verified historical date (or '' when the exact date is unknown).
// Sources consulted:
// - Correspondance de Napoléon Ier (32 vols., Imprimerie Impériale, 1858–1870)
// - E. de Las Cases, Mémorial de Sainte-Hélène (1823)
// - G. Gourgaud, Journal de Sainte-Hélène (1815–1818)
// - B. E. O'Meara, Napoleon in Exile (1822)
// - A. C. Thibaudeau, Bonaparte and the Consulate (1827 / trans. 1908)
// - Comte Miot de Mélito, Mémoires (1858 / trans. 1881)
// - A. de Caulaincourt, Mémoires (1933)
// - L. A. F. de Bourrienne, Mémoires sur Napoléon (1829–1831)
// - Abbé de Pradt, Histoire de l'Ambassade dans le Grand Duché de Varsovie (1815)
// - The Officer's Manual: Napoleon's Maxims of War (ed. Burnod, 1827 / Richmond, 1862)
// - Cte A. G. de Liancourt, Political Aphorisms, Moral and Philosophical Thoughts (1848)
// - J. Bertaut (ed.), Napoleon in His Own Words (1916)
const Study = (() => {
  const lines = [
    // --- Tarihli Birincil Kaynaklar (Mektuplar, Bildiriler, Günlükler ve Anılar) ---
    ['Daha yapacak çok iş var. Çalışmayı asla bırakmayacağım.', 'A. C. Thibaudeau, Bonaparte and the Consulate, s. 119–120', '1802'],
    ['Gerçek fetihler, geride hiç pişmanlık bırakmayan tek fetihler, cehalete karşı kazanılanlardır.', 'Institut de France Başkanı Camus’ye mektup · Correspondance, Cilt III, s. 465', '26 Aralık 1797'],
    ['Evet, çalışmak gerekir; çünkü çalışma, zamanın tırpanıdır.', 'HMS Bellerophon · E. de Las Cases, Mémorial de Sainte-Hélène, Cilt I', '2 Ağustos 1815'],
    ['Bana “Bu mümkün değil” diye yazıyorsun; bu söz Fransızca değildir.', 'General Lemarois’ya mektup · Correspondance de Napoléon Ier, Cilt XXV, No. 20256', '9 Temmuz 1813'],
    ['Savaşta işin dörtte üçü manevi güç ve karakterdir; maddi kuvvet dengesi yalnızca kalan dörtte birdir.', 'İspanya İşleri Gözlemleri · Correspondance de Napoléon Ier, Cilt XVII, No. 14276', '27 Ağustos 1808'],
    ['Dünyayı hayal gücü yönetir.', 'E. de Las Cases, Mémorial de Sainte-Hélène, Cilt I, Böl. 2, s. 101–103', '7 Ocak 1816'],
    ['Büyük olayların hepsi pamuk ipliğine bağlıdır; yetenekli insan hiçbir fırsatı ihmal etmez.', 'Dışişleri Bakanı Talleyrand’a mektup · Correspondance, Cilt III, s. 342', '26 Eylül 1797'],
    ['Gece saat iki cesaretine pek nadir rastladım; yani en beklenmedik anda yargı ve karar berraklığını koruyan hazırlıksız cesarete.', 'E. de Las Cases, Mémorial de Sainte-Hélène, Cilt I, Böl. 2, s. 10', '4–5 Aralık 1815'],
    ['Ölüm hiçbir şeydir; fakat yenik ve şerefsiz yaşamak her gün ölmektir.', 'General Lauriston’a mektup · Correspondance de Napoléon Ier, Cilt X, No. 8209', '12 Aralık 1804'],
    ['Üç şeyi asla unutma: kuvvetlerini bir arada tutmak, durmadan etkin olmak ve onurla mücadele etmeye kesin karar vermek.', 'General Lauriston’a mektup · Correspondance de Napoléon Ier, Cilt X, No. 8209', '12 Aralık 1804'],
    ['Dünyada yalnızca iki güç vardır: kılıç ve zihin. Uzun vadede kılıç daima zihne yenilir.', 'Louis de Fontanes ile sohbet (1838 basımı)', '19 Eylül 1808'],
    ['Uluslar için en onurlu ve en yararlı uğraş, insan düşüncesinin ufkunu genişletmeye katkıda bulunmaktır.', 'Institut de France Başkanı Camus’ye mektup · Correspondance, Cilt III, s. 465', '26 Aralık 1797'],
    ['Bize bunca sırrı açan ve önyargıları yıkan bilimler daha büyük hizmetler sunacaktır; bilginleri sevmeli ve bilimleri korumalıyız.', 'Direktuvar’a mektup · J.-O. Boudon, La campagne d’Égypte, s. 111', '18 Ekim 1797'],
    ['Matematiğin ilerlemesi ve yetkinleşmesi, devletin refahıyla yakından bağlantılıdır.', 'Pierre-Simon Laplace’a mektup · C. B. Boyer, A History of Mathematics', '1812'],
    ['Benim ilkem her zaman doğuştan ayrıcalık veya servet farkı gözetmeden yolun yeteneklere açık olmasıydı.', 'Barry E. O’Meara, Napoleon in Exile, Cilt I, s. 249', '3 Mart 1817'],
    ['Dehâ sahibi insanlar, çağlarını aydınlatmak için yanmaya yazgılı göktaşlarıdır.', 'Discours de Lyon (Lyon Akademisi Söylevi)', '1791'],
    ['Her şey bana başaracağımı söylüyor.', 'Joseph Fesch’e mektup · D. A. Bingham, Letters and Despatches, Cilt I, s. 24', 'Haziran 1791'],
    ['Bugüne dek yaptıklarım hiçbir şey değil; yürümem gereken yolun henüz başındayım.', 'Kont Miot de Mélito, Mémoires, Cilt II, s. 94', '1797'],
    ['Askerler, şu piramitlerin tepesinden kırk yüzyıl size bakıyor.', 'Piramitler öncesi hitap · Correspondance de Napoléon Ier, No. 2816', '21 Temmuz 1798'],
    ['Askerler, sizden memnunum! “Austerlitz Muharebesi’ndeydim” demeniz, “İşte cesur bir adam” denmesi için yetecektir.', 'Austerlitz sonrası bildiri · Correspondance de Napoléon Ier, Cilt XI, No. 9537', '3 Aralık 1805'],
    ['Manş Denizi yalnızca bir hendektir; denemeye cesaret eden çıktığı anda aşılacaktır.', 'Konsül Cambacérès’ye mektup · Oxford Dictionary of Quotations', '16 Kasım 1803'],
    ['Uzun bir ortak deneyim, emek ve çaba zincirinin ürünü olmayan hiçbir düzen kök salamaz.', 'J. C. Herold, The Mind of Napoleon (1955)', '1803'],
    ['Savaş sanatı yalnızca riskten kaçınma sanatı olsaydı, zafer sıradan zihinlerin avı olurdu. Tüm hesapları yaptım; gerisini kader getirsin.', '1813 Seferi başlangıcı · J. C. Herold, The Mind of Napoleon (1955), s. 45', '1813'],
    ['Yüce olanla gülünç olan arasında yalnızca bir adım vardır.', 'Varşova’da Abbé de Pradt’a · Histoire de l’Ambassade à Varsovie (1815), s. 214', '10 Aralık 1812'],
    ['Ben hareketin ortasında yaşarım; ne kadar zorlanırsam o kadar iyi olurum.', 'Varşova’da Abbé de Pradt’a · Histoire de l’Ambassade à Varsovie (1815)', '10 Aralık 1812'],
    ['Olayları kendi sistemime zorla uyduracak kadar budala değildim; aksine sistemimi öngörülemeyen olayların akışına göre şekillendirdim.', 'E. de Las Cases, Mémorial de Sainte-Hélène, Cilt IV, s. 133', '11 Kasım 1816'],
    ['Tarihin gerçeği çoğu zaman üzerinde uzlaşılmış bir anlatıdır; bu yüzden olgularla niyetleri birbirinden ayırmak gerekir.', 'E. de Las Cases, Mémorial de Sainte-Hélène, Cilt IV, s. 251', '20 Kasım 1816'],
    ['Altmış muharebe yaptım ve en başta bilmediğim hiçbir şey öğrenmedim.', 'General G. Gourgaud, Journal de Sainte-Hélène', '25 Aralık 1817'],
    ['Sıradan insanlar tükendi, demirden olanlar esir düştü; yanımda yalnızca tunçtan insanlar geri döndü.', 'Albay Combe, Mémoires (1853), s. 184', '1812'],
    ['Benimle diğer hükümdarlar arasındaki tek fark şudur: Zorluklar onları durdurur; oysa amaç büyük ve soyluysa ben zorlukları aşmayı severim.', 'Armand de Caulaincourt, Mémoires, Cilt II (1933), s. 217', '1812'],
    ['Eğitim geleceğin güvencesidir; barışta ilk ilgileneceğim iş o olacaktır.', 'Armand de Caulaincourt, Mémoires, Cilt II (1933), s. 281–282', '1812'],
    ['İşte Austerlitz güneşi!', 'Borodino öncesi orduya hitap · Œuvres de Napoléon, Cilt V, s. 42', '7 Eylül 1812'],
    ['İşkenceyle sorgulamanın hiçbir yararlı sonuç vermediği her zaman görülmüştür.', 'General Berthier’ye mektup · Correspondance de Napoléon Ier, Cilt V, No. 3605', '11 Kasım 1798'],
    ['Tüm güzel sanatlar içinde tutkular üzerinde en büyük etkiyi bırakan müziktir.', 'Paris Konservatuvarı Müfettişlerine mektup · Correspondance de Napoléon Ier', '26 Temmuz 1797'],
    ['Beni istedikleri gibi çağırsınlar; benim ben olmamı engelleyemezler.', 'E. de Las Cases, Mémorial de Sainte-Hélène, Cilt I, s. 45', '1815–1816'],
    ['Talihten, verebileceğinden fazlasını asla istememek gerekir.', 'General G. Gourgaud, Talks of Napoleon at St. Helena (1904), s. 213', '1815–1818'],
    ['Bütün talihimi ve yaptığım bütün iyilikleri anneme borçluyum.', 'Sainte-Hélène sözleri · M. Vergé-Franceschi, Napoléon, une enfance corse, s. 10', '1815–1821'],
    ['Her işi ciddiyetle zorlaştırırsan, gerçekten zor olan şeyler daha kolay görünür.', 'Armand de Caulaincourt, With Napoleon in Russia (1933)', '1812'],

    // --- Napolyon’un Savaş Özdeyişleri (Maximes de guerre / The Officer's Manual, 1862) ---
    ['Bir plan koşullara göre sonsuz biçimde değiştirilebilir; sefer planı kurarken düşmanın yapabileceği her şeyi önceden öngörmek gerekir.', 'Napolyon’un Savaş Özdeyişleri (The Officer’s Manual, 1862), Özdeyiş II', ''],
    ['Her savaşın belirli bir amacı olmalı ve aşılacak engellerle orantılı kuvvetlerle yürütülmelidir.', 'Napolyon’un Savaş Özdeyişleri (The Officer’s Manual, 1862), Özdeyiş V', ''],
    ['İlerlemeye geçmeden önce derinlemesine düşün; ama bir kez taarruza geçince sonuna kadar sürdür.', 'Napolyon’un Savaş Özdeyişleri (The Officer’s Manual, 1862), Özdeyiş VI', ''],
    ['Bir ordu gece gündüz her an, gücünün yettiği en büyük direnci göstermeye hazır olmalıdır.', 'Napolyon’un Savaş Özdeyişleri (The Officer’s Manual, 1862), Özdeyiş VII', ''],
    ['Bir başkomutan günde birkaç kez kendine şunu sormalıdır: Düşman şimdi önümde, sağımda ya da solumda belirse ne yaparım?', 'Napolyon’un Savaş Özdeyişleri (The Officer’s Manual, 1862), Özdeyiş VIII', ''],
    ['Bir ordunun gücü, mekanikteki güç gibi kütlenin hızla çarpımıyla ölçülür; hızlı yürüyüş morali yükseltir.', 'Napolyon’un Savaş Özdeyişleri (The Officer’s Manual, 1862), Özdeyiş IX', ''],
    ['Sayıca zayıfsan eksikliği hareket hızıyla, manevra ustalığıyla ve mevzi seçimiyle kapat; böyle anlarda moral çok iş görür.', 'Napolyon’un Savaş Özdeyişleri (The Officer’s Manual, 1862), Özdeyiş X', ''],
    ['Birbirinden kopuk ve iletişimsiz hatlarla hareket etmek, daima yeni bir hatayı doğuran ilk hatadır.', 'Napolyon’un Savaş Özdeyişleri (The Officer’s Manual, 1862), Özdeyiş XI', ''],
    ['Bir ordunun tek bir harekât hattı olmalıdır; bu hat özenle korunmalı ve son çare olmadıkça bırakılmamalıdır.', 'Napolyon’un Savaş Özdeyişleri (The Officer’s Manual, 1862), Özdeyiş XII', ''],
    ['Sancağının altında cesur insanlar bulunduğu sürece asla umutsuzluğa kapılmamalı; zafer böyle kazanılır ve hak edilir.', 'Napolyon’un Savaş Özdeyişleri (The Officer’s Manual, 1862), Özdeyiş XV', ''],
    ['Düşmanın senden yapmanı istediği şeyi, sırf o istediği için asla yapma; cepheden aşmak yerine yandan kuşat.', 'Napolyon’un Savaş Özdeyişleri (The Officer’s Manual, 1862), Özdeyiş XVI', ''],
    ['Sayıca üstün bir güç karşısında doğal mevziler yetmez; her akşam yeniden siper kazarak konumunu sanatla güçlendirmek gerekir.', 'Napolyon’un Savaş Özdeyişleri (The Officer’s Manual, 1862), Özdeyiş XVII', ''],
    ['Muharebeyi göze aldıysan başarı için her olanağı elinde tut; fazladan tek bir tabur bazen günün kaderini belirler.', 'Napolyon’un Savaş Özdeyişleri (The Officer’s Manual, 1862), Özdeyiş XXXI', ''],
    ['Bir komutanda aranan ilk nitelik soğukkanlılıktır; iyi haberle coşmamalı, kötü haberle yılmamalı.', 'Napolyon’un Savaş Özdeyişleri (The Officer’s Manual, 1862), Özdeyiş LXXIII', ''],
    ['En karmaşık manevraları bile az sözle, açık ve sade biçimde anlatabilmek gerekir.', 'Napolyon’un Savaş Özdeyişleri (The Officer’s Manual, 1862), Özdeyiş LXXIV', ''],
    ['Strateji, deneyimle ve büyük komutanların seferlerini inceleyerek öğrenilir.', 'Napolyon’un Savaş Özdeyişleri (The Officer’s Manual, 1862), Özdeyiş LXXVII', ''],
    ['Büyük komutanların seferlerini tekrar tekrar oku; onları örnek al. Büyük bir komutan olmanın tek yolu budur.', 'Napolyon’un Savaş Özdeyişleri (The Officer’s Manual, 1862), Özdeyiş LXXVIII', ''],

    // --- Tarihî Anılar ve Derlemeler (Bourrienne 1829, Liancourt 1848) ---
    ['Asayı hak etmek, ona sahip olmaktan daha onurludur.', 'L. A. F. de Bourrienne, Mémoires sur Napoléon (1829–1831)', ''],
    ['Ölümsüzlük, insanın geride bıraktığı en güzel hatıradır.', 'L. A. F. de Bourrienne, Mémoires sur Napoléon (1829–1831)', ''],
    ['Yenilmekten korkan kişi yenilgiye mahkûmdur.', 'Cte A. G. de Liancourt, Political Aphorisms of Emperor Napoleon (1848), s. 146', ''],
    ['Büyük adam ne kadar büyükse o kadar az inatçıdır; olayları ve koşulları okur.', 'Cte A. G. de Liancourt, Political Aphorisms of Emperor Napoleon (1848), s. 146', ''],
    ['Büyüklük, kalıcı olmadıkça hiçbir şeydir.', 'Cte A. G. de Liancourt, Political Aphorisms of Emperor Napoleon (1848)', ''],
    ['Büyük bir halk öldürülebilir ama yıldırılamaz.', 'Cte A. G. de Liancourt, Political Aphorisms of Emperor Napoleon (1848)', ''],
    ['Kendisinden yaşça büyük olanlara komuta edebilmek için ağırbaşlılık ve ölçü gerekir.', 'Cte A. G. de Liancourt, Political Aphorisms of Emperor Napoleon (1848)', ''],

    // --- J. Bertaut, Napoleon in His Own Words (1916) Derlemesi ---
    ['Sabırsızlık, başarının önünde büyük bir engeldir; her işe aceleyle saldıran olgunlaşmamış meyveden başka bir şey toplayamaz.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. I', ''],
    ['Büyük hedeflere ancak tedbir, bilgelik ve beceriyle ulaşılır; bunlar olmadan hiçbir iş başarılamaz.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. I', ''],
    ['Başarı, dünyanın en ikna edici konuşmacısıdır.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. I', ''],
    ['Hayatımızı planlarken yarın, dünkü fikirlerimize gülebilme hakkını saklı tutmalıyız.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. I', ''],
    ['Güveni yıkmak, yeniden kurmaktan daha kolaydır.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. I', ''],
    ['İnsan, ne kadar yükseleceğini bilmediği zaman en yükseğe çıkar.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. I', ''],
    ['Genellikle insanı biçimlendiren, içinde bulunduğu koşullardır.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. I', ''],
    ['İnsanlar da tablolar gibi, kendilerine uygun bir ışığa ihtiyaç duyar.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. I', ''],
    ['Kalıplar sıradanlık içindir; gerçek yetenek engellenmeden kendi yolunu açar.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. I', ''],
    ['Zaferle düşüş arasında yalnızca bir adım vardır; en ağır işlerde küçük bir ayrıntının sonucu belirlediğini çok gördüm.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. I', ''],
    ['Üstün insan asla başkasının yolunda engel olarak durmaz.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. I', ''],
    ['Sorumluluk ve yetki için yaratılmış insan kişilere değil, işlere ve onların sonuçlarına bakar.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. I', ''],
    ['Hafızası olmayan bir zihin, askersiz bir kale gibidir.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. II', ''],
    ['Övülse de yerilse de üstün insan yoluna devam eder.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. II', ''],
    ['Gerçek kahramanlık, sıkıntıların üstesinden gelmektir.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. II', ''],
    ['İnsanlar genellikle hafızalarını, muhakemelerinden çok daha fazla çalıştırır.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. II', ''],
    ['Beceri olmadan güç olmaz.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. II', ''],
    ['Karar vermekten daha zor bir şey yoktur.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. II', ''],
    ['Sarsılmaz bir bağlılık kadar nadir bir şey yoktur.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. II', ''],
    ['İnsanın yargısı, başarıyla olduğu kadar talihsizliklerle de olgunlaşır.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. II', ''],
    ['Dehayı zorluklar doğurur.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. II', ''],
    ['Atılganlıkla her işe girişilebilir ama her iş başarılamaz.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. II', ''],
    ['Bizi incitenleri bağışladığımızda onların üzerine yükseliriz.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. II', ''],
    ['İnsanın zekâdan sağduyuya varması, sandığından uzun sürer.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. II', ''],
    ['İnsan çoğu zaman yalnızca inanmak istediğine inanır.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. II', ''],
    ['Zaman gereklidir. Arşimet’in bile dünyayı kaldırmak için zamana ihtiyacı vardı.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. II', ''],
    ['Gençlikte boşa geçen her saat, gelecek için göze alınmış bir risktir.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. II', ''],
    ['Özel hayat, bir insanı tanımamıza ışık tutar.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. II', ''],
    ['İnsan hayatta ancak doğanın verdiği yeteneklere hükmederek ya da onları eğitimle kendi içinde yaratarak ve zorluklardan yararlanarak başarıya ulaşır.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. II', ''],
    ['Gerçek karakter, acil ve zor anların sınavından geçerek belli olur.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. II', ''],
    ['Kararlı insanların, yapmak zorunda kaldıkları için başardığı ne çok görünüşte imkânsız iş vardır.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. II', ''],
    ['Elinden gelenin tamamını yapmak insan olmaktır.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. II', ''],
    ['Akılsızın akıllı insana karşı büyük bir avantajı vardır: kendisinden her zaman memnundur.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. II', ''],
    ['Başarıdan önce güven kazanmak, siyasetin en zor işidir.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. IV', ''],
    ['İnsanı hem aylaklık hem de kendine güvensizlik zayıflatır; ikisine birden yakalanan kişi hiçbir şey olamaz.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. IV', ''],
    ['En zor sanat insan seçmek değil, seçilen insanlara ortaya koyabilecekleri en yüksek değeri kazandırmaktır.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. IV', ''],
    ['Çağının fikirlerine öncülük edersen seni taşırlar; gerisinde kalırsan seni sürüklerler.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. IV', ''],
    ['Herkesin çıkarını dinlemek sıradan bir yönetimin, onları önceden görebilmek ise büyük bir yönetimin işaretidir.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. IV', ''],
    ['Bilimde ayrıntılar dünyası hâlâ keşfedilmeyi bekliyor.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. V', ''],
    ['Daha iyisi mümkünken her şeyi eskisi gibi yapmak zorunda değiliz.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. V', ''],
    ['Bir düşünce eseri, onu yaratan zihnin ufku genişledikçe değer kazanır.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. V', ''],
    ['Tecrübe, yönetim işlerinde her şeydir.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. VI', ''],
    ['Kuramda tutarlı görünen yasalar uygulamada sık sık karışıklığa yol açar.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. VI', ''],
    ['Yönetimde, savaştakinden daha fazla karakter gücü gerekir.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. VI', ''],
    ['Cesaret de aşk gibidir; umutla beslenir.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. VIII', ''],
    ['İyi bir komutanın zihni, dürbünün merceği kadar berrak olmalıdır.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. VIII', ''],
    ['Cesaret bir zihin niteliğidir.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. VIII', ''],
    ['Zafer kazandığınızda şaşırmamak için yalnızca yenilgileri düşünmeyin.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. VIII', ''],
    ['Bir yanlışın ardından da bir talihsizliğin ardından da dâhi kendini toparlar.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. VIII', ''],
    ['Bir muharebenin sonucu bir ana, bir düşünceye bağlıdır.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. VIII', ''],
    ['Büyük savaşların sırrı, kuvvetleri doğru zamanda yaymayı ve toplamayı bilmektir.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. VIII', ''],
    ['Bir zaman gelecek, toplar ve süngüler olmadan da zaferler kazanılacak.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. VIII', ''],
    ['En zor anlarda bile sağlıklı düşünmeyi sağlayan cesaret pek enderdir.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. VIII', ''],
    ['Savaşta deha, eyleme dönüşmüş düşüncedir.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. VIII', ''],
    ['Savaşta tek bir fırsat anı vardır; ustalık, o anı yakalayabilmektir.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. VIII', ''],
    ['En iyi asker, savaşmaktan çok yürümeyi bilendir.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. VIII', ''],
    ['Bir askerde en değerli nitelik, yorgunluğa karşı gösterdiği sebatta yatar.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. VIII', ''],
    ['Savaşta gözü peklik, dehanın en ince hesabıdır.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. VIII', ''],
    ['En büyük tehlike anı, zafer anıdır.', 'J. Bertaut, Napoleon in His Own Words (1916), Böl. VIII', '']
  ];
  const facts = [
    'Brienne’de öğrenciyken teneffüslerde kütüphaneye çekilir, Plutarkhos ve Polybios okurdu. (Bourrienne, Mémoires, Cilt I)',
    'Seferde de okuyabilmek için bir kütüphane planladı. Kitap listesini kendi eliyle yazdı. (Bourrienne, Mémoires, Cilt I)',
    'Brienne’de en çok matematiğe zaman ayırdı. Okul arkadaşı Bourrienne ile bu derste ödül aldı. (Bourrienne, Mémoires, Cilt I)'
  ];
  const minute = 60000;
  const minutes = n => Number.isInteger(n) && n>=5 && n<=60;
  const elapsed = (s,now=Date.now()) => Math.min(s.limit,s.spent+(s.since==null ? 0 : Math.max(0,now-s.since)));
  function quote(epoch,now=Date.now()) {
    const ms = Math.max(0,now-epoch);
    const [text,source,date='']=lines[Math.floor(ms/minute)%lines.length];
    return {text,source,date,delay:minute-ms%minute};
  }
  // One ledger for all devices: state.focus lists the sessions of each day. sec is the exact length, m the whole
  // minutes that count for the story and the award, 0 below five minutes. Records from before had no sec.
  const seconds = f => f.sec ?? f.m*60;
  const total = focus => Object.values(focus).flat().reduce((n,f) => n+seconds(f),0);
  // Takes the sessions that only other knows into data and tells whether data changed. state.focusGone names
  // the deleted ones, so no device brings them back. award keeps the daily limit across devices.
  function join(data,other,award,gold) {
    let changed = false;
    const gone = new Set(data.focusGone), known = new Map();
    for (const id of other.focusGone || []) if (!gone.has(id)) {gone.add(id);changed = true;}
    data.focus ??= {};
    for (const f of Object.values(data.focus).flat()) known.set(f.id,f);
    for (const [date,list] of Object.entries(other.focus || {})) for (const f of list) {
      const here = known.get(f.id);
      if (here && !gone.has(f.id) && f.sec>(here.sec ?? -1)) {here.sec = f.sec;changed = true;}
      if (here || gone.has(f.id)) continue;
      const day = data.focus[date] ??= [], due = award(day,f.m);
      day.push({...f,g:Math.min(f.g,due.g),x:Math.min(f.x,due.x)});
      changed = true;
    }
    for (const [date,list] of Object.entries(data.focus)) for (const f of list.filter(f => gone.has(f.id))) {
      // Gold that another device has spent by now stays paid. Only the time goes.
      if (f.g>gold(data)) {
        if (seconds(f)) {f.m = f.sec = 0;changed = true;}
        continue;
      }
      data.focus[date] = data.focus[date].filter(x => x!==f);
      if (!data.focus[date].length) delete data.focus[date];
      changed = true;
    }
    if (gone.size) data.focusGone = [...gone];
    return changed;
  }
  return { minute,minutes,elapsed,quote,count:lines.length,facts,seconds,total,join };
})();
if (typeof module!=='undefined') module.exports=Study;
