import React, { useState, useEffect } from "react";
   
import { loadStripe } from "@stripe/stripe-js";
import {
  Elements,
  CardElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";
import { FiCreditCard } from "react-icons/fi";

interface BookingFormData {
  name: string;
  email: string;
  eventDate: string;
  eventType: string;
  details: string;
}

// Stripe Promise
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

const EVENT_BOOKING_FEE = 50.00; // A $50 deposit for event bookings

// Reusable styles
const inputStyles =
  "w-full p-3 mt-2 bg-transparent text-brandEarth border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brandRose focus:border-transparent transition-all font-sans";
const labelStyles =
  "text-xs font-bold font-sans uppercase tracking-widest text-brandEarth/70";

const EventBookingForm: React.FC<{ clientSecret: string }> = ({ clientSecret }) => {
  const [formData, setFormData] = useState<BookingFormData>({
    name: "",
    email: "",
    eventDate: "",
    eventType: "Wedding",
    details: "",
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const stripe = useStripe();
  const elements = useElements();

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({ ...prevData, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);
    setErrorMessage(null);

    const cardElement = elements.getElement(CardElement);
    if (!cardElement) {
      setErrorMessage("Card details are not available.");
      setIsProcessing(false);
      return;
    }

    const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
      payment_method: {
        card: cardElement,
        billing_details: {
          name: formData.name,
          email: formData.email,
        },
      },
    });

    if (error) {
      setErrorMessage(error.message ?? "An unexpected error occurred.");
      setIsProcessing(false);
      return;
    }

    if (paymentIntent?.status === "succeeded") {
      alert(
        `Thank you, ${formData.name}! Your $${EVENT_BOOKING_FEE.toFixed(2)} deposit has been paid. We will contact you about your ${formData.eventType} shortly.`
      );
      setFormData({
        name: "",
        email: "",
        eventDate: "",
        eventType: "Wedding",
        details: "",
      });
      cardElement.clear();
    } else {
      setErrorMessage(`Payment status: ${paymentIntent?.status ?? "unknown"}`);
    }

    setIsProcessing(false);
  };

  const CARD_ELEMENT_OPTIONS = {
    style: {
      base: { color: "#3c3734", fontFamily: 'sans-serif', fontSize: "16px" },
      invalid: { color: "#fa755a", iconColor: "#fa755a" },
    },
  };

  return (
      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <label className={labelStyles}>
          Name
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            className={inputStyles}
          />
        </label>

        <label className={labelStyles}>
          Email Address
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
            className={inputStyles}
          />
        </label>

        <label className={labelStyles}>
          Event Date
          <input
            type="date"
            name="eventDate"
            value={formData.eventDate}
            onChange={handleChange}
            required
            className={inputStyles}
          />
        </label>

        <label className={labelStyles}>
          Event Type
          <select
            name="eventType"
            value={formData.eventType}
            onChange={handleChange}
            className={inputStyles}
          >
            <option value="Wedding">Wedding</option>
            <option value="Corporate Event">Corporate Event</option>
            <option value="Birthday Party">Birthday Party</option>
            <option value="Other">Other</option>
          </select>
        </label>

        <label className={labelStyles}>
          Additional Details
          <textarea
            name="details"
            value={formData.details}
            onChange={handleChange}
            rows={4}
            required
            placeholder="Themes, favorite flowers, budget..."
            className={inputStyles}
          />
        </label>

        <div className="border-t border-stone-200 pt-6">
          <h3 className="flex items-center gap-2 text-lg font-bold text-brandEarth mb-4">
            <FiCreditCard className="text-brandRose" />
            Booking Deposit
          </h3>
          <label className={labelStyles}>
            Payment Details
            <div className={`${inputStyles} p-3.5`}>
              <CardElement options={CARD_ELEMENT_OPTIONS} />
            </div>
          </label>
        </div>

        {errorMessage && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-600 text-sm font-sans rounded-lg text-center">
            {errorMessage}
          </div>
        )}

        <button
          type="submit"
          disabled={isProcessing || !stripe}
          className="mt-4 px-6 py-4 bg-brandRose text-white font-sans text-sm font-semibold tracking-widest uppercase rounded-full hover:bg-brandEarth transition-colors shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isProcessing ? "Processing..." : `Pay $${EVENT_BOOKING_FEE.toFixed(2)} Deposit & Submit`}
        </button>
      </form>
  );
};

const EventBooking: React.FC = () => {
  const [clientSecret, setClientSecret] = useState('');

  useEffect(() => {
    fetch("http://localhost:4242/create-payment-intent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount: EVENT_BOOKING_FEE }),
    })
    .then((res) => res.json())
    .then((data) => setClientSecret(data.clientSecret));
  }, []);

  return (
    <div className="max-w-xl mx-auto p-8 mt-12 mb-20 bg-white rounded-2xl shadow-sm border border-stone-100 animate-fade-in-up">
      <div className="text-center mb-10">
        <h2 className="text-4xl text-brandEarth mb-3">Book an Event</h2>
        <p className="text-brandEarth/60 italic">
          Let us bring your vision to life. A ${EVENT_BOOKING_FEE.toFixed(2)} deposit is required.
        </p>
      </div>

      {clientSecret ? (
        <Elements stripe={stripePromise} options={{ clientSecret }}>
          <EventBookingForm clientSecret={clientSecret} />
        </Elements>
      ) : (
        <div className="text-center text-brandEarth/60 italic">Loading payment form...</div>
      )}
    </div>
  );
};

export default EventBooking;
