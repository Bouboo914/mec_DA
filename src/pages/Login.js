import React, { useState } from 'react';
import { Pill, Lock, User } from 'lucide-react';
import authService from '../services/auth.service';
import { jwtDecode } from "jwt-decode";

/**
 * @typedef {import("../interfaces/accounts.interface").LoginRequest} LoginRequest
 */

function Login({ onLogin }) {
  /** @type {[LoginRequest, React.Dispatch<React.SetStateAction<LoginRequest>>]} */
  const [loginReq, setLoginReq] = useState({
    username: "",
    password: ""
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (/** @type {React.ChangeEvent<HTMLInputElement>} */ e) => {
    const { name, value } = e.target;

    setLoginReq(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleLogin = async (/** @type {React.FormEvent<HTMLFormElement>} */ e) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const result = await authService.login(loginReq);
      const token = result.access_token;

      if (!token) {
        throw new Error("Access token not received");
      }

      /** @type {{ sub: number, username: string, iat: number, exp: number }} */
      const decoded = jwtDecode(token);

      // Save authentication information
      localStorage.setItem("access_token", token);
      localStorage.setItem("userid", String(decoded.sub));
      localStorage.setItem("username", decoded.username);
      localStorage.setItem("employee_name", result.employee_name);
      localStorage.setItem("position_code", result.position_code);
      localStorage.setItem("role_id", String(result.role_id || decoded.role_id || ""));

      // console.log(localStorage.getItem("userid"))

      onLogin();

    } catch (err) {
      console.error("Login error:", err);
      setError("Tên đăng nhập hoặc mật khẩu sai.");

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">

        <div className="login-logo">
          <Pill size={42} />
        </div>

        <h1>PHARMA WAREHOUSE</h1>

        <p className="login-subtitle">
          HỆ THỐNG QUẢN LÝ KHO DƯỢC PHẨM
        </p>

        <form onSubmit={handleLogin}>
          <label>Tên đăng nhập</label>

          <div className="login-input">
            <User size={19} />
            <input
              type="text"
              name="username"
              placeholder="Nhập tên đăng nhập"
              value={loginReq.username}
              onChange={handleChange}
              autoComplete="username"
              required
            />
          </div>

          <label>Mật khẩu</label>

          <div className="login-input">
            <Lock size={19} />
            <input
              type="password"
              name="password"
              placeholder="Nhập mật khẩu"
              value={loginReq.password}
              onChange={handleChange}
              autoComplete="current-password"
              required
            />
          </div>

          {error && (
            <p className="login-error">{error}</p>
          )}

          <button
            type="submit"
            className="login-button"
            disabled={loading}
          >
            {loading ? "ĐANG ĐĂNG NHẬP..." : "ĐĂNG NHẬP"}
          </button>
        </form>

        <div className="login-demo">
          <p>Tài khoản dùng thử:</p>
          <strong>admin</strong>
          <span> / </span>
          <strong>password</strong>
        </div>

      </div>
    </div>
  );
}

export default Login;