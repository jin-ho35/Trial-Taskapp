// ==========================================
// 予定管理アプリ お試し版
// 60日間の利用期限を管理します。
// 予定データ(allTasks / pastTasks)とは分離して管理します。
// ==========================================

const TRIAL_START_KEY = "trialStartDate";
const TRIAL_DAYS = 60;

// 初回起動時に利用開始日を保存
function initializeTrial() {
  let startDate = localStorage.getItem(TRIAL_START_KEY);

  if (!startDate) {
    startDate = new Date().toISOString();
    localStorage.setItem(TRIAL_START_KEY, startDate);
  }

  return new Date(startDate);
}

// 60日経過したか確認
function isTrialExpired() {
  const startDate = initializeTrial();
  const now = new Date();

  const elapsedMs = now.getTime() - startDate.getTime();
  const elapsedDays = elapsedMs / (1000 * 60 * 60 * 24);

  return elapsedDays >= TRIAL_DAYS;
}

// 期限日を表示用に作成
function getTrialEndDate() {
  const startDate = initializeTrial();
  const endDate = new Date(startDate);
  endDate.setDate(endDate.getDate() + TRIAL_DAYS);

  return endDate;
}

// 期限終了時に通常画面を使えないようにする。
// calendar.html はバックアップ作成・復元のため、そのまま利用可能にする。
function applyTrialLock() {
  const currentPage =
    window.location.pathname.split("/").pop() || "index.html";

  if (!isTrialExpired()) return;

  if (currentPage === "calendar.html") {
    return;
  }

  const endDate = getTrialEndDate();
  const year = endDate.getFullYear();
  const month = String(endDate.getMonth() + 1).padStart(2, "0");
  const day = String(endDate.getDate()).padStart(2, "0");

  document.body.innerHTML = `
    <div style="
      max-width:480px;
      margin:0 auto;
      padding:40px 24px;
      text-align:center;
      font-family:sans-serif;
    ">
      <h1 style="font-size:28px;">お試し期間が終了しました</h1>

      <p style="font-size:18px; line-height:1.8; margin-top:30px;">
        このお試し版は60日間ご利用いただけます。
      </p>

      <p style="font-size:16px; line-height:1.8;">
        利用期間：開始日から60日間<br>
        終了日：${year}年${month}月${day}日
      </p>

      <p style="font-size:17px; line-height:1.9; margin-top:25px;">
        これまでの予定データはそのまま保存されています。<br>
        カレンダー画面からバックアップを作成し、<br>
        通常版で復元して続きからご利用いただけます。
      </p>

      <button
        type="button"
        onclick="window.location.href='calendar.html'"
        style="
          width:100%;
          max-width:300px;
          height:52px;
          margin-top:25px;
          font-size:18px;
          border:1px solid #0078D4;
          border-radius:8px;
          background:#f0f0f0;
        "
      >
        バックアップへ
      </button>
    </div>
  `;
}

// 残り日数を各ページに表示
function updateTrialCountdown() {
  const countdown = document.getElementById("trialCountdown");
  if (!countdown) return;

  const startDate = initializeTrial();
  const now = new Date();
  const endDate = getTrialEndDate();
  const remainingMs = endDate.getTime() - now.getTime();
  const remainingDays = Math.ceil(remainingMs / (1000 * 60 * 60 * 24));

  if (remainingDays <= 0) {
    countdown.textContent = "Trial版 期限終了";
    countdown.classList.add("trialExpired");
  } else {
    countdown.textContent = `Trial版 残り${remainingDays}日`;
  }
}

function addTrialCountdownStyle() {
  if (document.getElementById("trialCountdownStyle")) return;

  const style = document.createElement("style");
  style.id = "trialCountdownStyle";
  style.textContent = `
    .trialCountdown {
      text-align: center;
      font-size: 13px;
      color: #777;
      line-height: 1.4;
      margin: 2px 0 8px;
    }
    .trialCountdown.trialExpired {
      color: #b00020;
      font-weight: bold;
    }
  `;
  document.head.appendChild(style);
}

initializeTrial();

document.addEventListener("DOMContentLoaded", function () {
  addTrialCountdownStyle();
  updateTrialCountdown();
  applyTrialLock();
});
