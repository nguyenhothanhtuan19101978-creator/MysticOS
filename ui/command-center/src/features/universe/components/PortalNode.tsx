import { motion } from "framer-motion";

export default function PortalNode() {
  return (
    <motion.div
      className="portal-node"
      whileHover={{
        scale: 1.08,
        boxShadow: "0 0 80px rgba(34,211,238,.9)"
      }}
      whileTap={{
        scale: 0.96
      }}
      transition={{
        type: "spring",
        stiffness: 180,
        damping: 18
      }}
    >
      <div className="portal-ring" />

      <div className="portal-core">
        ENTER
      </div>
    </motion.div>
  );
}