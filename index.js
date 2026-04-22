require("dotenv").config();
const express = require("express");
const app = express();
const connectDB = require("./utils/db");
require("./utils/Google");
require("./utils/Facebook");
require("./utils/cornJobs");
const { initCoinbase } = require("./config/coinbase");
const cors = require("cors");
const frontend_url = process.env.FRONTEND_URL;
const PORT = process.env.PORT;

// routers
const authRouter = require("./routers/authRouter");
const tripRouter = require("./routers/tripRouter");
const waitlistRouter = require("./routers/waitlistRouter");
const paypalRouter = require("./routers/paypalRouter");
const couponRouter = require("./routers/couponRouter");
const referralRouter = require("./routers/referralRouter");
const contactRouter = require("./routers/contactRouter");
const blogRouter = require("./routers/blogRouter");
const dealRouter = require("./routers/dealRouter");
const partnershipRouter = require("./routers/partnershipRouter");
const influencerRouter = require("./routers/influencerRouter");
const workWithUsRouter = require("./routers/workWithUsRouter");
const pressRouter = require("./routers/pressRouter");
const homeWaitlistRouter = require("./routers/homeWaitlistRouter");
const subscribeRouter = require("./routers/subscribeRouter");
const cryptoRouter = require("./routers/cryptoRouter");
const bookingRouter = require("./routers/bookingRouter");
const GoogleRouter = require("./routers/Google");
const FacebookRouter = require("./routers/Facebook");
const dealBookingRouter = require("./routers/dealBookingRouter");
const testimonialRouter = require("./routers/testimonialRouter");
const cookieConsentRouter = require("./routers/cookieConsentRouter");
const registrationRouter = require("./routers/registrationRouter");
const waiverRouter = require("./routers/waiverRouter");

const corOptions = {
  origin: "*",
  methods: "GET,HEAD,PUT,PATCH,POST,DELETE",
  credentials: true,
  allowedHeaders: ["Content-Type", "Authorization"],
  optionsSuccessStatus: 200,
};

const compression = require("compression");
app.use(compression({ level: 6 }));

// Increase payload limits for JSON and URL-encoded data
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.get("/", (req, res) => res.send("Express on Vercel"));
app.use(cors(corOptions));

// ✅ Trust proxy to get real IP address
app.set('trust proxy', true);
initCoinbase();

// apis
app.use("/api/auth", authRouter);
app.use("/api/trips", tripRouter);
app.use("/api/waitlist", waitlistRouter);
app.use("/api/paypal", paypalRouter);
app.use("/api/crypto", cryptoRouter);
app.use("/api/coupons", couponRouter);
app.use("/api/referrals", referralRouter);
app.use("/api/contact", contactRouter);
app.use("/api/blogs", blogRouter);
app.use("/api/deals", dealRouter);
app.use("/api/partnership", partnershipRouter);
app.use("/api/influencer", influencerRouter);
app.use("/api/work", workWithUsRouter);
app.use("/api/press", pressRouter);
app.use("/api", subscribeRouter);
app.use("/api/home-waitlist", homeWaitlistRouter);
app.use("/api/booking", bookingRouter);
app.use("/api/v1/auth/signup/google", GoogleRouter);
app.use("/api/v1/auth/signup/facebook", FacebookRouter);
app.use("/api/deal-booking", dealBookingRouter);
app.use("/api/testimonials", testimonialRouter);
app.use("/api/cookie-consent", cookieConsentRouter);
app.use("/api/registration-form", registrationRouter);
app.use("/api/waiver", waiverRouter);

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Error connecting to MongoDB:", error);
    process.exit(1);
  });
