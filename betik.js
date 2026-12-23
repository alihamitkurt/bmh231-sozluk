const aramaKutusu = document.querySelector("#kavram-ara");
const haftaFiltreleri = document.querySelector(".hafta-filtreleri");
const kartListesi = document.querySelector("main.kart-listesi");
const temaBtn = document.querySelector("#tema-btn");

let tumKavramlar = [];
let seciliHafta = "Tümü";
let aramaMetni = "";

function trKucuk(metin) {
  return String(metin || "").toLocaleLowerCase("tr");
}

function durumMetniAyarla(mesaj, hataMi = false) {
  let durumElemani = document.querySelector("#durum-metni");

  if (!durumElemani) {
    durumElemani = document.createElement("p");
    durumElemani.id = "durum-metni";
    kartListesi.prepend(durumElemani);
  }

  durumElemani.textContent = mesaj;
  durumElemani.className = hataMi ? "hata-kutusu" : "durum-metni";
}

function kartOlustur(kavram) {
  const article = document.createElement("article");
  article.className = "kart";

  const h2 = document.createElement("h2");
  h2.textContent = kavram.terim;

  if (kavram.ingilizce) {
    const spanIng = document.createElement("span");
    spanIng.className = "ingilizce";
    spanIng.textContent = kavram.ingilizce;
    h2.appendChild(spanIng);
  }

  const etiket = document.createElement("p");
  etiket.className = "etiket";
  etiket.textContent = `Hafta ${kavram.hafta}`;

  const tanim = document.createElement("p");
  tanim.textContent = kavram.tanim;

  article.append(h2, etiket, tanim);

  if (kavram.ornek) {
    const ornek = document.createElement("p");
    ornek.className = "ornek";

    const ornekEtiket = document.createElement("strong");
    ornekEtiket.textContent = "Örnek: ";

    ornek.append(ornekEtiket, document.createTextNode(kavram.ornek));
    article.appendChild(ornek);
  }

  return article;
}

function kartlariCiz(liste) {
  kartListesi.textContent = "";

  if (!Array.isArray(liste) || liste.length === 0) {
    durumMetniAyarla("Aramanıza uygun kavram yok.");
    return;
  }

  durumMetniAyarla(`${liste.length} kavram gösteriliyor`);

  const parca = document.createDocumentFragment();
  for (const kavram of liste) {
    parca.appendChild(kartOlustur(kavram));
  }
  kartListesi.appendChild(parca);
}

function filtreleVeCiz() {
  const aranan = trKucuk(aramaMetni).trim();

  const suzulmus = tumKavramlar.filter((kavram) => {
    const haftaUygun =
      seciliHafta === "Tümü" || String(kavram.hafta) === String(seciliHafta);

    if (!haftaUygun) return false;
    if (!aranan) return true;

    const terim = trKucuk(kavram.terim);
    const ingilizce = trKucuk(kavram.ingilizce || "");
    const tanim = trKucuk(kavram.tanim);
    const ornek = trKucuk(kavram.ornek || "");

    return (
      terim.includes(aranan) ||
      ingilizce.includes(aranan) ||
      tanim.includes(aranan) ||
      ornek.includes(aranan)
    );
  });

  kartlariCiz(suzulmus);
}

async function kavramlariYukle() {
  kartListesi.textContent = "";
  durumMetniAyarla("Kavramlar yükleniyor...");

  try {
    const yanit = await fetch("kavramlar.json");
    if (!yanit.ok) {
      throw new Error(`HTTP ${yanit.status}`);
    }

    const veri = await yanit.json();
    if (!Array.isArray(veri)) {
      throw new Error("JSON verisi dizi formatında değil.");
    }

    tumKavramlar = veri;
    filtreleVeCiz();
  } catch (hata) {
    kartListesi.textContent = "";
    durumMetniAyarla(
      `Kavramlar yüklenirken hata oluştu (${hata.message}). Sayfayı yenileyin veya Live Server ile açın.`,
      true
    );
  }
}

aramaKutusu.addEventListener("input", (olay) => {
  aramaMetni = olay.target.value;
  filtreleVeCiz();
});

haftaFiltreleri.addEventListener("click", (olay) => {
  const dugme = olay.target.closest("button");
  if (!dugme) return;

  const deger = dugme.dataset.hafta || dugme.textContent.replace("Hafta", "").trim();
  seciliHafta = deger === "" ? "Tümü" : deger;

  haftaFiltreleri.querySelectorAll("button").forEach((btn) => {
    btn.classList.toggle("secili", btn === dugme);
  });

  filtreleVeCiz();
});

temaBtn.addEventListener("click", () => {
  const koyuAktif = document.body.classList.toggle("koyu-tema");
  temaBtn.setAttribute("aria-pressed", String(koyuAktif));
  temaBtn.textContent = koyuAktif ? "Açık Tema" : "Koyu Tema";
});

kavramlariYukle();
