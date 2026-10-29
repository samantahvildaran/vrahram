import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import AppShell from "@/shell";
import GuestRoute from "@/routes/GuestRoute";
import ProtectedRoute from "@/routes/ProtectedRoute";
import { AdminOrdersPage, AdminOrderDetailPage } from "@/pages/orders/AdminOrdersPage";
import NotFound from "@/pages/NotFound";
import LoginPage from "@/pages/auth/LoginPage";
import HomeContentPage from "@/pages/content/HomeContentPage";
import PublicContentPage from "@/pages/content/PublicContentPage";
import { CoreForm, CoreList, PeoplePage } from "@/pages/core/CoreManagement";
import {
  BatchesPage,
  PrintPage,
  SerialsPage,
  VerificationLogsPage,
} from "@/pages/production/ProductionPages";
import {
  AccessPage,
  DashboardPage,
  ReportPage,
  SettingsPage,
  SupportAdmin,
} from "@/pages/system/SystemPages";
import { vrahramRequest } from "@/api/vrahram.api";
import { getUser, isAgencyContext } from "@/api/auth.api";

function ShellLayout() {
  return (
    <AppShell>
      <Outlet />
    </AppShell>
  );
}
function PanelContext({ context }: { context: "admin" | "agency" }) {
  const agency = isAgencyContext(getUser());
  return (context === "agency") === agency ? (
    <Outlet />
  ) : (
    <Navigate to={agency ? "/agency/dashboard" : "/admin/dashboard"} replace />
  );
}
function PermissionBoundary() {
  const { pathname } = useLocation();
  const user = getUser();
  if (user?.is_super_admin) return <Outlet />;
  const permissions = user?.permissions ?? [];
  const rules: [string, string][] = [
    ["/dashboard", "dashboard"],
    ["/products/features", "products.categories"],
    ["/products/workshops", "products.categories"],
    ["/products/categories", "products.categories"],
    ["/products/new", "products.create"],
    ["/products/", "products.update"],
    ["/products", "products.view"],
    ["/production/batches", "batches.view"],
    ["/production/serials", "serials.view"],
    ["/production/generate", "serials.generate"],
    ["/production/print", "serials.print"],
    ["/verifications/suspicious", "verifications.suspicious"],
    ["/verifications", "verifications.view"],
    ["/agencies/users", "agencies.users"],
    ["/agencies/new", "agencies.create"],
    ["/agencies", "agencies.view"],
    ["/users", "agencies.users"],
    ["/customers", "customers.view"],
    ["/orders", "orders.view"],
    ["/support", "support.view"],
    ["/reports/production", "reports.production"],
    ["/reports/verifications", "reports.verifications"],
    ["/reports/agencies", "reports.agencies"],
    ["/reports", "reports.verifications"],
    ["/access/users", "access.users"],
    ["/access/roles", "access.roles"],
    ["/access/permissions", "access.permissions"],
    ["/settings/general", "settings.general"],
    ["/content/homepage", "settings.general"],
    ["/content/about", "settings.general"],
    ["/content/contact", "settings.general"],
    ["/settings/sms", "settings.sms"],
    ["/settings/security", "settings.security"],
    ["/settings/payment", "settings.general"],
    ["/settings/activity-logs", "settings.activity_logs"],
  ];
  const rule = rules.find(
    ([suffix]) => pathname.endsWith(suffix) || pathname.includes(`${suffix}/`),
  );
  if (!rule || permissions.includes(rule[1])) return <Outlet />;
  return (
    <section className="rounded-2xl border border-red-200 bg-white p-8 text-center dark:border-red-900/60 dark:bg-[#111]">
      <h1 className="font-bold text-[#4A220E] dark:text-white">
        دسترسی مجاز نیست
      </h1>
      <p className="mt-2 text-sm text-gray-500">
        برای مشاهده این بخش، دسترسی لازم را ندارید.
      </p>
    </section>
  );
}
function AgencyProfilePage() {
  const [agency, setAgency] = useState<any>();
  const [error, setError] = useState("");
  useEffect(() => {
    vrahramRequest<any>("/profile")
      .then(setAgency)
      .catch((e) => setError(e.message));
  }, []);
  if (error)
    return <p className="rounded-xl bg-red-50 p-4 text-red-700">{error}</p>;
  if (!agency)
    return <p className="p-5 text-gray-500">در حال دریافت اطلاعات نمایندگی…</p>;
  const rows = [
    ["نام نمایندگی", agency.name],
    ["کد نمایندگی", agency.code],
    ["شماره موبایل", agency.mobile || "—"],
    ["ایمیل", agency.email || "—"],
    ["تعداد کاربران", Number(agency.users_count ?? 0).toLocaleString("fa-IR")],
    ["وضعیت", agency.status === "active" ? "فعال" : "غیرفعال"],
  ];
  return (
    <section className="rounded-2xl border border-[#D9B541]/25 bg-white p-5 shadow-sm dark:bg-[#111]">
      <h1 className="mb-5 text-xl font-bold text-[#4A220E] dark:text-white">
        اطلاعات نمایندگی
      </h1>
      <div className="overflow-x-auto rounded-xl border border-[#D9B541]/20">
        <table className="w-full min-w-[420px] text-right text-sm">
          <tbody>
            {rows.map(([label, value], index) => (
              <tr
                key={String(label)}
                className={
                  index % 2 === 0
                    ? "bg-[#D9B541]/[0.04] dark:bg-white/[0.025]"
                    : ""
                }
              >
                <th className="w-48 border-l border-[#D9B541]/15 px-4 py-3.5 font-bold text-[#6A4A14] dark:text-[#E9C95D]">
                  {label}
                </th>
                <td
                  className="px-4 py-3.5 font-medium text-gray-800 dark:text-gray-100"
                  dir={
                    label.includes("کد") ||
                    label.includes("موبایل") ||
                    label.includes("ایمیل")
                      ? "ltr"
                      : undefined
                  }
                >
                  {value}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
export default function App() {
  return (
    <Routes>
      <Route element={<GuestRoute />}>
        <Route path="/auth/login" element={<LoginPage />} />
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route element={<PanelContext context="admin" />}>
          <Route element={<PermissionBoundary />}>
            <Route path="/admin" element={<ShellLayout />}>
              <Route path="orders" element={<AdminOrdersPage />} />
              <Route path="orders/:id" element={<AdminOrderDetailPage />} />
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="products">
                <Route path="list" element={<CoreList kind="products" />} />
                <Route path="new" element={<CoreForm kind="products" />} />
                <Route path=":id/edit" element={<CoreForm kind="products" />} />
                <Route
                  path="categories/list"
                  element={<CoreList kind="categories" />}
                />
                <Route
                  path="categories/new"
                  element={<CoreForm kind="categories" />}
                />
                <Route
                  path="categories/:id/edit"
                  element={<CoreForm kind="categories" />}
                />
                <Route
                  path="features/list"
                  element={<CoreList kind="features" />}
                />
                <Route
                  path="features/new"
                  element={<CoreForm kind="features" />}
                />
                <Route
                  path="features/:id/edit"
                  element={<CoreForm kind="features" />}
                />
                <Route
                  path="workshops/list"
                  element={<CoreList kind="workshops" />}
                />
                <Route
                  path="workshops/new"
                  element={<CoreForm kind="workshops" />}
                />
                <Route
                  path="workshops/:id/edit"
                  element={<CoreForm kind="workshops" />}
                />
              </Route>
              <Route path="agencies">
                <Route index element={<CoreList kind="agencies" />} />
                <Route path="list" element={<CoreList kind="agencies" />} />
                <Route path="new" element={<CoreForm kind="agencies" />} />
                <Route path=":id/edit" element={<CoreForm kind="agencies" />} />
                <Route
                  path="users"
                  element={<PeoplePage kind="agency-users" />}
                />
              </Route>
              <Route path="customers">
                <Route index element={<PeoplePage kind="customers" />} />
                <Route path="list" element={<PeoplePage kind="customers" />} />
              </Route>
              <Route path="production">
                <Route path="batches" element={<BatchesPage />} />
                <Route path="serials" element={<SerialsPage />} />
                <Route path="generate" element={<BatchesPage />} />
                <Route path="print" element={<PrintPage />} />
              </Route>
              <Route path="verifications" element={<VerificationLogsPage />} />
              <Route
                path="verifications/suspicious"
                element={<VerificationLogsPage suspicious />}
              />
              <Route path="support" element={<SupportAdmin />} />
              <Route path="support/:id" element={<SupportAdmin />} />
              <Route
                path="reports/production"
                element={<ReportPage kind="production" />}
              />
              <Route
                path="reports/verifications"
                element={<ReportPage kind="verifications" />}
              />
              <Route
                path="reports/agencies"
                element={<ReportPage kind="agencies" />}
              />
              <Route
                path="access/users"
                element={<AccessPage kind="users" />}
              />
              <Route
                path="access/roles"
                element={<AccessPage kind="roles" />}
              />
              <Route
                path="access/permissions"
                element={<AccessPage kind="permissions" />}
              />
              <Route path="settings/general" element={<SettingsPage />} />
              <Route path="content/homepage" element={<HomeContentPage />} />
              <Route path="content/about" element={<PublicContentPage page="about" />} />
              <Route path="content/contact" element={<PublicContentPage page="contact" />} />
              <Route
                path="settings/sms"
                element={<SettingsPage section="sms" />}
              />
              <Route
                path="settings/security"
                element={<SettingsPage section="security" />}
              />
              <Route
                path="settings/payment"
                element={<SettingsPage section="payment" />}
              />
              <Route
                path="settings/activity-logs"
                element={<SettingsPage audit />}
              />
            </Route>
          </Route>
        </Route>
        <Route element={<PanelContext context="agency" />}>
          <Route element={<PermissionBoundary />}>
            <Route path="/agency" element={<ShellLayout />}>
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="products" element={<CoreList kind="products" />} />
              <Route
                path="products/list"
                element={<CoreList kind="products" />}
              />
              <Route path="production/batches" element={<BatchesPage />} />
              <Route path="production/serials" element={<SerialsPage />} />
              <Route path="production/print" element={<PrintPage />} />
              <Route path="verifications" element={<VerificationLogsPage />} />
              <Route
                path="verifications/suspicious"
                element={<VerificationLogsPage suspicious />}
              />
              <Route path="profile" element={<AgencyProfilePage />} />
              <Route
                path="users"
                element={<PeoplePage kind="agency-users" />}
              />
              <Route
                path="customers"
                element={<PeoplePage kind="customers" />}
              />
              <Route path="support" element={<SupportAdmin />} />
              <Route path="support/:id" element={<SupportAdmin />} />
              <Route
                path="reports"
                element={<ReportPage kind="verifications" />}
              />
            </Route>
          </Route>
        </Route>
      </Route>
      <Route path="/" element={<Navigate to="/auth/login" replace />} />
      <Route path="/auth" element={<Navigate to="/auth/login" replace />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
