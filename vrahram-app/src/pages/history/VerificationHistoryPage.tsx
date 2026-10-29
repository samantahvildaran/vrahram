import { useEffect, useState } from "react";
import { api } from "@/api/client";
import { card } from "@/components/ui/ui.styles";

export function VerificationHistoryPage() {
  const [x, setX] = useState<any[]>([]);
  useEffect(() => {
    api<any>("/app/verification-history").then((v) => setX(v.data || []));
  }, []);
  return (
    <section className={card}>
      <h1 className="mb-5 text-2xl font-black">تاریخچه استعلام</h1>
      {x.length ? (
        x.map((i) => (
          <div className="flex justify-between border-b py-4" key={i.id}>
            <span>{i.serial_number}</span>
            <b>{i.result}</b>
          </div>
        ))
      ) : (
        <p className="text-[#796957]">
          هنوز استعلامی به حساب شما متصل نشده است.
        </p>
      )}
    </section>
  );
}
