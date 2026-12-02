import {
  cloneElement,
  isValidElement,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';

export default function Tooltip({
  content,
  placement = 'top',
  children,
  disabled = false,
  className = '',
}) {
  const tooltipId = useId();
  const triggerRef = useRef(null);
  const [visible, setVisible] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0, resolvedPlacement: placement });

  const updatePosition = useCallback(() => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const margin = 8;
    const estWidth = 220;
    const estHeight = 36;

    let resolved = placement;
    if (placement === 'top' && rect.top < estHeight + margin) {
      resolved = 'bottom';
    } else if (
      placement === 'bottom' &&
      window.innerHeight - rect.bottom < estHeight + margin
    ) {
      resolved = 'top';
    } else if (placement === 'right' && window.innerWidth - rect.right < estWidth) {
      resolved = 'top';
    } else if (placement === 'left' && rect.left < estWidth) {
      resolved = 'top';
    }

    let top = rect.top - margin;
    let left = rect.left + rect.width / 2;

    if (resolved === 'bottom') {
      top = rect.bottom + margin;
      left = rect.left + rect.width / 2;
    } else if (resolved === 'right') {
      top = rect.top + rect.height / 2;
      left = rect.right + margin;
    } else if (resolved === 'left') {
      top = rect.top + rect.height / 2;
      left = rect.left - margin;
    }

    let clampedLeft = left;
    if (resolved === 'top' || resolved === 'bottom') {
      const halfWidth = 120;
      clampedLeft = Math.max(
        12 + halfWidth,
        Math.min(window.innerWidth - 12 - halfWidth, left),
      );
    } else {
      clampedLeft = Math.max(12, Math.min(window.innerWidth - 12, left));
    }
    setCoords({ top, left: clampedLeft, resolvedPlacement: resolved });
  }, [placement]);

  const show = useCallback(() => {
    if (!content || disabled) return;
    updatePosition();
    setVisible(true);
  }, [content, disabled, updatePosition]);

  const hide = useCallback(() => {
    setVisible(false);
  }, []);

  useEffect(() => {
    if (!visible) return undefined;

    const handleDismiss = () => setVisible(false);
    const handleKey = (e) => {
      if (e.key === 'Escape') setVisible(false);
    };

    window.addEventListener('scroll', handleDismiss, true);
    window.addEventListener('resize', handleDismiss);
    document.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('scroll', handleDismiss, true);
      window.removeEventListener('resize', handleDismiss);
      document.removeEventListener('keydown', handleKey);
    };
  }, [visible]);

  if (!content) {
    return children;
  }

  const getTransform = () => {
    if (coords.resolvedPlacement === 'bottom') {
      return 'translate(-50%, 0)';
    }
    if (coords.resolvedPlacement === 'right') {
      return 'translate(0, -50%)';
    }
    if (coords.resolvedPlacement === 'left') {
      return 'translate(-100%, -50%)';
    }
    return 'translate(-50%, -100%)';
  };

  const childIsDisabledElement =
    isValidElement(children) && Boolean(children.props?.disabled);

  const enhancedChild =
    isValidElement(children) && !childIsDisabledElement
      ? cloneElement(children, {
          'aria-describedby': visible ? tooltipId : children.props?.['aria-describedby'],
        })
      : children;

  return (
    <>
      <span
        ref={triggerRef}
        className={`gcdms-tooltip-trigger ${className}`}
        tabIndex={childIsDisabledElement ? 0 : undefined}
        aria-describedby={visible && childIsDisabledElement ? tooltipId : undefined}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
        onTouchStart={() => {
          if (visible) {
            hide();
          } else {
            show();
          }
        }}
      >
        {enhancedChild}
      </span>

      {visible &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            id={tooltipId}
            role="tooltip"
            className="gcdms-tooltip-portal"
            style={{
              top: coords.top,
              left: coords.left,
              transform: getTransform(),
            }}
          >
            {content}
          </div>,
          document.body,
        )}
    </>
  );
}
