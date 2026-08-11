import { useEffect, useMemo, useRef } from 'react';
import {
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  startOfMonth,
  startOfWeek,
} from 'date-fns';
import { DatePickerState } from './DatePickerState';
import { useStore } from './useStore';
import { useDraggable } from './useDraggable';
import './DatePicker.css';

const WEEK_STARTS_ON = 1 as const; // Monday

export function DatePicker() {
  const state = useMemo(() => new DatePickerState(), []);

  const selectedDate = useStore(state.selectedDate);
  const isOpen = useStore(state.isOpen);

  const popoverRef = useRef<HTMLDivElement>(null);
  const drag = useDraggable();

  useEffect(() => {
    const popover = popoverRef.current;
    if (!popover) {
      return;
    }
    const nativeIsOpen = popover.matches(':popover-open');
    if (isOpen && !nativeIsOpen) {
      popover.showPopover();
    } else if (!isOpen && nativeIsOpen) {
      popover.hidePopover();
    }
  }, [isOpen]);

  // Native dismissals (light-dismiss, Esc) bypass React state — reconcile here
  useEffect(() => {
    const el = popoverRef.current;
    if (!el) {
      return;
    }
    const onToggle = (event: ToggleEvent) => {
      const nativeIsOpen = event.newState === 'open';
      if (state.isOpen.get() !== nativeIsOpen) {
        if (nativeIsOpen) {
          state.open();
        } else {
          state.close();
        }
      }
    };
    el.addEventListener('toggle', onToggle);
    return () => el.removeEventListener('toggle', onToggle);
  }, [state]);

  return (
    <>
      <div
        className="dp-trigger-wrap"
        style={drag.style}
        {...drag.handlers}
      >
        <button
          popoverTarget="dp-popover"
          popoverTargetAction="toggle"
          className={`dp-trigger${selectedDate ? ' dp-trigger-with-clear' : ''}`}
        >
          {selectedDate ? format(selectedDate, 'MMM d, yyyy') : 'Select Date'}
        </button>
        {selectedDate && (
          <button
            type="button"
            className="dp-clear"
            aria-label="Clear date"
            onClick={() => state.clear()}
          >
            ✕
          </button>
        )}
      </div>
      <div
        id="dp-popover"
        popover="auto"
        ref={popoverRef}
        className="dp-popover"
      >
        {isOpen && <Calendar state={state} />}
      </div>
    </>
  );
}

function Calendar(props: { state: DatePickerState }) {
  const { state } = props;

  const displayedMonth = useStore(state.displayedMonth);
  const displayedYear = useStore(state.displayedYear);
  const selectedDate = useStore(state.selectedDate);

  const monthDate = new Date(displayedYear, displayedMonth);

  const monthStart = startOfMonth(monthDate);
  const monthEnd = endOfMonth(monthDate);
  const gridStart = startOfWeek(monthStart, { weekStartsOn: WEEK_STARTS_ON });
  const gridEnd = endOfWeek(monthEnd, { weekStartsOn: WEEK_STARTS_ON });
  const days = eachDayOfInterval({ start: gridStart, end: gridEnd });

  const weekdays = days.slice(0, 7).map((d) => format(d, 'EEE'));
  const today = new Date();

  return (
    <div className="dp-calendar">
      <div className="dp-top-bar">
        <button
          className="dp-nav"
          aria-label="Previous month"
          onClick={() => state.prevMonth()}
        >
          ◀️
        </button>
        <span className="dp-month-label">{format(monthDate, 'MMMM yyyy')}</span>
        <div className="dp-top-bar-actions">
          <button
            className="dp-nav"
            aria-label="Next month"
            onClick={() => state.nextMonth()}
          >
            ▶️
          </button>
          <button
            className="dp-nav"
            aria-label="Close"
            onClick={() => state.close()}
          >
            ✕
          </button>
        </div>
      </div>
      <div className="dp-weekdays">
        {weekdays.map((wd) => (
          <span key={wd} className="dp-weekday">
            {wd}
          </span>
        ))}
      </div>
      <div className="dp-grid">
        {days.map((day) => {
          const isOut = !isSameMonth(day, monthDate);
          const isSelected = selectedDate
            ? isSameDay(day, selectedDate)
            : false;
          const isToday = isSameDay(day, today);

          const classNames = [
            'dp-day',
            isOut && 'dp-day-out',
            isSelected && 'dp-day-selected',
            isToday && 'dp-day-today',
          ]
            .filter(Boolean)
            .join(' ');

          return (
            <button
              key={day.toISOString()}
              type="button"
              className={classNames}
              onClick={() => state.selectDate(day)}
            >
              {format(day, 'd')}
            </button>
          );
        })}
      </div>
    </div>
  );
}
