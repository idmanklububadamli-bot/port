import { Bell, Search } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export function TopNav() {
  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shadow-sm shrink-0">
      <div className="flex items-center bg-slate-100 rounded-full px-4 py-2 w-96">
        <Search className="w-4 h-4 text-slate-400 mr-2" />
        <input 
          type="text" 
          placeholder="Search ships, ports, calls..." 
          className="bg-transparent border-none outline-none text-sm w-full"
        />
      </div>
      <div className="flex items-center space-x-6">
        <button className="text-slate-500 hover:text-slate-700 relative">
          <Bell className="w-5 h-5" />
          <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full"></span>
        </button>
        <div className="flex items-center space-x-3 border-l pl-6 border-slate-200">
          <div className="text-right">
            <p className="text-sm font-semibold text-slate-900">Demo Admin</p>
            <p className="text-xs text-slate-500">admin@beacon52.com</p>
          </div>
          <Avatar>
            <AvatarImage src="" />
            <AvatarFallback className="bg-blue-100 text-blue-700 font-medium">AD</AvatarFallback>
          </Avatar>
        </div>
      </div>
    </header>
  );
}
