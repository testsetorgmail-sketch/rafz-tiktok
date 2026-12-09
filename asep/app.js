// ==========================================
// SNAP RAFZ — FRONTEND V2
// TikTok Downloader
// ==========================================

"use strict";

// GANTI DENGAN URL WORKER BARU KAMU
const API_URL = "https://snap-rafz-api.USERNAME.workers.dev";

const $ = (selector) => document.querySelector(selector);

const input = $("#videoUrl");
const processBtn = $("#downloadBtn");
const pasteBtn = $("#pasteBtn");
const result = $("#result");
const statusText = $("#statusText");
const toast = $("#toast");

$("#year").textContent = new Date().getFullYear();

// ==========================================
// NOTIFICATION
// ==========================================

function notify(message) {
    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(notify.timer);

    notify.timer = setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}

// ==========================================
// VALIDATE URL
// ==========================================

function validTikTokUrl(value) {
    try {
        const url = new URL(value);

        return (
            url.protocol === "https:" &&
            (
                url.hostname === "tiktok.com" ||
                url.hostname.endsWith(".tiktok.com")
            )
        );
    } catch {
        return false;
    }
}

// ==========================================
// PASTE LINK
// ==========================================

pasteBtn.addEventListener("click", async () => {
    try {
        const text = await navigator.clipboard.readText();

        if (!text) {
            throw new Error();
        }

        input.value = text.trim();

        notify("Link berhasil ditempel!");

    } catch {
        input.focus();
        notify("Silakan tempel link secara manual.");
    }
});

// ==========================================
// LOADING
// ==========================================

function setLoading(active) {
    processBtn.disabled = active;

    processBtn.innerHTML = active
        ? "Memproses <span>◌</span>"
        : 'Proses <span>→</span>';

    statusText.textContent = active
        ? "Sedang mengambil informasi video..."
        : "Siap digunakan";
}

// ==========================================
// RENDER RESULT
// ==========================================

function renderResult(data) {

    const videos = data.videos || [];
    const audios = data.audio || [];

    let html = `
        <div class="result-content">

            <div style="
                font-size:12px;
                color:#65d8ff;
                font-weight:800;
                margin-bottom:15px;
            ">
                ✓ VIDEO BERHASIL DIPROSES
            </div>

            ${
                data.thumbnail
                ? `
                    <img
                        src="${escapeHTML(data.thumbnail)}"
                        alt="Video thumbnail"
                        style="
                            width:100%;
                            max-width:260px;
                            border-radius:12px;
                            display:block;
                            margin-bottom:15px;
                        "
                    >
                `
                : ""
            }

            <h3 style="margin:0 0 8px">
                ${escapeHTML(data.title || "TikTok Video")}
            </h3>

            <p style="color:#8fa8c5;font-size:12px">
                Creator: ${escapeHTML(data.author || "Unknown")}
            </p>

            <div style="
                margin-top:20px;
                font-weight:700;
                color:#65d8ff;
            ">
                DOWNLOAD VIDEO
            </div>
    `;

    if (videos.length) {

        videos.forEach((video, index) => {

            html += `
                <a
                    href="${escapeHTML(video.url)}"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="download-option"
                    style="
                        display:flex;
                        justify-content:space-between;
                        align-items:center;
                        margin-top:10px;
                        padding:13px;
                        border-radius:10px;
                        background:#102947;
                        border:1px solid #28649b;
                        color:white;
                        text-decoration:none;
                        font-size:12px;
                    "
                >
                    <span>
                        MP4 — ${escapeHTML(video.quality || "Video")}
                    </span>

                    <strong style="color:#65d8ff">
                        Download ↓
                    </strong>
                </a>
            `;

        });

    } else {

        html += `
            <p>Video MP4 tidak tersedia.</p>
        `;

    }

    if (audios.length) {

        html += `
            <div style="
                margin-top:22px;
                font-weight:700;
                color:#65d8ff;
            ">
                DOWNLOAD AUDIO
            </div>
        `;

        audios.forEach(audio => {

            html += `
                <a
                    href="${escapeHTML(audio.url)}"
                    target="_blank"
                    rel="noopener noreferrer"
                    style="
                        display:block;
                        padding:13px;
                        margin-top:10px;
                        border-radius:10px;
                        background:#102947;
                        color:white;
                        text-decoration:none;
                        border:1px solid #28649b;
                        font-size:12px;
                    "
                >
                    MP3 — Download ↓
                </a>
            `;

        });

    }

    html += `</div>`;

    result.innerHTML = html;
    result.hidden = false;
}

// ==========================================
// HTML ESCAPE
// ==========================================

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// ==========================================
// PROCESS DOWNLOAD
// ==========================================

async function processVideo() {

    const url = input.value.trim();

    result.hidden = true;

    if (!url) {
        notify("Masukkan link TikTok terlebih dahulu!");
        input.focus();
        return;
    }

    if (!validTikTokUrl(url)) {
        notify("Link TikTok tidak valid!");
        return;
    }

    setLoading(true);

    try {

        const controller = new AbortController();

        const timeout = setTimeout(() => {
            controller.abort();
        }, 30000);

        const response = await fetch(API_URL, {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                url: url
            }),

            signal: controller.signal
        });

        clearTimeout(timeout);

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(
                data.message || "Gagal memproses video."
            );
        }

        renderResult(data);

        statusText.textContent = "Video berhasil diproses";

        notify("Video berhasil diproses!");

    } catch (error) {

        result.innerHTML = `
            <div style="color:#ff8c9b">
                <strong>Gagal memproses video</strong>
                <p>${escapeHTML(
                    error.name === "AbortError"
                    ? "Server terlalu lama merespons. Silakan coba lagi."
                    : error.message
                )}</p>

                <button onclick="processVideo()" class="primary-btn">
                    Coba Lagi ↻
                </button>
            </div>
        `;

        result.hidden = false;

        statusText.textContent = "Terjadi kesalahan";

        notify("Pemrosesan gagal.");

    } finally {

        setLoading(false);

    }
}

// ==========================================
// EVENTS
// ==========================================

processBtn.addEventListener("click", processVideo);

input.addEventListener("keydown", event => {

    if (event.key === "Enter") {
        processVideo();
    }

});

// ==========================================
// MOBILE MENU
// ==========================================

document.querySelector(".menu-toggle")
    .addEventListener("click", () => {

        document.querySelector(".topbar nav")
            .classList.toggle("open");

    });

document.querySelectorAll(".topbar nav a")
    .forEach(link => {

        link.addEventListener("click", () => {

            document.querySelector(".topbar nav")
                .classList.remove("open");

        });

    });