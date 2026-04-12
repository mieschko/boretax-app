import dayjs from 'dayjs';
import { DateRange } from '../interfaces/date-range.interface';

export const getCurrentMonthDateRange = (): DateRange => {
  const date = dayjs();
  const startDate = date.startOf('month');
  const endDate = date.endOf('month');
  return {
    startDate: startDate.toISOString(),
    endDate: endDate.toISOString(),
  };
};

export const getPreviousMonthDateRange = (): DateRange => {
  const date = dayjs().subtract(1, 'month');
  const startDate = date.startOf('month');
  const endDate = date.endOf('month');
  return {
    startDate: startDate.toISOString(),
    endDate: endDate.toISOString(),
  };
};

export const startOfTheDay = (date: Date | string): string => {
  const jsDate = dayjs(date);
  return jsDate.startOf('day').toISOString();
};

export const endOfTheDay = (date: Date | string): string => {
  const jsDate = dayjs(date);
  return jsDate.endOf('day').toISOString();
};