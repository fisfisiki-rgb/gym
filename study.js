'use strict';

// Short Turkish translations of passages attributed to Napoleon in historical sources.
// B = J. Bertaut (ed.), Napoleon in His Own Words (1916), chapter numbers below.
//     https://archive.org/details/napoleoninhisown00napo
// M = The Officer's Manual (1862), numbered maxims. https://www.gutenberg.org/ebooks/50750
// The school and camp-library anecdotes are from Bourrienne's memoirs, vol. 1.
//     https://www.gutenberg.org/ebooks/3567
const Study = (() => {
  const lines = [
    ['Daha yapacak çok iş var. Çalışmayı asla bırakmayacağım.', 'Thibaudeau, Bonaparte and the Consulate, s. 119–120'],
    ['Dünyayı hayal gücü yönetir.', 'B II'],
    ['Sabırsızlık, başarının önünde büyük bir engeldir.', 'B I'],
    ['Hafızası olmayan bir zihin, askersiz bir kale gibidir.', 'B II'],
    ['Övülse de yerilse de üstün insan yoluna devam eder.', 'B II'],
    ['Bilimde ayrıntılar dünyası hâlâ keşfedilmeyi bekliyor.', 'B V'],
    ['Gerçek kahramanlık, sıkıntıların üstesinden gelmektir.', 'B II'],
    ['Büyük hedeflere ancak tedbir, bilgelik ve beceriyle ulaşılır.', 'B I'],
    ['Cesaret de aşk gibidir. Umutla beslenir.', 'B VIII'],
    ['Başarı, dünyanın en ikna edici konuşmacısıdır.', 'B I'],
    ['Yürümem gereken yolun henüz başındayım.', 'Miot de Mélito, Mémoires, II, s. 94'],
    ['İnsanlar genellikle hafızalarını, muhakemelerinden çok daha fazla çalıştırır.', 'B II'],
    ['Bir komutanda aranan ilk nitelik soğukkanlılıktır.', 'M LXXIII'],
    ['Beceri olmadan güç olmaz.', 'B II'],
    ['İyi bir komutanın zihni, dürbünün merceği kadar berrak olmalıdır.', 'B VIII'],
    ['Hayatımızı planlarken yarın, dünkü fikirlerimize gülebilme hakkını saklı tutmalıyız.', 'B I'],
    ['Büyük olayların hepsi pamuk ipliğine bağlıdır.', 'Passariano, 26 Eylül 1797, Dışişleri Bakanına mektup'],
    ['Karar vermekten daha zor bir şey yoktur.', 'B II'],
    ['Sarsılmaz bir bağlılık kadar nadir bir şey yoktur.', 'B II'],
    ['İnsanın yargısı, başarıyla olduğu kadar talihsizliklerle de olgunlaşır.', 'B II'],
    ['Güveni yıkmak, yeniden kurmaktan daha kolaydır.', 'B I'],
    ['Büyük insanlar, yanarken dünyayı aydınlatan göktaşları gibidir.', 'B I'],
    ['Muharebeyi göze aldıysan başarı için her olanağı elinde tut.', 'M XXXI'],
    ['Cesaret bir zihin niteliğidir.', 'B VIII'],
    ['Dehayı zorluklar doğurur.', 'B II'],
    ['Zafer kazandığınızda şaşırmamak için yalnızca yenilgileri düşünmeyin.', 'B VIII'],
    ['Bir yanlışın ardından da bir talihsizliğin ardından da dâhi kendini toparlar.', 'B VIII'],
    ['En karmaşık manevraları bile az sözle, açık ve sade biçimde anlatabilmek gerekir.', 'M LXXIV'],
    ['İnsan, ne kadar yükseleceğini bilmediği zaman en yükseğe çıkar.', 'B I'],
    ['İyi haberle coşmamalı, kötü haberle yılmamalı.', 'M LXXIII'],
    ['Bir muharebenin sonucu bir ana, bir düşünceye bağlıdır.', 'B VIII'],
    ['Atılganlıkla her işe girişilebilir ama her iş başarılamaz.', 'B II'],
    ['Bizi incitenleri bağışladığımızda onların üzerine yükseliriz.', 'B II'],
    ['Büyük savaşların sırrı, kuvvetleri doğru zamanda yaymayı ve toplamayı bilmektir.', 'B VIII'],
    ['Genellikle insanı biçimlendiren, içinde bulunduğu koşullardır.', 'B I'],
    ['Bir zaman gelecek, toplar ve süngüler olmadan da zaferler kazanılacak.', 'B VIII'],
    ['Tecrübe, yönetim işlerinde her şeydir.', 'B VI'],
    ['Strateji, deneyimle ve büyük komutanların seferlerini inceleyerek öğrenilir.', 'M LXXVII'],
    ['Bir tabur, bir günün kaderini belirleyebilir.', 'B VIII'],
    ['En zor anlarda bile sağlıklı düşünmeyi sağlayan cesaret pek enderdir.', 'B VIII'],
    ['İnsanın zekâdan sağduyuya varması, sandığından uzun sürer.', 'B II'],
    ['Bir plan koşullara göre sonsuz biçimde değiştirilebilir.', 'M II'],
    ['Savaşta deha, eyleme dönüşmüş düşüncedir.', 'B VIII'],
    ['İnsan çoğu zaman yalnızca inanmak istediğine inanır.', 'B II'],
    ['Zaman gereklidir. Arşimet’in bile dünyayı kaldırmak için zamana ihtiyacı vardı.', 'B II'],
    ['Daha iyisi mümkünken her şeyi eskisi gibi yapmak zorunda değiliz.', 'B V'],
    ['Savaşta tek bir fırsat anı vardır. Ustalık, o anı yakalayabilmektir.', 'B VIII'],
    ['Bir düşünce eseri, onu yaratan zihnin ufku genişledikçe değer kazanır.', 'B V'],
    ['Gençlikte boşa geçen her saat, gelecek için göze alınmış bir risktir.', 'B II'],
    ['Ordu her an, gücünün yettiği en büyük direnci göstermeye hazır olmalıdır.', 'B VIII'],
    ['Özel hayat, bir insanı tanımamıza ışık tutar.', 'B II'],
    ['Başarıdan önce güven kazanmak, siyasetin en zor işidir.', 'B IV'],
    ['En iyi asker, savaşmaktan çok yürümeyi bilendir.', 'B VIII'],
    ['Kuramda tutarlı görünen yasalar uygulamada sık sık karışıklığa yol açar.', 'B VI'],
    ['İnsanlar da tablolar gibi, kendilerine uygun bir ışığa ihtiyaç duyar.', 'B I'],
    ['Her savaşın belirli bir amacı olmalıdır.', 'M V'],
    ['Yönetimde, savaştakinden daha fazla karakter gücü gerekir.', 'B VI'],
    ['Bir askerde en değerli nitelik, yorgunluğa karşı gösterdiği sebatta yatar.', 'B VIII'],
    ['Savaşta gözü peklik, dehanın en ince hesabıdır.', 'B VIII'],
    ['Büyük komutanların seferlerini tekrar tekrar oku. Onları örnek al.', 'M LXXVIII']
  ];
  const facts = [
    'Brienne’de öğrenciyken teneffüslerde kütüphaneye çekilir, Plutarkhos ve Polybios okurdu.',
    'Seferde de okuyabilmek için bir kütüphane planladı. Kitap listesini kendi eliyle yazdı.',
    'Brienne’de en çok matematiğe zaman ayırdı. Okul arkadaşı Bourrienne ile bu derste ödül aldı.'
  ];
  const minute = 60000;
  const minutes = n => Number.isInteger(n) && n>=5 && n<=60;
  const elapsed = (s,now=Date.now()) => Math.min(s.limit,s.spent+(s.since==null ? 0 : Math.max(0,now-s.since)));
  function quote(epoch,now=Date.now()) {
    const ms = Math.max(0,now-epoch);
    const [text,source]=lines[Math.floor(ms/minute)%lines.length];
    return {text,source,delay:minute-ms%minute};
  }
  return { minute,minutes,elapsed,quote,count:lines.length,facts };
})();
if (typeof module!=='undefined') module.exports=Study;
