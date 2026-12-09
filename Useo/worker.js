export default {
async fetch(request, env) {
const corsHeaders = {
"Access-Control-Allow-Origin": "*",
"Access-Control-Allow-Methods": "POST, OPTIONS",
"Access-Control-Allow-Headers": "Content-Type"
};

if (request.method === "OPTIONS") {
  return new Response(null, { headers: corsHeaders });
}

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json"
    }
  });

if (request.method !== "POST") {
  return json({ success: false, message: "Method not allowed" }, 405);
}

try {
  const { url } = await request.json();

  if (!url || !/^https?:\/\//i.test(url)) {
    return json({ success: false, message: "URL tidak valid" }, 400);
  }

  const parsed = new URL(url);

  if (!/(^|\.)tiktok\.com$/i.test(parsed.hostname)) {
    return json({ success: false, message: "Hanya link TikTok yang diizinkan" }, 400);
  }

  if (!env.DATAXAPI_API_KEY) {
    return json({ success: false, message: "API Key belum dipasang" }, 500);
  }

  return json({
    success: false,
    message: "API Key terdeteksi. Endpoint DataXAPI perlu dikonfigurasi berdasarkan dokumentasi resminya."
  }, 501);

} catch (error) {
  return json({
    success: false,
    message: "Terjadi kesalahan pada server"
  }, 500);
}

}
};
