// components/Signup.js
import React, { useState, useContext } from "react";
import "./Signup.css";
import { Link, useNavigate } from "react-router-dom";
import LockIcon from "@mui/icons-material/Lock";
import PersonIcon from "@mui/icons-material/Person";
import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import AuthContext from "../context/AuthContext";

const Signup = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });
  const [otp, setOtp] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const {
    sendOtp,
    verifyOtp,
    resendOtp,
    loading,
    error,
    clearError,
    otpSent,
    otpEmail,
    resetOtpState,
  } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleOtpChange = (e) => {
    setOtp(e.target.value);
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    clearError();

    // Basic validation
    if (!formData.email) {
      // setError("Email is required");
      return;
    }

    const result = await sendOtp(formData.email);
    if (result.success) {
      // OTP sent successfully
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    clearError();

    if (!otp) {
      // setError("OTP is required");
      return;
    }

    const result = await verifyOtp(formData, otp);
    if (result.success) {
      navigate("/");
    }
  };

  const handleResendOtp = async () => {
    clearError();
    await resendOtp();
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const goBackToForm = () => {
    resetOtpState();
    setOtp("");
  };

  return (
    <div className="containerss">
      <div className="signup-form text-start">
        <Link to={"/"} className="img-div">
          <img src="/img/college-logo-2.png" width={"200px"} alt="College Logo" />
        </Link>

        <h1 className="text-start">
          {otpSent ? "Verify Your Email" : "Start Building Your Career"}
        </h1>

        {error && <div className="error-message">{error}</div>}

        {!otpSent ? (
          <form onSubmit={handleSendOtp} className="attractive-form">
            <div className="form-group">
              <div className="input-container">
                <PersonIcon className="input-icon" />
                <input
                  type="text"
                  id="name"
                  name="name"
                  placeholder="Enter your full name"
                  required
                  onChange={handleChange}
                  value={formData.name}
                  className="sleek-input"
                />
              </div>
            </div>

            <div className="form-group">
              <div className="input-container">
                <EmailIcon className="input-icon" />
                <input
                  type="email"
                  id="email"
                  name="email"
                  placeholder="Enter your email"
                  required
                  onChange={handleChange}
                  value={formData.email}
                  className="sleek-input"
                />
              </div>
            </div>

            <div className="form-group">
              <div className="input-container">
                <PhoneIcon className="input-icon" />
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  placeholder="Enter your phone number"
                  required
                  onChange={handleChange}
                  value={formData.phone}
                  className="sleek-input"
                />
              </div>
            </div>

            <div className="form-group">
              <div className="input-container">
                <LockIcon className="input-icon" />
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  placeholder="Enter your password"
                  required
                  onChange={handleChange}
                  value={formData.password}
                  className="sleek-input"
                />
                <div
                  className="password-toggle"
                  onClick={togglePasswordVisibility}
                >
                  {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="submit-btn attractive-btn"
              disabled={loading}
            >
              {loading ? (
                <div className="spinner"></div>
              ) : (
                <>
                  Send OTP <LockIcon className="ms-2" />
                </>
              )}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="attractive-form">
            <div className="form-group">
              <p className="otp-instructions">
                We've sent a 6-digit OTP to <strong>{otpEmail}</strong>. Please
                check your email and enter the code below.
              </p>
              <div className="input-container">
                <LockIcon className="input-icon" />
                <input
                  type="text"
                  id="otp"
                  name="otp"
                  placeholder="Enter OTP"
                  required
                  onChange={handleOtpChange}
                  value={otp}
                  className="sleek-input"
                  maxLength="6"
                />
              </div>
            </div>

            <button
              type="submit"
              className="submit-btn attractive-btn"
              disabled={loading}
            >
              {loading ? <div className="spinner"></div> : "Verify OTP"}
            </button>

            <div className="resend-otp-container">
              <p>Didn't receive the OTP?</p>
              <button
                type="button"
                className="resend-otp-btn"
                onClick={handleResendOtp}
                disabled={loading}
              >
                Resend OTP
              </button>
            </div>

            <button
              type="button"
              className="back-to-form-btn"
              onClick={goBackToForm}
            >
              Back to form
            </button>
          </form>
        )}

        <p className="mt-4 redirect-text">
          Already have an account?{" "}
          <Link to={"/user/login"} className="redirect-link">
            Login
          </Link>
        </p>
        <span class="line"></span>
        <span class="line"></span>
        <span class="line"></span>
      </div>
      <div className="image-section"></div>
    </div>
  );
};

export default Signup;
