import React from "react";
import { Sparkles } from "lucide-react";

const CollectionUserView = ({ isDark, user }) => (
  <div className={`min-h-screen transition-colors duration-300 ${isDark ? "bg-gray-900" : "bg-[#f7f6f1]"}`}>
    <div className="relative overflow-hidden min-h-screen flex items-center justify-center px-6">
      <div className={`absolute inset-0 ${isDark ? "bg-[radial-gradient(circle_at_top_left,_rgba(16,185,129,0.18),_transparent_32%),radial-gradient(circle_at_bottom_right,_rgba(59,130,246,0.16),_transparent_28%),linear-gradient(135deg,#111827,#0f172a,#052e2b)]" : "bg-[radial-gradient(circle_at_top_left,_rgba(16,185,129,0.18),_transparent_30%),radial-gradient(circle_at_bottom_right,_rgba(14,165,233,0.16),_transparent_28%),linear-gradient(135deg,#fffef7,#eefbf5,#ecfeff)]"}`} />
      <div className={`relative w-full max-w-4xl rounded-[32px] border shadow-2xl overflow-hidden ${isDark ? "bg-white/5 border-white/10 backdrop-blur-xl" : "bg-white/70 border-white/80 backdrop-blur-xl"}`}>
        <div className="relative px-8 py-16 md:px-16 md:py-20 text-center">
          <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border mb-8 ${isDark ? "bg-emerald-500/10 border-emerald-400/20 text-emerald-300" : "bg-emerald-50 border-emerald-200 text-emerald-700"}`}>
            <Sparkles className="w-4 h-4" />
            <span className="text-sm font-semibold tracking-wide">COLLECTION PORTAL</span>
          </div>
          <h1 className={`text-4xl md:text-6xl font-black tracking-tight ${isDark ? "text-white" : "text-gray-900"}`}>
            Welcome To
            <span className={`block mt-2 bg-gradient-to-r ${isDark ? "from-emerald-300 via-teal-300 to-cyan-300" : "from-emerald-600 via-teal-600 to-cyan-600"} bg-clip-text text-transparent`}>
              ATD Money
            </span>
          </h1>
          <p className={`mt-6 max-w-2xl mx-auto text-base md:text-lg leading-8 ${isDark ? "text-gray-300" : "text-gray-600"}`}>
            {user?.name ? `${user.name}, ` : ""}you are logged in successfully. Use the sidebar to access your collection workflow, assigned applicants, and agency tools.
          </p>
        </div>
      </div>
    </div>
  </div>
);

export default CollectionUserView;
