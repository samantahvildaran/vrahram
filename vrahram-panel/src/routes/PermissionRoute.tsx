import { Outlet } from "react-router-dom";
import { getUser } from "@/api/auth.api";

type PermissionRouteProps = {
  permission: string;
};

export default function PermissionRoute({ permission }: PermissionRouteProps) {
  const user = getUser();

  if (!user?.is_super_admin && !user?.permissions?.includes(permission)) {
    return (
      <section className="rounded-3xl border border-red-200 bg-white p-8 text-center shadow-sm dark:border-red-900/60 dark:bg-[#111]">
        <h1 className="text-lg font-bold text-[#4A220E] dark:text-white">دسترسی مجاز نیست</h1>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">برای مشاهدهٔ این بخش، سطح دسترسی لازم را ندارید.</p>
      </section>
    );
  }

  return <Outlet />;
}
