import { motion } from "framer-motion";

export const SidebarItem = ({ icon: Icon, label, isActive }) => {
  return (
    <div className="relative group">
      <motion.div
        className={`flex items-center justify-center w-12 h-12 rounded-xl cursor-pointer transition-all duration-300 ease-in-out ${
          isActive
            ? "bg-gray-700 text-white scale-110 shadow-lg"
            : "text-gray-400 hover:bg-gray-800"
        }`}
        whileTap={{ scale: 0.95 }}
      >
        <Icon size={24} />
      </motion.div>

      <span className="absolute left-16 top-1/2 -translate-y-1/2 px-2 py-1 bg-gray-700 text-xs text-white rounded opacity-0 group-hover:opacity-100 transition z-50">
        {label}
      </span>
    </div>
  );
};
