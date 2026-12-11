import { forwardBookingToOwner, forwardToOwner, sendAutoReply, sendBookingAutoReply } from "../services/emailservice.js";

export const contactForm = async (req, res) => {
  const data = req.body;

  if (!data.email) {
    return res.status(400).json({ error: "Email is required" });
  }

  try {
    // The owner email matters most, so send it first
    await forwardToOwner(data);
  } catch (error) {
    console.error("Owner email failed:", error);
    return res.status(500).json({ error: "Email failed" });
  }

  // Auto-reply is a bonus: if it fails (e.g. no verified domain yet), the form still succeeds
  try {
    await sendAutoReply(data.email, data);
  } catch (error) {
    console.error("Auto-reply failed:", error.message);
  }

  return res.json({ message: "Form submitted successfully" });
};

export const handleBookingForm = async (req, res) => {
  const data = req.body;

  if (!data.email) {
    return res.status(400).json({ success: false, message: "Email is required" });
  }

  try {
    // Forward to owner first
    await forwardBookingToOwner(data);
  } catch (err) {
    console.error("Owner booking email failed:", err);
    return res.status(500).json({ success: false, message: "Booking email failed" });
  }

  // Auto reply to client (doesn't block success)
  try {
    await sendBookingAutoReply(data.email, data);
  } catch (err) {
    console.error("Booking auto-reply failed:", err.message);
  }

  return res.json({ success: true, message: "Booking request sent successfully!" });
};