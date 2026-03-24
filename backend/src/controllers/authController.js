import { customResponse } from "../utils/response.js";
import * as authService from "../services/authService.js";

// Register
export const register = async (req, res) => {
  try {
    const result = await authService.registerUser(req.body);
    return customResponse(res, "User registered successfully", 201, result);
  } catch (err) {
    return customResponse(res, err.message, 400);
  }
};

// Login
export const login = async (req, res) => {
  try {
    const result = await authService.loginUser(req.body);
    return customResponse(res, "User logged in successfully", 200, result);
  } catch (err) {
    return customResponse(res, err.message, 400);
  }
};