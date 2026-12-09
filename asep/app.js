// ==========================================
// SNAP RAFZ — TIKTOK DOWNLOADER
// ==========================================

"use strict";

// ==========================================
// CONFIGURATION
// ==========================================

const API_URL = "https://snap-rafz-ap.gaizan918.workers.dev/";

const REQUEST_TIMEOUT = 30000;

// ==========================================
// DOM ELEMENTS
// ==========================================

const videoUrl = document.getElementById("videoUrl");
const downloadBtn = document.getElementById("downloadBtn");
const pasteBtn = document.getElementById("pasteBtn");
const result = document.getElementById("result");
const statusText = document.getElementById("statusText");
const toast = document.getElementById("toast");
const year = document.getElementById("year");

// ==========================================
// INITIALIZATION
// ==========================================

if (year) {
    year.textContent = new Date().getFullYear();
}

// ==========================================
// TOAST NOTIFICATION
// ==========================================

function showToast(message) {
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}

// ==========================================
// URL VALIDATION
// ==========================================

function isTikTokUrl(value) {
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
// PASTE BUTTON
// ==========================================

if (pasteBtn) {
    pasteBtn.addEventListener("click", async () => {
        try {
            const text = await navigator.clipboard.readText();

            if (!text) {
                showToast("Clipboard kosong.");
                return;
            }

            if (videoUrl) {
                videoUrl.value = text.trim();
                showToast("Link berhasil ditempel.");
            }
        } catch {
            showToast("Tidak bisa mengakses clipboard.");
        }
    });
}

// ==========================================
// STATUS
// ==========================================

function setStatus(message) {
    if (statusText) {
        statusText.textContent = message;
    }
}

// ==========================================
// LOADING
// ==========================================

function setLoading(loading) {
    if (!downloadBtn) return;

    downloadBtn.disabled = loading;

    downloadBtn.textContent = loading
        ? "Memproses..."
        : "Download Video";
}

// ==========================================
// HTML ESCAPE
// ==========================================

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[char];
    });
}

// ==========================================
// SAFE MEDIA URL
// ==========================================

function safeMediaUrl(value) {
    try {
        const url = new URL(value);

        if (url.protocol !== "https:") {
            return "";
        }

        return url.href;
    } catch {
        return "";
    }
}

// ==========================================
// FORMAT DURATION
// ==========================================

function formatDuration(seconds) {
    const value = Number(seconds);

    if (!Number.isFinite(value) || value <= 0) {
        return "";
    }

    const minutes = Math.floor(value / 60);
    const remaining = Math.floor(value % 60);

    return `${minutes}:${String(remaining).padStart(2, "0")}`;
}

// ==========================================
// RENDER RESULT
// ==========================================

function renderResult(data) {
    if (!result) return;

    const title = escapeHTML(data.title || "TikTok Video");
    const author = escapeHTML(data.author || "TikTok Creator");
    const thumbnail = safeMediaUrl(data.thumbnail);

    const videos = Array.isArray(data.videos)
        ? data.videos
        : [];

    const audio = Array.isArray(data.audio)
        ? data.audio
        : data.audio
            ? [data.audio]
            : [];

    const duration = formatDuration(data.duration);

    let html = `
        <div class="result-card">

            <div class="result-info">
                ${
                    thumbnail
                        ? `<img
                            src="${escapeHTML(thumbnail)}"
                            class="result-thumbnail"
                            alt="Video thumbnail"
                            loading="lazy"
                        >`
                        : ""
                }

                <div class="result-details">
                    <h3>${title}</h3>
                    <p>@${author}</p>
                    ${
                        duration
                            ? `<span>${duration}</span>`
                            : ""
                    }
                </div>
            </div>

            <div class="download-options">
    `;

    videos.forEach((video, index) => {
        const url = safeMediaUrl(
            typeof video === "string"
                ? video
                : video.url || video.download_url
        );

        if (!url) return;

        const label = typeof video === "object"
            ? video.quality || video.label || `Video ${index + 1}`
            : `Video ${index + 1}`;

        html += `
            <a
                class="download-link"
                href="${escapeHTML(url)}"
                target="_blank"
                rel="noopener noreferrer"
            >
                Download ${escapeHTML(label)}
            </a>
        `;
    });

    audio.forEach((item, index) => {
        const url = safeMediaUrl(
            typeof item === "string"
                ? item
                : item.url || item.download_url
        );

        if (!url) return;

        html += `
            <a
                class="download-link audio-link"
                href="${escapeHTML(url)}"
                target="_blank"
                rel="noopener noreferrer"
            >
                Download Audio
            </a>
        `;
    });

    html += `
            </div>
        </div>
    `;

    result.innerHTML = html;
    result.style.display = "block";

    if (!videos.length && !audio.length) {
        result.innerHTML = `
            <div class="result-card">
                <p>Video ditemukan, tetapi link download tidak tersedia.</p>
            </div>
        `;
    }
}

// ==========================================
// PROCESS VIDEO
// ==========================================

async function processVideo() {
    const url = videoUrl?.value.trim();

    if (!url) {
        showToast("Masukkan link TikTok terlebih dahulu.");
        videoUrl?.focus();
        return;
    }

    if (!isTikTokUrl(url)) {
        showToast("Link TikTok tidak valid.");
        return;
    }

    setLoading(true);
    setStatus("Menghubungkan ke server...");
    
    if (result) {
        result.innerHTML = "";
        result.style.display = "none";
    }

    const controller = new AbortController();

    const timeout = setTimeout(() => {
        controller.abort();
    }, REQUEST_TIMEOUT);

    try {
        setStatus("Sedang mengambil informasi video...");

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

        const data = await response.json();

        if (!response.ok || data.success === false) {
            throw new Error(
                data.message ||
                data.error ||
                "Gagal mengambil video TikTok."
            );
        }

        renderResult(data);

        setStatus("Video berhasil diproses.");
        showToast("Berhasil! Link download tersedia.");

    } catch (error) {
        console.error("Snap Rafz Error:", error);

        if (error.name === "AbortError") {
            setStatus("Waktu pemrosesan habis.");
            showToast("Server terlalu lama merespons. Coba lagi.");
        } else {
            setStatus("Terjadi kesalahan.");
            showToast(error.message || "Gagal memproses video.");
        }

    } finally {
        clearTimeout(timeout);
        setLoading(false);
    }
}

// ==========================================
// DOWNLOAD BUTTON
// ==========================================

if (downloadBtn) {
    downloadBtn.addEventListener("click", processVideo);
}

// ==========================================
// ENTER KEY
// ==========================================

if (videoUrl) {
    videoUrl.addEventListener("keydown", event => {
        if (event.key === "Enter") {
            event.preventDefault();
            processVideo();
        }
    });
}

// ==========================================
// GLOBAL FUNCTION
// ==========================================

window.processVideo = processVideo;

console.log("Snap Rafz initialized successfully.");