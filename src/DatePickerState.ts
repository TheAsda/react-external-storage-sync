import { Store } from './store';

export class DatePickerState {
  selectedDate: Store<Date | undefined>;
  isOpen: Store<boolean>;
  displayedMonth: Store<number>;
  displayedYear: Store<number>;

  constructor() {
    this.selectedDate = new Store(undefined);
    this.isOpen = new Store(false);
    const now = new Date();
    this.displayedMonth = new Store(now.getMonth());
    this.displayedYear = new Store(now.getFullYear());
  }

  open() {
    this.isOpen.set(true);
    const displayedDate = this.selectedDate.get() ?? new Date();
    this.displayedMonth.set(displayedDate.getMonth());
    this.displayedYear.set(displayedDate.getFullYear());
  }

  close() {
    this.isOpen.set(false);
  }

  nextMonth() {
    const currentMonth = this.displayedMonth.get();
    const currentYear = this.displayedYear.get();
    let nextMonth = currentMonth + 1;
    let nextYear = currentYear;
    if (nextMonth > 11) {
      nextYear += 1;
      nextMonth = 0;
    }
    this.displayedMonth.set(nextMonth);
    this.displayedYear.set(nextYear);
  }

  prevMonth() {
    const currentMonth = this.displayedMonth.get();
    const currentYear = this.displayedYear.get();
    let prevMonth = currentMonth - 1;
    let prevYear = currentYear;
    if (prevMonth < 0) {
      prevYear -= 1;
      prevMonth = 11;
    }
    this.displayedMonth.set(prevMonth);
    this.displayedYear.set(prevYear);
  }

  selectDate(date: Date) {
    this.selectedDate.set(date);
    this.close();
  }

  clear() {
    this.selectedDate.set(undefined);
  }
}
