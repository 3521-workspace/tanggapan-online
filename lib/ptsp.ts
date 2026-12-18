/**
 * Helper server-side untuk mengirim webhook laporan Tangmas
 * ke PTSP Digital KPU Kabupaten Ngawi setelah data berhasil tersimpan.
 */

export type PtspJenisLaporan =
  | "Pemilih Baru"
  | "Ubah Data Pemilih"
  | "Pemilih TMS";

export type PtspJalurLayanan = "online" | "offline";

export interface PtspWebhookPayload {
  nama_pemohon: string;
  no_wa: string;
  nik?: string;
  email?: string;
  jenis_laporan: PtspJenisLaporan;
  keperluan: string;
  wilayah: string;
  tangmas_ref: string;
  jalur_layanan: PtspJalurLayanan;
}

export interface PtspWebhookResult {
  success: true;
  kode_tiket: string;
  track_url: string;
}

const PTSP_WEBHOOK_TIMEOUT_MS = 5000;

/**
 * Normalisasi nomor WhatsApp ke format digit internasional Indonesia (628...).
 */
export function formatWhatsAppNumber(raw: string): string {
  const digits = String(raw || "").trim().replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("62")) return digits;
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  return `62${digits}`;
}

/**
 * Menentukan jalur_layanan ('offline' jika ?jalur=offline atau form field jalur=offline, selain itu 'online').
 */
export function resolveJalurLayanan(
  formData: FormData,
  requestUrl?: string
): PtspJalurLayanan {
  let urlJalur = "";
  if (requestUrl) {
    try {
      urlJalur = new URL(requestUrl).searchParams.get("jalur") || "";
    } catch {
      // ignore invalid URL
    }
  }

  const rawJalur = String(
    formData.get("jalur") ||
      formData.get("jalur_layanan") ||
      urlJalur ||
      ""
  )
    .trim()
    .toLowerCase();

  return rawJalur === "offline" ? "offline" : "online";
}

/**
 * Kirim webhook ke PTSP Digital KPU Kabupaten Ngawi dengan timeout 5 detik.
 * Selalu aman (never throws): jika gagal/timeout akan mencatat log dan mengembalikan null
 * agar penyimpanan laporan di Tangmas tetap berhasil.
 */
export async function sendPtspWebhook(
  payload: PtspWebhookPayload
): Promise<PtspWebhookResult | null> {
  const webhookUrl = process.env.PTSP_WEBHOOK_URL?.trim();
  const webhookSecret = process.env.PTSP_WEBHOOK_SECRET?.trim();

  if (!webhookUrl || !webhookSecret) {
    console.warn(
      "[PTSP Webhook] PTSP_WEBHOOK_URL atau PTSP_WEBHOOK_SECRET belum dikonfigurasi. Webhook dilewati."
    );
    return null;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(
    () => controller.abort(),
    PTSP_WEBHOOK_TIMEOUT_MS
  );

  try {
    const body: Record<string, string> = {
      nama_pemohon: payload.nama_pemohon,
      no_wa: payload.no_wa,
      jenis_laporan: payload.jenis_laporan,
      keperluan: payload.keperluan,
      wilayah: payload.wilayah,
      tangmas_ref: payload.tangmas_ref,
      jalur_layanan: payload.jalur_layanan,
    };

    if (payload.nik) {
      body.nik = payload.nik;
    }
    if (payload.email) {
      body.email = payload.email;
    }

    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "X-Webhook-Secret": webhookSecret,
      },
      body: JSON.stringify(body),
      signal: controller.signal,
      cache: "no-store",
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => "");
      console.error(
        `[PTSP Webhook] HTTP ${response.status} ${response.statusText}: ${errorText.slice(0, 300)}`
      );
      return null;
    }

    const data = await response.json().catch(() => null);
    if (data && data.success && data.kode_tiket) {
      const kodeTiket = String(data.kode_tiket).trim();
      const trackUrl =
        typeof data.track_url === "string" && data.track_url.trim()
          ? data.track_url.trim()
          : `https://ptsp.kpungawi.com/lacak?q=${encodeURIComponent(kodeTiket)}`;

      console.log(
        `[PTSP Webhook] Berhasil membuat tiket ${kodeTiket} untuk ref ${payload.tangmas_ref}`
      );
      return {
        success: true,
        kode_tiket: kodeTiket,
        track_url: trackUrl,
      };
    }

    console.warn("[PTSP Webhook] Respon PTSP tidak memuat kode_tiket:", data);
    return null;
  } catch (error: any) {
    if (error?.name === "AbortError") {
      console.error(
        `[PTSP Webhook] Timeout setelah ${PTSP_WEBHOOK_TIMEOUT_MS}ms saat mengirim ke ${webhookUrl}`
      );
    } else {
      console.error("[PTSP Webhook] Gagal mengirim webhook:", error);
    }
    return null;
  } finally {
    clearTimeout(timeoutId);
  }
}
