import Chart from 'react-apexcharts';
import { motion } from 'framer-motion';
import { BarChart3, Info } from 'lucide-react';
import EmptyState from './EmptyState';
import LoadingSkeleton from './LoadingSkeleton';
import Tooltip from './Tooltip';

export default function ChartCard({
  title,
  subtitle,
  infoTooltip,
  actions,
  type = 'area',
  series = [],
  options = {},
  height = 280,
  loading = false,
  empty = false,
  emptyMessage = 'No chart data available for the selected range.',
  footer,
}) {
  const compactHeight =
    typeof height === 'number' ? Math.max(170, Math.round(height * 0.78)) : height;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="gcdms-card h-100 d-flex flex-column"
    >
      <div className="gcdms-card__header">
        <div className="min-w-0">
          <div className="d-flex align-items-center gap-2">
            <h2 className="gcdms-section-title">{title}</h2>
            {infoTooltip && (
              <Tooltip content={infoTooltip} placement="top">
                <button
                  type="button"
                  className="gcdms-info-icon-btn"
                  aria-label={`About ${title}`}
                >
                  <Info size={13} aria-hidden="true" />
                </button>
              </Tooltip>
            )}
          </div>
          {subtitle && (
            <p
              className="mb-0 mt-1"
              style={{
                fontSize: 'var(--gcdms-text-sm)',
                color: 'var(--gcdms-ink-secondary)',
              }}
            >
              {subtitle}
            </p>
          )}
        </div>
        {actions && (
          <div className="d-flex flex-wrap align-items-center gap-2">
            {actions}
          </div>
        )}
      </div>

      <div className="gcdms-card__body flex-grow-1 d-flex flex-column justify-content-center">
        {loading ? (
          <LoadingSkeleton variant="chart" height={compactHeight} />
        ) : empty || series.length === 0 ? (
          <EmptyState
            icon={BarChart3}
            title="No analytics data"
            message={emptyMessage}
          />
        ) : (
          <Chart
            type={type}
            series={series}
            options={options}
            height={compactHeight}
            width="100%"
          />
        )}
      </div>

      {footer && <div className="gcdms-table-card__footer">{footer}</div>}
    </motion.div>
  );
}
