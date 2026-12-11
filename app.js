const $ = (id) => document.getElementById(id);
const themeToggle = $("themeToggle");
themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  const dark = document.body.classList.contains("dark");
  themeToggle.innerHTML = dark ? "☀ <span>حالت روشن</span>" : "☾ <span>حالت تاریک</span>";
});
$("focusPost").addEventListener("click", () => $("postText").focus());
$("mobileCompose").addEventListener("click", () => { $("postText").focus(); window.scrollTo({top:0,behavior:"smooth"}); });

let selectedImage = "";
$("imageInput").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  if (!file.type.startsWith("image/")) return alert("لطفاً یک تصویر انتخاب کن.");
  const reader = new FileReader();
  reader.onload = () => {
    selectedImage = reader.result;
    $("imagePreview").innerHTML = `<img src="${selectedImage}" alt="پیش‌نمایش تصویر">`;
  };
  reader.readAsDataURL(file);
});

let recorder, chunks = [], voiceBlob = null, recording = false;
$("voiceBtn").addEventListener("click", async () => {
  if (!recording) {
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      $("recordStatus").textContent = "ضبط صدا در این مرورگر پشتیبانی نمی‌شود";
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({audio:true});
      recorder = new MediaRecorder(stream);
      chunks = [];
      recorder.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
      recorder.onstop = () => {
        voiceBlob = new Blob(chunks, {type: recorder.mimeType || "audio/webm"});
        stream.getTracks().forEach(t => t.stop());
        $("recordStatus").textContent = "صدای ضبط‌شده آماده انتشار است";
      };
      recorder.start();
      recording = true;
      $("voiceBtn").textContent = "■ توقف ضبط";
      $("recordStatus").textContent = "در حال ضبط صدا…";
    } catch {
      $("recordStatus").textContent = "برای ضبط، اجازه دسترسی به میکروفون بده.";
    }
  } else {
    recorder.stop();
    recording = false;
    $("voiceBtn").textContent = "🎙 ضبط دوباره";
  }
});

$("publishBtn").addEventListener("click", () => {
  const text = $("postText").value.trim();
  if (!text && !selectedImage && !voiceBlob) {
    alert("برای انتشار، متن یا عکس یا صدایی اضافه کن.");
    return;
  }
  const article = document.createElement("article");
  article.className = "post card";
  const head = `<div class="post-head"><div class="avatar me">م</div><div class="post-author"><b>مهمان کافه</b><small>همین حالا · <span>عمومی</span></small></div><button class="more">•••</button></div>`;
  article.innerHTML = head + (text ? `<p class="post-copy"></p>` : "");
  if (text) article.querySelector(".post-copy").textContent = text;
  if (selectedImage) {
    const img = document.createElement("img");
    img.className = "post-image"; img.src = selectedImage; img.alt = "تصویر پست";
    article.appendChild(img);
  }
  if (voiceBlob) {
    const audio = document.createElement("audio");
    audio.controls = true; audio.className = "audio-player";
    audio.src = URL.createObjectURL(voiceBlob);
    audio.style.width = "100%"; audio.style.marginTop = "12px";
    article.appendChild(audio);
  }
  const actions = document.createElement("div");
  actions.className = "post-actions";
  actions.innerHTML = '<button class="like-btn">♡ <span>۰</span></button><button>☏ <span>دیدگاه</span></button><button>♧ <span>ذخیره</span></button><button>↗ <span>اشتراک</span></button>';
  article.appendChild(actions);
  $("feed").prepend(article);
  $("postText").value = ""; $("imageInput").value = ""; $("imagePreview").innerHTML = "";
  selectedImage = ""; voiceBlob = null; $("recordStatus").textContent = "";
  bindLikes(article);
});
function bindLikes(root=document) {
  root.querySelectorAll(".like-btn").forEach(btn => {
    if (btn.dataset.bound) return;
    btn.dataset.bound = "1";
    btn.addEventListener("click", () => {
      btn.classList.toggle("liked");
      btn.firstChild.textContent = btn.classList.contains("liked") ? "♥ " : "♡ ";
    });
  });
}
bindLikes();
