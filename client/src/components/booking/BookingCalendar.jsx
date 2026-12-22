import { useState } from 'react'
import {
  getCalendarDates,
  getDateKey,
  isDateBookable,
  parseDateKey,
} from '../../features/home/utils/bookingUtils.js'

const weekdayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const monthFormatter = new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric' })
const dateFormatter = new Intl.DateTimeFormat('en-IN', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
  year: 'numeric',
})

function BookingCalendar({ availability, bookingType, selectedDate, onSelectDate }) {
  const [visibleMonth, setVisibleMonth] = useState(() => {
    const today = new Date()
    return new Date(today.getFullYear(), today.getMonth(), 1)
  })
  const todayKey = getDateKey(new Date())
  const dates = getCalendarDates(visibleMonth.getFullYear(), visibleMonth.getMonth())

  function changeMonth(offset) {
    setVisibleMonth((currentMonth) => (
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() + offset, 1)
    ))
  }

  return (
    <section className="booking-calendar" aria-label="Choose a booking date">
      <div className="booking-calendar__heading">
        <h3>Dates based on venue hours</h3>
        <div className="booking-calendar__month-controls">
          <button
            type="button"
            aria-label="Previous month"
            onClick={() => changeMonth(-1)}
          >
            ‹
          </button>
          <p aria-live="polite">{monthFormatter.format(visibleMonth)}</p>
          <button
            type="button"
            aria-label="Next month"
            onClick={() => changeMonth(1)}
          >
            ›
          </button>
        </div>
      </div>

      <div className="booking-calendar__grid" role="grid" aria-label={monthFormatter.format(visibleMonth)}>
        {weekdayLabels.map((weekday) => (
          <span className="booking-calendar__weekday" role="columnheader" key={weekday}>
            {weekday}
          </span>
        ))}
        {dates.map((dateKey, index) => {
          if (!dateKey) {
            return <span className="booking-calendar__empty" role="gridcell" key={`empty-${index}`} />
          }

          const date = parseDateKey(dateKey)
          const isToday = dateKey === todayKey
          const isSelected = dateKey === selectedDate
          const isBookable = isDateBookable(dateKey, availability, bookingType)
          const classes = [
            'booking-calendar__day',
            isToday && 'booking-calendar__day--today',
            isSelected && 'booking-calendar__day--selected',
            !isBookable && 'booking-calendar__day--disabled',
          ].filter(Boolean).join(' ')

          return (
            <span role="gridcell" key={dateKey}>
              <button
                className={classes}
                type="button"
                disabled={!isBookable}
                aria-pressed={isSelected}
                aria-label={dateFormatter.format(date)}
                onClick={() => onSelectDate(dateKey)}
              >
                {date.getDate()}
              </button>
            </span>
          )
        })}
      </div>
      <p className="booking-calendar__legend">
        <span className="booking-calendar__legend-dot" aria-hidden="true" /> Available dates follow the venue’s regular hours.
      </p>
    </section>
  )
}

export default BookingCalendar
