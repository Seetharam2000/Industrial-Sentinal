
import {
  Bell,
  Search,
  Menu,
  Activity,
} from "lucide-react";

function Header({ title, description, onMenuClick }) {
  return (
    <header className="sticky top-0 z-30 flex min-h-[82px] items-center justify-between gap-4 border-b border-[#303940] bg-[#14181C]/95 px-4 backdrop-blur-xl md:px-8">

      {/* PAGE TITLE */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          onClick={onMenuClick}
          className="rounded-lg border border-[#303940] p-2 text-slate-400 transition hover:bg-[#20272D] hover:text-white md:hidden"
          aria-label="Open navigation"
        >
          <Menu size={20} />
        </button>

        <div className="hidden h-9 w-9 items-center justify-center rounded-lg border border-[#303940] bg-[#191E23] sm:flex">
          <Activity size={18} className="text-[#36B6A5]" />
        </div>

        <div className="min-w-0">
          <h2 className="truncate text-base font-bold tracking-tight text-slate-100 md:text-lg">
            {title}
          </h2>

          <p className="mt-1 hidden text-[11px] text-slate-500 sm:block">
            {description}
          </p>
        </div>
      </div>

      {/* HEADER ACTIONS */}
      <div className="flex shrink-0 items-center gap-3">

        {/* OPERATIONAL STATUS */}
        <div className="hidden items-center gap-2 rounded-lg border border-[#36B6A5]/20 bg-[#36B6A5]/[0.06] px-3 py-2 lg:flex">
          <span className="h-1.5 w-1.5 rounded-full bg-[#36B6A5]" />

          <span className="text-[9px] font-bold tracking-[0.12em] text-[#58C8B8]">
            OPERATIONAL
          </span>
        </div>

        {/* SEARCH */}
        <div className="hidden items-center gap-2 rounded-lg border border-[#303940] bg-[#191E23] px-3 py-2 transition focus-within:border-[#36B6A5]/50 sm:flex">
          <Search size={15} className="text-slate-500" />

          <input
            type="text"
            placeholder="Search operations..."
            className="w-28 bg-transparent text-xs text-slate-200 outline-none placeholder:text-slate-600 md:w-40"
          />

          <span className="rounded border border-[#303940] px-1.5 py-0.5 text-[9px] text-slate-600">
            /
          </span>
        </div>

        {/* NOTIFICATIONS */}
        <button
          className="relative rounded-lg border border-transparent p-2.5 text-slate-400 transition hover:border-[#303940] hover:bg-[#191E23] hover:text-white"
          aria-label="Notifications"
        >
          <Bell size={18} />

          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#E05D5D]" />
        </button>

        {/* OPERATOR */}
        <div className="flex items-center gap-2 rounded-lg border border-[#303940] bg-[#191E23] p-1.5 pr-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#36B6A5]/20 bg-[#36B6A5]/10 text-[11px] font-bold text-[#58C8B8]">
            OP
          </div>

          <div className="hidden sm:block">
            <p className="text-[11px] font-semibold text-slate-200">
              Operator
            </p>

            <p className="text-[9px] text-slate-500">
              Administrator
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
