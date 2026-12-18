"use client";

import React, { useState } from "react";
import Link from "next/link";

export interface SubmissionSuccessData {
  idResponse: string;
  kodeTiket?: string | null;
  trackUrl?: string | null;
}

interface SubmissionSuccessViewProps {
  jenisLaporan: string;
  data: SubmissionSuccessData;
  sumber?: string;
  jalur?: string;
}

export default function SubmissionSuccessView({
  jenisLaporan,
  data,
  sumber,
  jalur,
}: SubmissionSuccessViewProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyTicket = async () => {
    if (!data.kodeTiket) return;
    try {
      await navigator.clipboard.writeText(data.kodeTiket);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback copy
      const el = document.createElement("textarea");
      el.value = data.kodeTiket;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const homeParams = new URLSearchParams();
  if (sumber) homeParams.set("sumber", sumber);
  if (jalur) homeParams.set("jalur", jalur);
  const homeHref = homeParams.toString() ? `/?${homeParams.toString()}` : "/";

  return (
    <div
      className="form-container"
      style={{
        textAlign: "center",
        padding: "10px 4px",
      }}
    >
      <div
        style={{
          width: 68,
          height: 68,
          borderRadius: "50%",
          backgroundColor: "#e8f5e9",
          color: "#28a745",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          margin: "0 auto 16px auto",
          fontSize: 34,
        }}
      >
        <i className="fas fa-check-circle" />
      </div>

      <h2
        style={{
          fontSize: 22,
          color: "#1e293b",
          marginBottom: 8,
          fontWeight: 700,
        }}
      >
        Laporan Berhasil Terkirim!
      </h2>

      <p
        style={{
          fontSize: 14,
          color: "#475569",
          lineHeight: 1.6,
          marginBottom: 20,
        }}
      >
        Tanggapan masyarakat untuk <strong>{jenisLaporan}</strong> telah
        berhasil disimpan oleh KPU Kabupaten Ngawi. Bukti pengajuan juga telah
        dikirimkan ke email pelapor.
      </p>

      {data.kodeTiket && (
        <div
          style={{
            backgroundColor: "#f0fdf4",
            border: "1px solid #bbf7d0",
            borderLeft: "4px solid #16a34a",
            borderRadius: 10,
            padding: "18px 16px",
            marginBottom: 20,
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontSize: 12,
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.6px",
              color: "#166534",
              marginBottom: 6,
            }}
          >
            Kode Tiket PTSP Digital KPU Kabupaten Ngawi
          </div>

          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 10,
              flexWrap: "wrap",
              marginBottom: 14,
            }}
          >
            <span
              style={{
                fontSize: 24,
                fontWeight: 800,
                fontFamily: "monospace",
                color: "#14532d",
                letterSpacing: "1px",
              }}
            >
              {data.kodeTiket}
            </span>
            <button
              type="button"
              onClick={handleCopyTicket}
              style={{
                padding: "5px 10px",
                fontSize: 12,
                fontWeight: 600,
                borderRadius: 6,
                border: "1px solid #86efac",
                backgroundColor: copied ? "#16a34a" : "#ffffff",
                color: copied ? "#ffffff" : "#166534",
                cursor: "pointer",
              }}
              title="Salin Kode Tiket PTSP"
            >
              <i
                className={`fas ${copied ? "fa-check" : "fa-copy"}`}
                style={{ marginRight: 5 }}
              />
              {copied ? "Tersalin" : "Salin"}
            </button>
          </div>

          {data.trackUrl && (
            <div>
              <a
                href={data.trackUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  backgroundColor: "#16a34a",
                  color: "#ffffff",
                  textDecoration: "none",
                  padding: "11px 22px",
                  borderRadius: 8,
                  fontWeight: 700,
                  fontSize: 14,
                  width: "auto",
                  margin: "0 auto",
                }}
              >
                <i className="fas fa-external-link-alt" />
                Lacak Tiket di PTSP
              </a>
            </div>
          )}

          <p
            style={{
              fontSize: 12,
              color: "#15803d",
              marginTop: 12,
              marginBottom: 0,
            }}
          >
            Simpan kode tiket di atas untuk memantau status tindak lanjut
            layanan Anda di portal PTSP Digital.
          </p>
        </div>
      )}

      {data.idResponse && (
        <div
          style={{
            backgroundColor: "#f8fafc",
            border: "1px solid #e2e8f0",
            borderRadius: 8,
            padding: "10px 14px",
            marginBottom: 22,
            fontSize: 12,
            color: "#64748b",
            wordBreak: "break-all",
          }}
        >
          ID Registrasi Tangmas:{" "}
          <strong style={{ fontFamily: "monospace", color: "#334155" }}>
            {data.idResponse}
          </strong>
        </div>
      )}

      <div
        style={{
          display: "flex",
          justifyContent: "center",
          gap: 10,
          flexWrap: "wrap",
        }}
      >
        <Link
          href={homeHref}
          className="btn btn-back"
          style={{
            textDecoration: "none",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            width: "auto",
            padding: "11px 22px",
          }}
        >
          <i className="fas fa-home" />
          Kembali ke Beranda
        </Link>
      </div>
    </div>
  );
}
