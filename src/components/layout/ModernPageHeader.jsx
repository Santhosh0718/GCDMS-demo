import { motion } from 'framer-motion';

export default function ModernPageHeader({
  eyebrow,
  title,
  subtitle,
  actions,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      className="gcdms-page-header"
    >
      <div className="min-w-0">
        {eyebrow && (
          <div className="gcdms-page-header__eyebrow">{eyebrow}</div>
        )}
        <h1 className="gcdms-page-header__title">{title}</h1>
        {subtitle && (
          <p className="gcdms-page-header__subtitle">{subtitle}</p>
        )}
      </div>

      {actions && (
        <div className="d-flex flex-wrap align-items-center gap-2">
          {actions}
        </div>
      )}
    </motion.div>
  );
}
