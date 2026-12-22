import { useState } from "react";
import { useNavigate } from "react-router-dom";
import BookingCalendar from "./BookingCalendar.jsx";
import { Button } from "../ui/index.js";
import api from "../../services/api.js";
import {
  formatTime,
  generateTimeSlots,
  getDefaultBookingType,
  getSupportedBookingTypes,
  isDateBookable,
  parseDateKey,
  parseTimeToMinutes,
} from "../../features/home/utils/bookingUtils.js";

const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});
const dateFormatter = new Intl.DateTimeFormat("en-IN", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

function BookingPanel({ venue }) {
  const navigate = useNavigate();
  const availability = venue.availability || {};
  const bookingTypes = getSupportedBookingTypes(venue.bookingTypes);
  const [bookingType, setBookingType] = useState(() =>
    getDefaultBookingType(venue.bookingTypes),
  );
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedSlotStart, setSelectedSlotStart] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const timeSlots =
    selectedDate && bookingType === "hourly"
      ? generateTimeSlots(availability, selectedDate)
      : [];
  const selectedSlot = timeSlots.find(
    (slot) => slot.startMinutes === selectedSlotStart,
  );
  const canProceed =
    bookingType === "daily"
      ? Boolean(selectedDate)
      : bookingType === "hourly"
        ? Boolean(selectedDate && selectedSlot)
        : false;
  const selectedRate =
    bookingType === "daily"
      ? `${inrFormatter.format(venue.pricePerDay)} / day`
      : bookingType === "hourly"
        ? `${inrFormatter.format(venue.pricePerHour)} / hour`
        : "";

  function handleBookingTypeChange(nextType) {
    if (nextType === bookingType) return;

    const dateStillEligible =
      selectedDate && isDateBookable(selectedDate, availability, nextType);

    setBookingType(nextType);
    setSelectedSlotStart(null);
    if (!dateStillEligible) setSelectedDate("");
  }

  function handleDateSelect(dateKey) {
    setSelectedDate(dateKey);
    setSelectedSlotStart(null);
  }

  async function handleProceed() {
    if (
      !selectedDate ||
      !bookingType ||
      (bookingType === "hourly" && !selectedSlot)
    ) {
      setBookingError(
        "Choose a booking date and type, and select an available time for hourly bookings.",
      );
      return;
    }

    setBookingError("");
    setIsSubmitting(true);
    try {
      const response = await api.post("/booking", {
        venueId: venue._id || venue.id,
        bookingDate: selectedDate,
        bookingType,
        ...(bookingType === "hourly"
          ? { bookingTime: selectedSlot.label }
          : {}),
      });
      console.log(response);

      const bookingId =
        response.data?.booking?._id || response.data?.booking?.id;
      if (!bookingId)
        throw new Error(
          "The booking was created, but its ID was not returned.",
        );
      navigate(`/bookings/${bookingId}/summary`);
    } catch (error) {
      setBookingError(
        error.response?.data?.message ||
          error.response?.data?.error ||
          error.message ||
          "We could not create your booking. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const chosenDate = selectedDate ? parseDateKey(selectedDate) : null;
  const workingDays = (availability.workingDays || [])
    .map((day) => day.charAt(0).toUpperCase() + day.slice(1))
    .join(", ");
  const openingMinutes = parseTimeToMinutes(availability.openingTime);
  const closingMinutes = parseTimeToMinutes(availability.closingTime);
  const hoursLabel =
    openingMinutes !== null && closingMinutes !== null
      ? `${formatTime(openingMinutes)} – ${formatTime(closingMinutes)}`
      : "Hours not listed";

  return (
    <section className="booking-panel" aria-labelledby="booking-heading">
      <div className="booking-panel__heading">
        <div>
          <p className="eyebrow">Plan your visit</p>
          <h2 id="booking-heading">Choose a date and time</h2>
        </div>
        {selectedRate && <p className="booking-panel__rate">{selectedRate}</p>}
      </div>

      {bookingTypes.length > 1 ? (
        <div
          className="booking-mode-picker"
          role="group"
          aria-label="Booking type"
        >
          <button
            className={
              bookingType === "daily"
                ? "booking-mode-picker__option is-selected"
                : "booking-mode-picker__option"
            }
            type="button"
            aria-pressed={bookingType === "daily"}
            onClick={() => handleBookingTypeChange("daily")}
          >
            Per day
          </button>
          <button
            className={
              bookingType === "hourly"
                ? "booking-mode-picker__option is-selected"
                : "booking-mode-picker__option"
            }
            type="button"
            aria-pressed={bookingType === "hourly"}
            onClick={() => handleBookingTypeChange("hourly")}
          >
            Per hour
          </button>
        </div>
      ) : (
        <p className="booking-panel__fixed-mode">
          {bookingType === "daily"
            ? "Daily booking"
            : bookingType === "hourly"
              ? "Hourly booking"
              : "Booking unavailable"}
        </p>
      )}

      {bookingTypes.length === 0 ? (
        <p className="booking-panel__notice">
          This venue has no bookable mode listed.
        </p>
      ) : (
        <div className="booking-panel__content">
          <BookingCalendar
            availability={availability}
            bookingType={bookingType}
            onSelectDate={handleDateSelect}
            selectedDate={selectedDate}
          />

          <div className="booking-panel__choices">
            {bookingType === "daily" && (
              <div className="booking-panel__prompt">
                <span className="booking-panel__prompt-icon" aria-hidden="true">
                  ◷
                </span>
                <div>
                  <h3>Full-day booking</h3>
                  <p>
                    {selectedDate
                      ? "Your selected date is ready."
                      : "Choose one available date on the calendar."}
                  </p>
                </div>
              </div>
            )}

            {bookingType === "hourly" && (
              <div className="booking-slots">
                <div className="booking-slots__heading">
                  <h3>
                    {selectedDate
                      ? "Available time slots"
                      : "Choose a date first"}
                  </h3>
                  {selectedDate && (
                    <span>
                      {inrFormatter.format(venue.pricePerHour)} / hour
                    </span>
                  )}
                </div>
                {!selectedDate && (
                  <p className="booking-panel__helper">
                    Select an available date to see its time slots.
                  </p>
                )}
                {selectedDate && timeSlots.length === 0 && (
                  <p className="booking-panel__helper">
                    No remaining time slots on this date.
                  </p>
                )}
                {timeSlots.length > 0 && (
                  <div className="booking-slots__list">
                    {timeSlots.map((slot) => (
                      <button
                        className={
                          selectedSlotStart === slot.startMinutes
                            ? "booking-slots__slot is-selected"
                            : "booking-slots__slot"
                        }
                        type="button"
                        key={slot.startMinutes}
                        aria-pressed={selectedSlotStart === slot.startMinutes}
                        onClick={() => {
                          setSelectedSlotStart(slot.startMinutes);
                        }}
                      >
                        {slot.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="booking-panel__schedule">
              <p>
                <span>Working days</span>
                <strong>{workingDays || "Not listed"}</strong>
              </p>
              <p>
                <span>Venue hours</span>
                <strong>{hoursLabel}</strong>
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="booking-panel__footer">
        {chosenDate && (
          <p className="booking-panel__summary">
            <strong>{dateFormatter.format(chosenDate)}</strong>
            {bookingType === "daily" && <span>Full day</span>}
            {bookingType === "hourly" && selectedSlot && (
              <span>{selectedSlot.label}</span>
            )}
          </p>
        )}
        <Button
          disabled={!canProceed || isSubmitting}
          onClick={handleProceed}
          type="button"
        >
          {isSubmitting ? "Creating booking…" : "Proceed to Pay"}
        </Button>
      </div>

      {bookingError && (
        <p className="auth-form__error" role="alert">
          {bookingError}
        </p>
      )}
    </section>
  );
}

export default BookingPanel;
