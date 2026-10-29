import { Link } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import { IranMap } from "react-iran-map";
import "react-iran-map/dist/esm/components/mapSvg/iran-map.css";
import { iranMapEmptyData } from "@/utils/iranMap";

export function AgencyPreview() {
  return (
    <section className="relative mt-12 overflow-hidden rounded-[30px] bg-[#35170A] p-7 text-white shadow-xl shadow-[#35170A]/15 sm:p-10">
      <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-[#D9B541]/15 blur-3xl" />

      <div className="relative grid items-center gap-7 lg:grid-cols-[1fr_.95fr]">
        <div className="text-right">
          <span className="rounded-full border border-[#D9B541]/35 bg-[#D9B541]/10 px-3 py-1.5 text-[10px] font-bold text-[#E9C95D] sm:text-xs">
            پوشش سراسری ورهرام
          </span>

          <h2 className="mt-4 text-3xl font-black leading-[1.45] sm:text-4xl">
            نمایندگان رسمی و
            <br />
            <span className="text-[#D9B541]">معتبر ما در سراسر کشور</span>
          </h2>

          <p className="mt-4 max-w-xl text-sm leading-7 text-[#EADDBF]">
            برای مشاهده اطلاعات تماس، نشانی و نقشهٔ نمایندگان فعال ورهرام وارد
            صفحهٔ اختصاصی نمایندگان شوید.
          </p>

          <Link
            to="/agencies"
            className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-[#D9B541] px-5 py-3 text-sm font-bold text-[#35170A]"
          >
            مشاهده جزئیات نمایندگان
            <ChevronLeft size={18} />
          </Link>
        </div>

        <div className="hidden rounded-[26px] bg-white/10 p-5 lg:block">
          <IranMap
            data={iranMapEmptyData}
            colorRange="217,181,65"
            width="100%"
            textColor="#8A641B"
            deactiveProvinceColor="#FBF7EF"
            selectedProvinceColor="#D9B541"
          />
        </div>
      </div>
    </section>
  );
}
