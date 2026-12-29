
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  Menu,
  LogOut,
  ShieldCheck,
  ArrowUpRight,
} from "lucide-react";
import api from "../services/api";

function Header({ title, description, onMenuClick }) {
  const navigate = useNavigate();

  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [alertCount, setAlertCount] = useState(null);

  const notificationRef = useRef(null);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setNotificationsOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === "Escape") {
        setNotificationsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  // Load alert count using authenticated Axios instance
  useEffect(() => {
    let active = true;

    async function loadAlertCount() {
      try {
        const response = await api.get("/alerts/summary");

        const result = response.data;
        const data = result?.data ?? result;

        const count =
          data?.open_alerts ??
          data?.total_open ??
          data?.open_count ??
          data?.total ??
          null;

        if (active && count !== null && Number.isFinite(Number(count))) {
          setAlertCount(Number(count));
        }
      } catch (error) {
        if (active) {
          setAlertCount(null);
        }
      }
    }

    loadAlertCount();

    return () => {
      active = false;
    };
  }, []);

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("forgeiq_token");
    localStorage.removeItem("forgeiq_session");
    localStorage.removeItem("forgeiq_user");

    navigate("/login", { replace: true });
  };

  // Navigate to alerts
  const openAlerts = () => {
    setNotificationsOpen(false);
    navigate("/alerts");
  };

  const userEmail = localStorage.getItem("forgeiq_user") || "Operator";

  const userLabel = userEmail.includes("@")
    ? userEmail.split("@")[0]
    : userEmail;

  return (
    <header className="sticky top-0 z-30 flex min-h-[76px] items-center justify-between gap-4 border-b border-[#303940] bg-[#14181C]/95 px-4 backdrop-blur-xl md:px-8">

      {/* Page Information */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          onClick={onMenuClick}
          className="rounded-lg p-2 text-slate-400 transition hover:bg-[#20272D] hover:text-white md:hidden"
          aria-label="Open navigation"
        >
          <Menu size={20} />
        </button>

        <div className="min-w-0">
          <h2 className="truncate text-base font-bold tracking-tight text-slate-100 md:text-lg">
            {title}
          </h2>

          <p className="mt-1 hidden text-[11px] text-slate-500 sm:block">
            {description}
          </p>
        </div>
      </div>

      {/* Header Actions */}
      <div className="flex shrink-0 items-center gap-3">

        {/* Notifications */}
        <div className="relative" ref={notificationRef}>
          <button
            onClick={() =>
              setNotificationsOpen((previous) => !previous)
            }
            className={`relative rounded-lg p-2.5 transition hover:bg-[#20272D] hover:text-white ${
              notificationsOpen
                ? "bg-[#20272D] text-white"
                : "text-slate-400"
            }`}
            aria-label="Notifications"
            aria-expanded={notificationsOpen}
            aria-haspopup="dialog"
          >
            <Bell size={19} />

            {alertCount === null || alertCount > 0 ? (
              <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#E05D5D]" />
            ) : null}
          </button>

          {notificationsOpen && (
            <div
              role="dialog"
              aria-label="Notifications panel"
              className="absolute right-0 top-full z-50 mt-3 w-[min(340px,calc(100vw-32px))] border border-[#303940] bg-[#14181C] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#303940] px-4 py-4">
                <div>
                  <h3 className="text-sm font-bold text-white">
                    Notifications
                  </h3>

                  <p className="mt-1 text-[11px] text-[#89959E]">
                    Operational alert overview
                  </p>
                </div>

                <ShieldCheck
                  size={19}
                  className="text-[#36B6A5]"
                />
              </div>

              <div className="px-4 py-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#9CA3AF]">
                    Open alerts
                  </span>

                  <span className="text-lg font-bold text-white">
                    {alertCount === null ? "—" : alertCount}
                  </span>
                </div>

                <p className="mt-3 text-xs leading-5 text-[#89959E]">
                  Review active supply chain alerts, investigate risks and
                  manage operational incidents.
                </p>

                <button
                  onClick={openAlerts}
                  className="mt-5 flex w-full items-center justify-between border border-[#303940] px-3 py-3 text-xs font-semibold text-[#36B6A5] transition hover:border-[#36B6A5]/50 hover:bg-[#36B6A5]/[0.05]"
                >
                  Open Alert Center
                  <ArrowUpRight size={15} />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Operator */}
        <div className="hidden max-w-32 truncate text-xs font-medium text-[#9CA3AF] sm:block">
          {userLabel}
        </div>

        {/* Logout */}
        <button
          onClick={handleLogout}
          title="Sign out"
          aria-label="Sign out"
          className="rounded-lg p-2.5 text-slate-400 transition hover:bg-[#E05D5D]/10 hover:text-[#E05D5D]"
        >
          <LogOut size={18} />
        </button>

      </div>
    </header>
  );
}

export default Header;
