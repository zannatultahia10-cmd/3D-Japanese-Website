
/* =================================
   JAPANESE VINTAGE JOURNAL
   100 PAGE SYSTEM
================================= */

const TOTAL_PAGES = 100;
const STORAGE_KEY = "japaneseVintageJournal";

let currentSpread = 0;

const leftPage = document.querySelector(".left-page");
const rightPage = document.querySelector(".right-page");

const spreadNumber = document.getElementById("spreadNumber");
const prevButton = document.getElementById("prevPage");
const nextButton = document.getElementById("nextPage");

const saveButton = document.getElementById("saveJournal");
const saveStatus = document.getElementById("saveStatus");

let journalPages = Array(TOTAL_PAGES).fill("");

/* =================================
   LOAD SAVED JOURNAL
================================= */

function loadJournal() {
  try {
    const savedData = localStorage.getItem(STORAGE_KEY);

    if (savedData) {
      const parsedData = JSON.parse(savedData);

      if (Array.isArray(parsedData.pages)) {
        journalPages = Array.from(
          { length: TOTAL_PAGES },
          (_, index) => {
            return typeof parsedData.pages[index] === "string"
              ? parsedData.pages[index]
              : "";
          }
        );
      }
    }
  } catch (error) {
    console.error("Could not load journal:", error);
  }
}

/* =================================
   SAVE JOURNAL
================================= */

function saveJournal() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        pages: journalPages,
        updatedAt: new Date().toISOString()
      })
    );

    if (saveStatus) {
      saveStatus.textContent = "✦ Your journal is saved";
    }

  } catch (error) {
    console.error("Could not save journal:", error);

    if (saveStatus) {
      saveStatus.textContent = "Unable to save. Check browser storage.";
    }
  }
}

/* =================================
   CREATE PAGE CONTENT
================================= */

function createPage(pageIndex, side) {
  const page = document.createElement("article");

  page.className = `book-page ${side}`;

  const pageNumber = String(pageIndex + 1).padStart(3, "0");

  page.innerHTML = `
    <div class="page-top">
      <span>私の日記</span>
      <span class="page-number">${pageNumber}</span>
    </div>

    <div class="page-content">
      <h2>${pageIndex === 0 ? "A little about me" : "Dear Diary..."}</h2>

      <textarea
        class="journal-input"
        data-page="${pageIndex}"
        placeholder="Write your thoughts here..."
        aria-label="Write on page ${pageIndex + 1}"
      ></textarea>
    </div>

    <div class="page-bottom">
      <span>✿ &nbsp; 私の物語</span>
    </div>
  `;

  const textarea = page.querySelector("textarea");

  textarea.value = journalPages[pageIndex];

  textarea.addEventListener("input", () => {
    journalPages[pageIndex] = textarea.value;

    if (saveStatus) {
      saveStatus.textContent = "✦ Saving your thoughts...";
    }

    clearTimeout(textarea.saveTimer);

    textarea.saveTimer = setTimeout(() => {
      saveJournal();
    }, 500);
  });

  return page;
}

/* =================================
   DISPLAY CURRENT SPREAD
================================= */

function showSpread() {
  const leftIndex = currentSpread * 2;
  const rightIndex = leftIndex + 1;

  const currentLeft = document.querySelector(".left-page");
  const currentRight = document.querySelector(".right-page");

  const newLeftPage = createPage(leftIndex, "left-page");
  const newRightPage = createPage(rightIndex, "right-page");

  currentLeft.replaceWith(newLeftPage);
  currentRight.replaceWith(newRightPage);

  spreadNumber.textContent =
    `${String(currentSpread + 1).padStart(2, "0")} / 50`;

  prevButton.disabled = currentSpread === 0;
  nextButton.disabled = currentSpread === 49;
}
/* =================================
   ENGLISH NAME → JAPANESE KATAKANA
================================= */

/* =================================
   ENGLISH NAME → JAPANESE KATAKANA
================================= */

const englishNameInput = document.getElementById("englishName");
const japaneseNameOutput = document.getElementById("japaneseName");

const katakanaMap = {
  a: "ア", i: "イ", u: "ウ", e: "エ", o: "オ",

  ka: "カ", ki: "キ", ku: "ク", ke: "ケ", ko: "コ",
  ga: "ガ", gi: "ギ", gu: "グ", ge: "ゲ", go: "ゴ",

  sa: "サ", shi: "シ", si: "シ", su: "ス", se: "セ", so: "ソ",
  za: "ザ", ji: "ジ", zi: "ジ", zu: "ズ", ze: "ゼ", zo: "ゾ",

  ta: "タ", chi: "チ", ti: "チ", tsu: "ツ", tu: "ツ",
  te: "テ", to: "ト",
  da: "ダ", di: "ディ", du: "ヅ", de: "デ", do: "ド",

  na: "ナ", ni: "ニ", nu: "ヌ", ne: "ネ", no: "ノ",
  ha: "ハ", hi: "ヒ", fu: "フ", hu: "フ", he: "ヘ", ho: "ホ",
  ba: "バ", bi: "ビ", bu: "ブ", be: "ベ", bo: "ボ",
  pa: "パ", pi: "ピ", pu: "プ", pe: "ペ", po: "ポ",

  ma: "マ", mi: "ミ", mu: "ム", me: "メ", mo: "モ",
  ya: "ヤ", yu: "ユ", yo: "ヨ",

  ra: "ラ", ri: "リ", ru: "ル", re: "レ", ro: "ロ",
  wa: "ワ", wo: "ヲ",

  kya: "キャ", kyu: "キュ", kyo: "キョ",
  sha: "シャ", shu: "シュ", sho: "ショ",
  cha: "チャ", chu: "チュ", cho: "チョ",
  nya: "ニャ", nyu: "ニュ", nyo: "ニョ",
  rya: "リャ", ryu: "リュ", ryo: "リョ",
  mya: "ミャ", myu: "ミュ", myo: "ミョ",
  hya: "ヒャ", hyu: "ヒュ", hyo: "ヒョ",
  gya: "ギャ", gyu: "ギュ", gyo: "ギョ",
  bya: "ビャ", byu: "ビュ", byo: "ビョ",
  pya: "ピャ", pyu: "ピュ", pyo: "ピョ",

  fa: "ファ", fi: "フィ", fe: "フェ", fo: "フォ",
  va: "ヴァ", vi: "ヴィ", vu: "ヴ", ve: "ヴェ", vo: "ヴォ",

  la: "ラ", li: "リ", lu: "ル", le: "レ", lo: "ロ"
};

const twoLetterFallback = {
  sh: "シ",
  ch: "チ",
  ph: "フ",
  th: "ス",
  wh: "ウ"
};

const consonantFallback = {
  b: "ブ", c: "ク", d: "ド", f: "フ",
  g: "グ", h: "ハ", j: "ジ", k: "ク",
  l: "ル", m: "ム", n: "ン", p: "プ",
  q: "ク", r: "ル", s: "ス", t: "ト",
  v: "ヴ", w: "ウ", x: "クス", y: "イ", z: "ズ"
};

function convertWordToKatakana(word) {
  const text = word.toLowerCase().replace(/[^a-z]/g, "");
  let result = "";
  let index = 0;

  while (index < text.length) {
    // Double consonants (e.g. tt, pp, kk)
    if (
      index + 1 < text.length &&
      text[index] === text[index + 1] &&
      !["a", "e", "i", "o", "u", "n"].includes(text[index])
    ) {
      result += "ッ";
      index++;
      continue;
    }

    // Special "n" sound before consonants or end of word
    if (
      text[index] === "n" &&
      (index + 1 === text.length ||
        !["a", "i", "u", "e", "o", "y"].includes(text[index + 1]))
    ) {
      result += "ン";
      index++;
      continue;
    }

    // Try 3-letter and 2-letter syllable matches first
    let matched = false;
    for (let length = 3; length >= 2; length--) {
      const chunk = text.substring(index, index + length);
      if (katakanaMap[chunk]) {
        result += katakanaMap[chunk];
        index += length;
        matched = true;
        break;
      }
    }
    if (matched) continue;

    // 1-letter vowel/syllable match
    const oneLetter = text[index];
    if (katakanaMap[oneLetter]) {
      result += katakanaMap[oneLetter];
      index++;
      continue;
    }

    // 2-letter consonant digraph fallback (e.g. sh, ch, ph, th)
    const digraph = text.substring(index, index + 2);
    if (twoLetterFallback[digraph]) {
      result += twoLetterFallback[digraph];
      index += 2;
      continue;
    }

    // Single consonant fallback
    if (consonantFallback[oneLetter]) {
      result += consonantFallback[oneLetter];
    }
    index++;
  }

  return result;
}

function convertToKatakana(name) {
  return name
    .trim()
    .split(/\s+/)
    .map(convertWordToKatakana)
    .filter(Boolean)
    .join("・");
}

if (englishNameInput && japaneseNameOutput) {
  englishNameInput.disabled = false;
  englishNameInput.readOnly = false;

  englishNameInput.addEventListener("input", () => {
    const name = englishNameInput.value;
    const converted = name.trim() ? convertToKatakana(name) : "";
    japaneseNameOutput.textContent = converted || "✧";
  });
}
 

  

/* =================================
   PAGE NAVIGATION
/* =================================
   PAGE NAVIGATION WITH FLIP
================================= */

let isFlipping = false;

function flipSpread(direction) {
  if (isFlipping) return;

  if (direction === "next" && currentSpread >= 49) return;
  if (direction === "prev" && currentSpread <= 0) return;

  isFlipping = true;

  prevButton.disabled = true;
  nextButton.disabled = true;

  const pageToFlip = document.querySelector(
    direction === "next" ? ".right-page" : ".left-page"
  );

  pageToFlip.classList.add(
    direction === "next" ? "page-flip-next" : "page-flip-prev"
  );

  setTimeout(() => {
    if (direction === "next") {
      currentSpread++;
    } else {
      currentSpread--;
    }

    showSpread();

    isFlipping = false;
  }, 700);
}

prevButton.addEventListener("click", () => {
  flipSpread("prev");
});

nextButton.addEventListener("click", () => {
  flipSpread("next");
});


/* =================================
   MANUAL SAVE BUTTON
================================= */

saveButton.addEventListener("click", () => {
  saveJournal();
});

/* =================================
   INITIALIZE JOURNAL
================================= */

loadJournal();
showSpread();
