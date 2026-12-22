import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { selectUser } from "../../../redux/userSlice.js";
import SiteNavbar from "../../../components/layout/SiteNavbar.jsx";
import { Button, Spinner } from "../../../components/ui/index.js";
import api from "../../../services/api.js";
import {
  formatTime,
  parseTimeToMinutes,
} from "../../home/utils/bookingUtils.js";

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

function BookingSummaryPage() {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const user = useSelector(selectUser);
  const checkoutActive = useRef(false);
  const [isPaying, setIsPaying] = useState(false);
  const [paymentMessage, setPaymentMessage] = useState("");
  const [paymentError, setPaymentError] = useState("");
  const [requestVersion, setRequestVersion] = useState(0);
  const [request, setRequest] = useState({
    bookingId: "",
    version: -1,
    booking: null,
    error: "",
  });

  useEffect(() => {
    let isActive = true;

    async function loadBooking() {
      try {
        const response = await api.get(`/booking/${bookingId}`);
        const booking = response.data?.booking;
        if (!booking || typeof booking !== "object")
          throw new Error("Booking details were not returned.");
        if (isActive)
          setRequest({
            bookingId,
            version: requestVersion,
            booking,
            error: "",
          });
      } catch (error) {
        if (isActive) {
          setRequest({
            bookingId,
            version: requestVersion,
            booking: null,
            error:
              error.response?.data?.message ||
              error.message ||
              "We could not load this booking. Please try again.",
          });
        }
      }
    }

    loadBooking();
    return () => {
      isActive = false;
    };
  }, [bookingId, requestVersion]);

  const isLoading =
    request.bookingId !== bookingId ||
    request.version !== requestVersion ||
    (!request.booking && !request.error);
  const booking = request.booking;
  const venue =
    booking?.venueId && typeof booking.venueId === "object"
      ? booking.venueId
      : null;
  const openingMinutes = parseTimeToMinutes(venue?.availability?.openingTime);
  const closingMinutes = parseTimeToMinutes(venue?.availability?.closingTime);
  const venueHours =
    openingMinutes !== null && closingMinutes !== null
      ? `${formatTime(openingMinutes)} – ${formatTime(closingMinutes)}`
      : "Not listed";
  const date = booking?.bookingDate ? new Date(booking.bookingDate) : null;

  async function handleConfirmBooking() {
    if (checkoutActive.current) return;

    setPaymentError("");
    setPaymentMessage("");
    if (!window.Razorpay) {
      setPaymentError(
        "Payment checkout is unavailable. Please refresh and try again.",
      );
      return;
    }

    checkoutActive.current = true;
    setIsPaying(true);

    try {
      const orderResponse = await api.post("/payments/create-order", {
        bookingId: booking._id,
      });
      console.log("Order response:", orderResponse);
      const order = orderResponse.data.booking;
      const razorpay = new window.Razorpay({
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        order_id: order.orderId,
        name: "BookMyVenue",
        description: "Venue Booking Advance Payment",
        prefill: { name: user?.name || "", email: user?.email || "" },
        theme: { color: "#176c54" },
        handler: async (response) => {
          console.log("Payment response:", response);
          setPaymentError("");
          setPaymentMessage("Verifying your payment…");
          try {
            await api.post("/payments/verify-order", {
              bookingId: booking._id,
              orderId: response.razorpay_order_id,
              paymentId: response.razorpay_payment_id,
              signature: response.razorpay_signature,
            });
            setPaymentMessage("Payment successful. Your booking is confirmed.");
            setRequest((current) => ({
              ...current,
              booking: { ...current.booking, status: "confirmed" },
            }));
            navigate(`/bookings/${bookingId}/summary`, { replace: true });
          } catch {
            try {
              const statusResponse = await api.get(`/booking/${bookingId}`);
              const latestBooking = statusResponse.data.booking;
              setRequest((current) => ({ ...current, booking: latestBooking }));
              if (latestBooking.status === "confirmed") {
                setPaymentMessage(
                  "Payment successful. Your booking is confirmed.",
                );
                navigate(`/bookings/${bookingId}/summary`, { replace: true });
              } else {
                setPaymentError(
                  "Payment was received, but confirmation is still pending. Please check your booking status before retrying.",
                );
              }
            } catch {
              setPaymentError(
                "We could not verify the payment or check the booking status. Please check your booking before trying again.",
              );
            }
          } finally {
            checkoutActive.current = false;
            setIsPaying(false);
          }
        },
        modal: {
          ondismiss: () => {
            checkoutActive.current = false;
            setIsPaying(false);
            setPaymentMessage("");
            setPaymentError(
              "Payment was cancelled. You can try again when ready.",
            );
          },
        },
      });

      razorpay.on("payment.failed", (response) => {
        setPaymentError(
          response.error?.description || "Payment failed. Please try again.",
        );
      });
      razorpay.open();
    } catch (error) {
      checkoutActive.current = false;
      setIsPaying(false);
      setPaymentError(
        error.response?.data?.message ||
          error.message ||
          "We could not start checkout. Please try again.",
      );
    }
  }

  return (
    <div className="app-shell">
      <SiteNavbar />
      <main className="content-container venue-details-main booking-summary-main">
        {isLoading && (
          <div className="status-panel">
            <Spinner label="Loading booking summary" />
            <p>Loading booking summary…</p>
          </div>
        )}

        {!isLoading && request.error && (
          <div className="status-panel status-panel--error" role="alert">
            <h1>Unable to load booking</h1>
            <p>{request.error}</p>
            <Button
              onClick={() => setRequestVersion((version) => version + 1)}
              type="button"
            >
              Try again
            </Button>
          </div>
        )}

        {!isLoading && booking && (
          <section
            className="booking-summary"
            aria-labelledby="booking-summary-heading"
          >
            <div className="booking-summary__heading">
              <p className="eyebrow">Booking summary</p>
              <h1 id="booking-summary-heading">Review your booking</h1>
            </div>
            <dl className="booking-summary__details">
              <div className="booking-summary__detail">
                <dt>Booking ID</dt>
                <dd>#{booking._id || booking.id || bookingId}</dd>
              </div>
              <div className="booking-summary__detail booking-summary__detail--venue">
                <dt>Venue</dt>
                <dd>{venue?.name || "Venue"}</dd>
              </div>
              <div className="booking-summary__detail">
                <dt>Location</dt>
                <dd>
                  {[venue?.location, venue?.city, venue?.state]
                    .filter(Boolean)
                    .join(", ") || "Not listed"}
                </dd>
              </div>
              <div className="booking-summary__detail">
                <dt>Venue hours</dt>
                <dd>{venueHours}</dd>
              </div>
              <div className="booking-summary__detail">
                <dt>Booking date</dt>
                <dd>
                  {date && !Number.isNaN(date.getTime())
                    ? dateFormatter.format(date)
                    : "Not listed"}
                </dd>
              </div>
              <div className="booking-summary__detail">
                <dt>Booking type</dt>
                <dd>
                  {booking.bookingType === "hourly" ? "Per hour" : "Per day"}
                </dd>
              </div>
              {booking.bookingType === "hourly" && (
                <div className="booking-summary__detail">
                  <dt>Selected time</dt>
                  <dd>{booking.bookingTime || "Not listed"}</dd>
                </div>
              )}
              <div className="booking-summary__detail booking-summary__detail--amount">
                <dt>Amount</dt>
                <dd>
                  {Number.isFinite(Number(booking.amount))
                    ? inrFormatter.format(booking.amount)
                    : "Not listed"}
                </dd>
              </div>
              {booking.advanceAmount != null && (
                <div className="booking-summary__detail booking-summary__detail--advance">
                  <dt>Advance amount</dt>
                  <dd>{inrFormatter.format(booking.advanceAmount)}</dd>
                </div>
              )}
            </dl>
            {(paymentMessage || booking.status === "confirmed") && (
              <p className="booking-payment-message" role="status">
                {paymentMessage ||
                  "Payment successful. Your booking is confirmed."}
              </p>
            )}
            {paymentError && (
              <p className="booking-payment-error" role="alert">
                {paymentError}
              </p>
            )}
            <Button
              className="booking-summary__confirm"
              disabled={isPaying || booking.status === "confirmed"}
              onClick={handleConfirmBooking}
              size="large"
              type="button"
            >
              {isPaying ? (
                <>
                  <Spinner label="Processing payment" size="small" />{" "}
                  Processing…
                </>
              ) : booking.status === "confirmed" ? (
                "Booking confirmed"
              ) : (
                "Confirm Booking"
              )}
            </Button>
          </section>
        )}
      </main>
    </div>
  );
}

export default BookingSummaryPage;
