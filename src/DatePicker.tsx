import { useLayoutEffect, useMemo, useRef } from 'react';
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
import './DatePicker.css';

const WEEK_STARTS_ON = 1 as const; // Monday

export function DatePicker() {
  const state = useMemo(() => new DatePickerState(), []);

  const selectedDate = useStore(state.selectedDate);
  const isOpen = useStore(state.isOpen);

  const ref = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) {
      return;
    }
    if (isOpen) {
      dialog.showModal();
    } else {
      dialog.close();
    }
  }, [isOpen]);

  return (
    <>
      <div className="dp-trigger-wrap">
        <button
          className={`dp-trigger${selectedDate ? ' dp-trigger-with-clear' : ''}`}
          onClick={() => state.open()}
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
      <dialog ref={ref} className="dp-dialog">
        {isOpen && <Calendar state={state} />}
      </dialog>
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
