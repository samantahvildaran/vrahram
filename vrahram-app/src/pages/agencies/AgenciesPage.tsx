import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import { IranMap } from "react-iran-map";
import "react-iran-map/dist/esm/components/mapSvg/iran-map.css";
import { api } from "@/api/client";
import { card } from "@/components/ui/ui.styles";
import { iranMapDataForAgencies } from "@/utils/iranMap";

type Agency = {
  id: number;
  name: string;
  province: string;
  city: string;
  address?: string;
  phone?: string;
  mobile?: string;
};

export function AgenciesPage() {
  const [agencies, setAgencies] = useState<Agency[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api<Agency[]>("/app/agencies")
      .then(setAgencies)
      .catch((requestError) => setError(requestError.message));
  }, []);

  const mapData = iranMapDataForAgencies(agencies);

  return (
    <section className="mt-12 scroll-mt-24" id="agencies">
      {error ? (
        <div className={`${card} text-sm text-rose-600`}>{error}</div>
      ) : (
        <div className="relative overflow-hidden rounded-[30px] bg-[#35170A] px-6 py-8 text-white shadow-xl shadow-[#35170A]/15 sm:px-10 sm:py-10">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#D9B541]/15 blur-3xl" />

          <div className="relative grid items-center gap-7 lg:grid-cols-[.9fr_1.1fr]">
            <div className="order-2 hidden rounded-3xl bg-[#FBF7EF]/5 p-4 lg:order-1 lg:block">
              <IranMap
                key={JSON.stringify(mapData)}
                data={mapData}
                colorRange="217, 181, 65"
                width="100%"
                textColor="#8A641B"
                deactiveProvinceColor="#FBF7EF"
                selectedProvinceColor="#D9B541"
                tooltipTitle="نمایندگی فعال"
              />
            </div>

            <div className="order-1 text-right lg:order-2">
              <span className="rounded-full border border-[#D9B541]/35 bg-[#D9B541]/10 px-3 py-1.5 text-[10px] font-bold text-[#E9C95D] sm:text-xs">
                پوشش سراسری ورهرام
              </span>

              <h2 className="mt-4 text-2xl font-black leading-[1.45] sm:text-4xl">
                نمایندگان رسمی و
                <br />
                <span className="text-[#D9B541]">معتبر ما در سراسر کشور</span>
              </h2>

              <p className="mt-3 max-w-xl text-sm leading-7 text-[#EADDBF]">
                شبکه‌ای گسترده از نمایندگان رسمی و معتبر ورهرام، آماده ارائه
                خدمات به شما هستند.
              </p>

              <Link
                to="/agencies"
                className="mt-5 inline-flex rounded-xl bg-[#D9B541] px-4 py-2 text-xs font-bold text-[#35170A]"
              >
                مشاهده جزئیات نمایندگان
                <ChevronLeft size={15} />
              </Link>
            </div>
          </div>
        </div>
      )}

      {!error && agencies.length > 0 && (
        <div className="mt-8 overflow-hidden rounded-[26px] border border-[#E8DCCB] bg-white shadow-sm">
          <div className="border-b border-[#E8DCCB] bg-[#F7F0E5] px-5 py-4">
            <h2 className="text-lg font-black">فهرست نمایندگان رسمی</h2>
            <p className="mt-1 text-xs text-[#796957]">
              اطلاعات تماس و نشانی نمایندگان فعال ورهرام
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-right text-sm">
              <thead className="bg-[#FBF7EF] text-[#8A641B]">
                <tr>
                  <th className="px-5 py-3 font-bold">ردیف</th>
                  <th className="px-5 py-3 font-bold">نام نمایندگی</th>
                  <th className="px-5 py-3 font-bold">استان</th>
                  <th className="px-5 py-3 font-bold">شهر</th>
                  <th className="px-5 py-3 font-bold">شماره تماس</th>
                  <th className="px-5 py-3 font-bold">نشانی</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#EFE4D3]">
                {agencies.map((agency, index) => (
                  <tr key={agency.id} className="transition hover:bg-[#FBF7EF]">
                    <td className="px-5 py-4 text-[#9A826B]">{index + 1}</td>
                    <td className="px-5 py-4 font-bold text-[#35170A]">
                      {agency.name}
                    </td>
                    <td className="px-5 py-4">{agency.province}</td>
                    <td className="px-5 py-4">{agency.city}</td>
                    <td dir="ltr" className="px-5 py-4 text-right">
                      {agency.phone || agency.mobile || "—"}
                    </td>
                    <td className="max-w-xs px-5 py-4 leading-6 text-[#665746]">
                      {agency.address || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
