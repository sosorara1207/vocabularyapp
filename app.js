// 英検準1級レベルの50単語（初期データ）
const defaultWords = [
    { en: "abandon", ja: "見捨てる" },
    { en: "abundant", ja: "豊富な" },
    { en: "abuse", ja: "乱用する、虐待する" },
    { en: "accelerate", ja: "加速させる" },
    { en: "accommodate", ja: "収容する" },
    { en: "accompany", ja: "同行する" },
    { en: "accomplish", ja: "成し遂げる" },
    { en: "accumulate", ja: "蓄積する" },
    { en: "accurate", ja: "正確な" },
    { en: "accuse", ja: "非難する、告発する" },
    { en: "accustom", ja: "慣れさせる" },
    { en: "acknowledge", ja: "認める" },
    { en: "acquire", ja: "習得する、獲得する" },
    { en: "adapt", ja: "適応させる" },
    { en: "adequate", ja: "十分な" },
    { en: "adjust", ja: "調整する" },
    { en: "administration", ja: "管理、行政" },
    { en: "adopt", ja: "採用する" },
    { en: "advocate", ja: "提唱する" },
    { en: "affection", ja: "愛情" },
    { en: "agriculture", ja: "農業" },
    { en: "alter", ja: "変える" },
    { en: "alternative", ja: "代わりの" },
    { en: "altitude", ja: "高度" },
    { en: "ambitious", ja: "野心的な" },
    { en: "analyze", ja: "分析する" },
    { en: "ancestor", ja: "祖先" },
    { en: "anticipate", ja: "予期する" },
    { en: "apparent", ja: "明らかな" },
    { en: "appeal", ja: "訴える" },
    { en: "appreciate", ja: "正しく評価する、感謝する" },
    { en: "approach", ja: "接近する" },
    { en: "appropriate", ja: "適切な" },
    { en: "approve", ja: "承認する" },
    { en: "architecture", ja: "建築" },
    { en: "artificial", ja: "人工の" },
    { en: "aspect", ja: "側面" },
    { en: "assemble", ja: "組み立てる、集める" },
    { en: "assess", ja: "評価する" },
    { en: "assign", ja: "割り当てる" },
    { en: "assist", ja: "手伝う" },
    { en: "associate", ja: "関連づける" },
    { en: "assume", ja: "仮定する" },
    { en: "assure", ja: "保証する" },
    { en: "astonish", ja: "驚かせる" },
    { en: "attach", ja: "取り付ける" },
    { en: "attempt", ja: "試みる" },
    { en: "attitude", ja: "態度" },
    { en: "attribute", ja: "〜のせいにする" },
    { en: "authentic", ja: "本物の" }
];

// 初期フォルダデータ
const defaultFolders = [
    { id: Date.now().toString(), name: "Lesson 1", words: [...defaultWords] }
];

// データの読み込み
let folders = JSON.parse(localStorage.getItem('vocabFolders_v1'));
// 旧バージョン(vocabWords_v2)からのマイグレーションを試みる
if (!folders || !Array.isArray(folders) || folders.length === 0) {
    const oldWords = JSON.parse(localStorage.getItem('vocabWords_v2'));
    if (oldWords && Array.isArray(oldWords) && oldWords.length > 0) {
        folders = [{ id: Date.now().toString(), name: "学習リスト", words: oldWords }];
    } else {
        folders = [...defaultFolders];
    }
    saveFolders();
}

let activeFolderId = null;
let currentWords = [];
let quizOrder = [];
let currentIndex = 0;
let isAnswerShown = false;
let incorrectWords = [];

// --- HTMLの要素を取得 ---
const folderView = document.getElementById("folder-view");
const quizView = document.getElementById("quiz-view");
const resultView = document.getElementById("result-view");
const settingsView = document.getElementById("settings-view");

const folderListEl = document.getElementById("folder-list");
const newFolderNameInput = document.getElementById("new-folder-name");
const addFolderBtn = document.getElementById("add-folder-btn");

const quizTitleEl = document.getElementById("quiz-title");
const japaneseMeaningEl = document.getElementById("japanese-meaning");
const englishWordEl = document.getElementById("english-word");
const flashcard = document.getElementById("flashcard");
const progressText = document.getElementById("progress-text");

const showAnswerBtn = document.getElementById("show-answer-btn");
const judgmentBtns = document.getElementById("judgment-btns");
const btnCorrect = document.getElementById("btn-correct");
const btnIncorrect = document.getElementById("btn-incorrect");

const backToFoldersBtn = document.getElementById("back-to-folders-btn");
const openSettingsBtn = document.getElementById("open-settings-btn");
const closeSettingsBtn = document.getElementById("close-settings-btn");

const resultScoreEl = document.getElementById("result-score");
const resultMessageEl = document.getElementById("result-message");
const incorrectWordListEl = document.getElementById("incorrect-word-list");
const retryIncorrectBtn = document.getElementById("retry-incorrect-btn");
const retryAllBtn = document.getElementById("retry-all-btn");
const finishQuizBtn = document.getElementById("finish-quiz-btn");

const settingsTitleEl = document.getElementById("settings-title");
const wordListEl = document.getElementById("word-list");
const newJaInput = document.getElementById("new-ja");
const newEnInput = document.getElementById("new-en");
const addWordBtn = document.getElementById("add-word-btn");

// データを保存
function saveFolders() {
    localStorage.setItem('vocabFolders_v1', JSON.stringify(folders));
}

// アクティブなフォルダを取得
function getActiveFolder() {
    return folders.find(f => f.id === activeFolderId);
}

// --- ビューの切り替え ---
function showView(viewElement) {
    folderView.style.display = "none";
    quizView.style.display = "none";
    resultView.style.display = "none";
    settingsView.style.display = "none";
    viewElement.style.display = "block";
}

// --- フォルダ一覧画面 ---
function renderFolderList() {
    folderListEl.innerHTML = "";
    folders.forEach(folder => {
        const div = document.createElement("div");
        div.className = "folder-card";
        
        div.innerHTML = `
            <div class="folder-header">
                <h3 class="folder-title">${folder.name}</h3>
                <span class="folder-count">${folder.words.length} 単語</span>
            </div>
            <div class="folder-actions">
                <button class="btn btn-small btn-primary start-quiz-btn"><i class="fas fa-play"></i> 学習する</button>
                <button class="btn btn-small btn-outline edit-folder-btn"><i class="fas fa-edit"></i> 単語編集</button>
                <button class="btn btn-small btn-danger delete-folder-btn" title="フォルダ削除"><i class="fas fa-trash"></i></button>
            </div>
        `;

        div.querySelector('.start-quiz-btn').addEventListener('click', () => {
            if(folder.words.length === 0){
                alert("単語が登録されていません。編集から追加してください。");
                return;
            }
            startQuiz(folder.id, folder.words);
        });

        div.querySelector('.edit-folder-btn').addEventListener('click', () => {
            openSettings(folder.id);
        });

        div.querySelector('.delete-folder-btn').addEventListener('click', () => {
            if(confirm(`フォルダ「${folder.name}」を本当に削除しますか？`)) {
                folders = folders.filter(f => f.id !== folder.id);
                saveFolders();
                renderFolderList();
            }
        });

        folderListEl.appendChild(div);
    });
}

addFolderBtn.addEventListener("click", () => {
    const name = newFolderNameInput.value.trim();
    if(name) {
        folders.push({
            id: Date.now().toString(),
            name: name,
            words: []
        });
        saveFolders();
        newFolderNameInput.value = "";
        renderFolderList();
    }
});

// --- クイズ機能 ---
function startQuiz(folderId, targetWords) {
    activeFolderId = folderId;
    const folder = getActiveFolder();
    quizTitleEl.textContent = folder.name;
    
    currentWords = [...targetWords];
    incorrectWords = [];
    resetQuizOrder();
    showView(quizView);
    updateCard();
}

function resetQuizOrder() {
    quizOrder = currentWords.map((_, i) => i);
    // シャッフル
    for (let i = quizOrder.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [quizOrder[i], quizOrder[j]] = [quizOrder[j], quizOrder[i]];
    }
    currentIndex = 0;
}

function updateCard() {
    if (currentIndex >= currentWords.length) {
        showResults();
        return;
    }

    const actualIndex = quizOrder[currentIndex];
    const wordObj = currentWords[actualIndex];

    japaneseMeaningEl.textContent = wordObj.ja;
    englishWordEl.textContent = wordObj.en;
    englishWordEl.style.display = "none";
    englishWordEl.style.cursor = "pointer";
    englishWordEl.title = "クリックして発音を聞く";
    
    showAnswerBtn.style.display = "block";
    judgmentBtns.style.display = "none";
    isAnswerShown = false;

    progressText.textContent = `${currentIndex + 1} / ${currentWords.length}`;
    
    flashcard.style.opacity = "0.5";
    flashcard.style.transform = "scale(0.95)";
    setTimeout(() => {
        flashcard.style.opacity = "1";
        flashcard.style.transform = "scale(1)";
    }, 150);
}

showAnswerBtn.addEventListener("click", () => {
    englishWordEl.style.display = "block";
    showAnswerBtn.style.display = "none";
    judgmentBtns.style.display = "flex";
    isAnswerShown = true;
    playPronunciation(englishWordEl.textContent);
});

btnCorrect.addEventListener("click", () => {
    nextCard();
});

btnIncorrect.addEventListener("click", () => {
    const actualIndex = quizOrder[currentIndex];
    incorrectWords.push(currentWords[actualIndex]);
    nextCard();
});

function nextCard() {
    currentIndex++;
    updateCard();
}

backToFoldersBtn.addEventListener("click", () => {
    if(confirm("クイズを中断してフォルダ一覧に戻りますか？")) {
        showView(folderView);
        renderFolderList();
    }
});

// --- 音声再生 ---
function playPronunciation(text) {
    if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'en-US';
        
        const voices = window.speechSynthesis.getVoices();
        if (voices.length > 0) {
            const enUsVoice = voices.find(voice => voice.lang.replace('_', '-').startsWith('en-US'));
            const anyEnVoice = voices.find(voice => voice.lang.startsWith('en'));
            
            if (enUsVoice) utterance.voice = enUsVoice;
            else if (anyEnVoice) utterance.voice = anyEnVoice;
        }
        
        window.speechSynthesis.speak(utterance);
    }
}

englishWordEl.addEventListener("click", () => {
    if (isAnswerShown) {
        playPronunciation(englishWordEl.textContent);
    }
});

// --- リザルト画面 ---
function showResults() {
    showView(resultView);
    
    const total = currentWords.length;
    const correct = total - incorrectWords.length;
    const percent = Math.round((correct / total) * 100);
    
    resultScoreEl.textContent = percent;
    
    const circle = document.querySelector('.result-circle');
    if (percent === 100) {
        resultMessageEl.textContent = "完璧です！全問正解！🎉";
        circle.style.background = "linear-gradient(135deg, #4CAF50, #81C784)";
    } else if (percent >= 70) {
        resultMessageEl.textContent = "よくできました！👏";
        circle.style.background = "linear-gradient(135deg, #2196F3, #64B5F6)";
    } else {
        resultMessageEl.textContent = "もっと頑張りましょう！💪";
        circle.style.background = "linear-gradient(135deg, #ff9800, #ffb74d)";
    }

    incorrectWordListEl.innerHTML = "";
    if (incorrectWords.length > 0) {
        incorrectWords.forEach(word => {
            const li = document.createElement("li");
            li.className = "word-item";
            li.innerHTML = `
                <div class="word-item-texts">
                    <span class="word-item-ja">${word.ja}</span>
                    <span class="word-item-en">${word.en}</span>
                </div>
            `;
            incorrectWordListEl.appendChild(li);
        });
        retryIncorrectBtn.style.display = "block";
    } else {
        const li = document.createElement("li");
        li.style.textAlign = "center";
        li.style.color = "#888";
        li.textContent = "間違えた単語はありません！";
        incorrectWordListEl.appendChild(li);
        retryIncorrectBtn.style.display = "none";
    }
}

retryIncorrectBtn.addEventListener("click", () => {
    startQuiz(activeFolderId, incorrectWords);
});

retryAllBtn.addEventListener("click", () => {
    const folder = getActiveFolder();
    startQuiz(activeFolderId, folder.words);
});

finishQuizBtn.addEventListener("click", () => {
    showView(folderView);
    renderFolderList();
});

// --- 設定（編集）画面 ---
function openSettings(folderId) {
    activeFolderId = folderId;
    const folder = getActiveFolder();
    settingsTitleEl.textContent = `編集: ${folder.name}`;
    renderWordList();
    showView(settingsView);
}

closeSettingsBtn.addEventListener("click", () => {
    showView(folderView);
    renderFolderList();
});

function renderWordList() {
    wordListEl.innerHTML = "";
    const folder = getActiveFolder();
    folder.words.forEach((word, index) => {
        const li = document.createElement("li");
        li.className = "word-item";
        
        li.innerHTML = `
            <div class="word-item-texts">
                <span class="word-item-ja">${word.ja}</span>
                <span class="word-item-en">${word.en}</span>
            </div>
            <div class="btn-action-group">
                <button class="btn btn-edit btn-small" onclick="editWord(${index})"><i class="fas fa-edit"></i></button>
                <button class="btn btn-danger btn-small" onclick="deleteWord(${index})"><i class="fas fa-trash"></i></button>
            </div>
        `;
        wordListEl.appendChild(li);
    });
}

addWordBtn.addEventListener("click", () => {
    const ja = newJaInput.value.trim();
    const en = newEnInput.value.trim();
    
    if (ja && en) {
        const folder = getActiveFolder();
        folder.words.unshift({ ja, en });
        saveFolders();
        renderWordList();
        
        newJaInput.value = "";
        newEnInput.value = "";
        newJaInput.focus();
    } else {
        alert("日本語と英語の両方を入力してください。");
    }
});

// windowオブジェクトに割り当てて、HTMLのonclickから呼べるようにする
window.editWord = function(index) {
    const folder = getActiveFolder();
    const currentJa = folder.words[index].ja;
    const currentEn = folder.words[index].en;
    
    const newJa = prompt("日本語を編集:", currentJa);
    if (newJa === null) return;
    
    const newEn = prompt("英語を編集:", currentEn);
    if (newEn === null) return;
    
    if (newJa.trim() && newEn.trim()) {
        folder.words[index] = { ja: newJa.trim(), en: newEn.trim() };
        saveFolders();
        renderWordList();
    }
};

window.deleteWord = function(index) {
    if (confirm("この単語を削除しますか？")) {
        const folder = getActiveFolder();
        folder.words.splice(index, 1);
        saveFolders();
        renderWordList();
    }
};

// --- 初期化 ---
renderFolderList();
showView(folderView);
