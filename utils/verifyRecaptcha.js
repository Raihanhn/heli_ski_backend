const axios = require("axios");

const verifyRecaptcha = async (token, ip) => {
  try {
    const recaptchaSecret = process.env.RECAPTCHA_SECRET_KEY;

    if (!recaptchaSecret) {
      throw new Error("RECAPTCHA_SECRET_KEY is not configured");
    }

    const response = await axios.post(
      "https://www.google.com/recaptcha/api/siteverify",
      null,
      {
        params: {
          secret: recaptchaSecret,
          response: token,
          remoteip: ip,
        },
      }
    );

    const data = response.data;

    if (!data.success) {
      console.error("reCAPTCHA verification failed:", data["error-codes"]);
      return {
        success: false,
        errors: data["error-codes"],
      };
    }

    return { success: true };
  } catch (error) {
    console.error("Error verifying reCAPTCHA:", error.message);
    return {
      success: false,
      errors: ["verification_error"],
    };
  }
};

module.exports = verifyRecaptcha;
