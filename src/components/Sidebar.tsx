import Link from "next/link";
import { 
  LayoutDashboard, 
  ReceiptIndianRupee, 
  CreditCard, 
  Building2, 
  Users, 
  Tags, 
  PieChart 
} from "lucide-react";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/transactions", label: "Transactions", icon: ReceiptIndianRupee },
  { href: "/accounts", label: "Accounts", icon: Building2 },
  { href: "/credit-cards", label: "Credit Cards", icon: CreditCard },
  { href: "/persons", label: "Person Ledger", icon: Users },
  { href: "/categories", label: "Categories", icon: PieChart },
  { href: "/tags", label: "Tags", icon: Tags },
];

export function Sidebar() {
  return (
    <div className="w-64 bg-slate-900 text-white min-h-screen p-4 flex flex-col gap-6">
      <div className="text-2xl font-bold px-4 mb-4">FinBase</div>
      <nav className="flex flex-col gap-1">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="flex items-center gap-3 px-4 py-2 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <item.icon size={20} />
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
