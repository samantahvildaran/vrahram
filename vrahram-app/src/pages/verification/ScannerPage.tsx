import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ScanLine } from "lucide-react";
import { btn } from "@/components/ui/ui.styles";
import { useToast } from "@/components/ui/toast/ToastProvider";

export function ScannerPage() {
  const video = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const frameRef = useRef<number | null>(null);
  const stopped = useRef(false);
  const [active, setActive] = useState(false);
  const nav = useNavigate();
  const toast = useToast();
  const stopCamera = () => {
    stopped.current = true;
    if (frameRef.current) cancelAnimationFrame(frameRef.current);
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setActive(false);
  };
  const requestCamera = async () => {
    if (active) return;
    if (!navigator.mediaDevices?.getUserMedia) {
      toast.error("مرورگر شما از دسترسی به دوربین پشتیبانی نمی‌کند.");
      return;
    }
    stopped.current = false;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });
      if (stopped.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      streamRef.current = stream;
      if (!video.current) return;
      video.current.srcObject = stream;
      await video.current.play();
      setActive(true);
      const Detector = (window as any).BarcodeDetector;
      if (!Detector) {
        toast.warning(
          "اسکن خودکار در این مرورگر پشتیبانی نمی‌شود؛ از ورود دستی سریال استفاده کنید.",
        );
        return;
      }
      const detector = new Detector({ formats: ["qr_code"] });
      const scan = async () => {
        if (stopped.current || !video.current) return;
        try {
          const codes = await detector.detect(video.current);
          const raw = codes[0]?.rawValue;
          if (raw) {
            const token = String(raw).split("/verify/").pop();
            if (token) {
              stopCamera();
              nav(`/verify/${token}`);
              return;
            }
          }
        } catch {}
        frameRef.current = requestAnimationFrame(scan);
      };
      scan();
    } catch {
      toast.error("اجازه دسترسی به دوربین داده نشد یا دوربینی در دسترس نیست.");
    }
  };
  useEffect(
    () => () => {
      stopped.current = true;
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      streamRef.current?.getTracks().forEach((track) => track.stop());
    },
    [],
  );
  return (
    <section className="mx-auto max-w-lg text-center">
      <h1 className="mb-5 text-2xl font-black">اسکن QR محصول</h1>
      <div className="relative overflow-hidden rounded-[32px] bg-black">
        <video
          ref={video}
          autoPlay
          playsInline
          muted
          className="aspect-square w-full object-cover"
        />
        <div className="pointer-events-none absolute inset-12 rounded-3xl border-2 border-[#D9B541]" />
        {!active && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50">
            <button
              className={`${btn} !bg-[#D9B541] !text-[#35170A]`}
              onClick={requestCamera}
            >
              <ScanLine size={18} />
              فعال‌سازی دوربین
            </button>
          </div>
        )}
      </div>
      <p className="mt-4 text-sm text-[#796957]">
        برای درخواست دسترسی، دکمه فعال‌سازی دوربین را لمس کنید.
      </p>
      <div className="mt-4 flex justify-center gap-3">
        {active && (
          <button
            className="rounded-2xl border border-[#D9B541] px-5 py-3 text-sm font-bold"
            onClick={stopCamera}
          >
            توقف دوربین
          </button>
        )}
        <button className={btn} onClick={() => nav("/verify")}>
          ورود دستی سریال
        </button>
      </div>
    </section>
  );
}
